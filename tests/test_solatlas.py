"""
Automated unit + live CoinGecko REST, GeckoTerminal Onchain, and Solana Mainnet RPC test suite for SolAtlas (Meridian Labs).
Run: python -m unittest tests/test_solatlas.py -v
"""
import hashlib
import json
import os
import ssl
import time
import unittest
import urllib.error
import urllib.request

B58_ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"
ED_P = (1 << 255) - 19
ED_D = (-121665 * pow(121666, ED_P - 2, ED_P)) % ED_P
SQRT_M1 = pow(2, (ED_P - 1) // 4, ED_P)

TOKEN_PROGRAM_ID = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
ATA_PROGRAM_ID = "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL"
REGULATED_STABLES = {"USDC", "USDT", "PYUSD", "USDG", "USDS", "EURC", "FDUSD"}


def b58_decode_32(s: str) -> bytes:
    n = 0
    for ch in s:
        idx = B58_ALPHABET.index(ch)
        n = n * 58 + idx
    pad = len(s) - len(s.lstrip("1"))
    raw = n.to_bytes(max(0, 32 - pad), "big") if n > 0 else bytes(max(0, 32 - pad))
    out = bytes(pad) + raw
    if len(out) != 32:
        raise ValueError("Expected 32-byte Solana key")
    return out


def b58_encode(b: bytes) -> str:
    pad = len(b) - len(b.lstrip(b"\x00"))
    n = int.from_bytes(b, "big")
    chars = []
    while n > 0:
        n, rem = divmod(n, 58)
        chars.append(B58_ALPHABET[rem])
    return ("1" * pad) + "".join(reversed(chars))


def is_on_ed25519_curve(b32: bytes) -> bool:
    y = int.from_bytes(b32, "little") & ((1 << 255) - 1)
    if y >= ED_P:
        return False
    y2 = (y * y) % ED_P
    u = (y2 - 1) % ED_P
    v = (ED_D * y2 + 1) % ED_P
    x2 = (u * pow(v, ED_P - 2, ED_P)) % ED_P
    if x2 == 0:
        return (b32[31] >> 7) == 0
    x = pow(x2, (ED_P + 3) // 8, ED_P)
    if (x * x) % ED_P != x2:
        x = (x * SQRT_M1) % ED_P
        if (x * x) % ED_P != x2:
            return False
    return True


def derive_ata(owner_b58: str, mint_b58: str) -> str:
    owner = b58_decode_32(owner_b58)
    tok_prog = b58_decode_32(TOKEN_PROGRAM_ID)
    mint = b58_decode_32(mint_b58)
    ata_prog = b58_decode_32(ATA_PROGRAM_ID)
    marker = b"ProgramDerivedAddress"
    for bump in range(255, -1, -1):
        digest = hashlib.sha256(owner + tok_prog + mint + bytes([bump]) + ata_prog + marker).digest()
        if not is_on_ed25519_curve(digest):
            return b58_encode(digest)
    raise RuntimeError("No valid off-curve PDA bump")


def sort_pools_desc(pools: list[dict]) -> list[dict]:
    return sorted(
        pools,
        key=lambda p: (
            float(p.get("attributes", {}).get("volume_usd", {}).get("h24") or 0),
            float(p.get("attributes", {}).get("reserve_in_usd") or 0),
        ),
        reverse=True,
    )


def normalize_dex_venue(dex_id: str) -> str:
    d = (dex_id or "").lower()
    if "raydium" in d:
        return "Raydium"
    if "meteora" in d:
        return "Meteora"
    if "orca" in d or "whirlpool" in d:
        return "Orca"
    if "pump" in d:
        return "PumpSwap"
    return "Other DEX"


def format_pool_age(symbol: str, age_days: float | None, holder_count: int | None = None) -> str:
    if (symbol or "").upper() in REGULATED_STABLES:
        return f"Established ({holder_count:,} holders)" if holder_count else "Established quote asset"
    if age_days is None or age_days < 0:
        return "n/a"
    if age_days >= 1:
        whole = int(age_days)
        return f"{whole} {'day' if whole == 1 else 'days'}"
    return f"{age_days * 24:.1f} hours"


def extract_pool_token_price_usd(pool: dict, mint: str) -> float:
    target = f"solana_{mint}"
    rels = pool.get("relationships", {})
    attrs = pool.get("attributes", {})
    if rels.get("quote_token", {}).get("data", {}).get("id") == target and attrs.get("quote_token_price_usd"):
        return float(attrs["quote_token_price_usd"])
    if rels.get("base_token", {}).get("data", {}).get("id") == target and attrs.get("base_token_price_usd"):
        return float(attrs["base_token_price_usd"])
    return float(attrs.get("base_token_price_usd") or 0)


def fetch_json_retry(url: str, timeout: int = 12) -> dict | list:
    ctx = ssl.create_default_context()
    headers = {"User-Agent": "SolAtlasTestSuite/1.0", "Accept": "application/json"}
    for attempt in range(5):
        try:
            time.sleep(0.35)
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, context=ctx, timeout=timeout) as resp:
                return json.loads(resp.read().decode())
        except urllib.error.HTTPError as exc:
            if exc.code == 429 and attempt < 4:
                time.sleep(3.5 * (attempt + 1))
                continue
            raise
    raise RuntimeError(f"Unreachable: {url}")


class TestSolAtlasCohortAndLiveFeeds(unittest.TestCase):
    def test_01_pool_sort_singular_age_and_quote_token_pricing(self):
        """#88 safeguards: volume-desc pool sort with reserve tie-break, singular '1 day' grammar, regulated stable override, and quote-token USD matching."""
        pools = [
            {
                "id": "dust_pair",
                "attributes": {"volume_usd": {"h24": "95.0"}, "reserve_in_usd": "420.0", "base_token_price_usd": "0.001", "quote_token_price_usd": "85.25"},
                "relationships": {"base_token": {"data": {"id": "solana_DustMint111"}}, "quote_token": {"data": {"id": "solana_So11111111111111111111111111111111111111112"}}},
            },
            {
                "id": "deep_orca",
                "attributes": {"volume_usd": {"h24": "64000000.0"}, "reserve_in_usd": "28500000.0", "base_token_price_usd": "3100.0", "quote_token_price_usd": "85.25"},
                "relationships": {"base_token": {"data": {"id": "solana_WETHMint"}}, "quote_token": {"data": {"id": "solana_So11111111111111111111111111111111111111112"}}},
            },
        ]
        ranked = sort_pools_desc(pools)
        self.assertEqual(ranked[0]["id"], "deep_orca")
        self.assertAlmostEqual(
            extract_pool_token_price_usd(ranked[0], "So11111111111111111111111111111111111111112"),
            85.25,
        )
        self.assertEqual(format_pool_age("BONK", 1.25), "1 day")
        self.assertEqual(format_pool_age("JUP", 412.8), "412 days")
        self.assertEqual(format_pool_age("NEWMEME", 0.25), "6.0 hours")
        self.assertEqual(format_pool_age("USDC", 1.1, 9_750_000), "Established (9,750,000 holders)")

    def test_02_venue_family_normalization(self):
        self.assertEqual(normalize_dex_venue("raydium-clmm"), "Raydium")
        self.assertEqual(normalize_dex_venue("meteora-damm-v2"), "Meteora")
        self.assertEqual(normalize_dex_venue("orca"), "Orca")
        self.assertEqual(normalize_dex_venue("pump-fun"), "PumpSwap")
        self.assertEqual(normalize_dex_venue("pumpswap"), "PumpSwap")
        self.assertEqual(normalize_dex_venue("pancakeswap-v3-solana"), "Other DEX")

    def test_03_ed25519_ata_derivation_verified_on_solana_mainnet(self):
        """Derives Associated Token Account PDA via pure Ed25519 off-curve math and verifies live on Solana Mainnet RPC."""
        owner = "5tzFkiKscXHK5ZXCGbXZxdw7gTjjD1mBwuoFbhUvuAi9"
        usdc_mint = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v"
        ata = derive_ata(owner, usdc_mint)
        self.assertGreaterEqual(len(ata), 32)

        req = urllib.request.Request(
            "https://solana-rpc.publicnode.com",
            data=json.dumps(
                {"jsonrpc": "2.0", "id": 1, "method": "getAccountInfo", "params": [ata, {"encoding": "jsonParsed"}]}
            ).encode(),
            headers={"Content-Type": "application/json"},
        )
        rpc_res = json.loads(urllib.request.urlopen(req, timeout=10).read().decode())
        acct_info = rpc_res["result"]["value"]["data"]["parsed"]["info"]
        self.assertEqual(acct_info["mint"], usdc_mint)
        self.assertEqual(acct_info["owner"], owner)

    def test_04_live_geckoterminal_cohort_and_batch_solana_mint_audit(self):
        """Fetches live GeckoTerminal new_pools + top pools and cross-audits SPL mints via Solana getMultipleAccounts."""
        new_pools = fetch_json_retry("https://api.geckoterminal.com/api/v2/networks/solana/new_pools?include=base_token,quote_token,dex")
        top_pools = fetch_json_retry("https://api.geckoterminal.com/api/v2/networks/solana/pools?page=1&include=base_token,quote_token,dex")
        self.assertGreater(len(new_pools.get("data", [])), 5)
        self.assertGreater(len(top_pools.get("data", [])), 5)

        sample_mints = []
        for p in (new_pools["data"][:4] + top_pools["data"][:4]):
            b_id = p.get("relationships", {}).get("base_token", {}).get("data", {}).get("id", "")
            mint = b_id.replace("solana_", "")
            if 32 <= len(mint) <= 44 and mint not in sample_mints:
                sample_mints.append(mint)

        req = urllib.request.Request(
            "https://solana-rpc.publicnode.com",
            data=json.dumps(
                {"jsonrpc": "2.0", "id": 1, "method": "getMultipleAccounts", "params": [sample_mints, {"encoding": "jsonParsed"}]}
            ).encode(),
            headers={"Content-Type": "application/json"},
        )
        rpc_res = json.loads(urllib.request.urlopen(req, timeout=10).read().decode())
        values = rpc_res["result"]["value"]
        self.assertEqual(len(values), len(sample_mints))
        non_null = [v for v in values if v is not None]
        self.assertGreaterEqual(len(non_null), 4)

    def test_05_live_coingecko_solana_sector_rotation_feed(self):
        """Verifies CoinGecko /coins/markets returns 24h & 7d telemetry for Solana native sub-sectors."""
        data = fetch_json_retry(
            "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=solana,jupiter-exchange-solana,raydium,jito-staked-sol,bonk,render-token,pyth-network&order=market_cap_desc&sparkline=true&price_change_percentage=24h,7d"
        )
        self.assertGreaterEqual(len(data), 5)
        ids = {c["id"] for c in data}
        self.assertIn("solana", ids)
        self.assertIn("jupiter-exchange-solana", ids)
        sol = next(c for c in data if c["id"] == "solana")
        self.assertGreater(float(sol["current_price"]), 1.0)
        self.assertIn("price_change_percentage_7d_in_currency", sol)

    def test_06_identity_and_zero_secret_guardrails(self):
        """Verifies Meridian Labs studio attribution and zero committed API secrets."""
        root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        for rel in ["index.html", "styles.css", "tokens.css", "base.css", "app.js", ".env.example", "LICENSE", "README.md"]:
            p = os.path.join(root, rel)
            self.assertTrue(os.path.exists(p), f"Missing required file: {rel}")
        for branded in ["index.html", "app.js", "LICENSE", "README.md"]:
            with open(os.path.join(root, branded), "r", encoding="utf-8") as fh:
                self.assertIn("Meridian Labs", fh.read(), f"Missing Meridian Labs studio brand in {branded}")
        with open(os.path.join(root, ".env.example"), "r", encoding="utf-8") as env_f:
            env_txt = env_f.read()
        self.assertIn("COINGECKO_DEMO_API_KEY=\n", env_txt)


if __name__ == "__main__":
    unittest.main()
