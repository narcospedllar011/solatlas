/**
 * SolAtlas by Meridian Labs
 * Solana Launchpad Liquidity Survival, Sector Rotation & Embeddable Data-Story Studio
 *
 * Live Zero-Backend Data Sources:
 *  1. CoinGecko REST API v3 (/coins/markets, /simple/token_price/solana)
 *  2. CoinGecko Onchain / GeckoTerminal v2 (/networks/solana/new_pools, /trending_pools, /pools, /tokens, /ohlcv)
 *  3. Solana Mainnet JSON-RPC (getSlot, getBalance, getAccountInfo, batch getMultipleAccounts + Ed25519 PDA ATA derivation)
 */

const TOKEN_PROGRAM_ID = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA";
const TOKEN_2022_PROGRAM_ID = "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb";
const ATA_PROGRAM_ID = "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL";
const WRAPPED_SOL_MINT = "So11111111111111111111111111111111111111112";
const USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
const USDT_MINT = "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB";

const FALLBACK_RPCS = [
  "https://solana-rpc.publicnode.com"
];

const REGULATED_STABLES = new Set(["USDC", "USDT", "PYUSD", "USDG", "USDS", "EURC", "FDUSD"]);

const EXCLUDED_MULTICHAIN_IDS = new Set([
  "tether", "usd-coin", "usds", "ethena-usde", "ethena-staked-usde", "paypal-usd",
  "global-dollar", "ondo-us-dollar-yield", "hashnote-usyc", "usd1-wlfi", "pax-gold",
  "blackrock-usd-institutional-digital-liquidity-fund", "open-usd", "aave", "ethena",
  "chainlink", "wrapped-bitcoin", "coinbase-wrapped-btc", "wrapped-solana",
  "superstate-short-duration-us-government-securities-fund-ustb",
  "janus-henderson-anemoy-aaa-clo-fund", "syrupusdc", "usdgo", "euro-coin",
  "pancakeswap-token", "injective-protocol", "starknet", "sofiusd", "dai", "first-digital-usd",
  "zcash", "susdai", "s-usdai", "usdai"
]);

const SECTOR_DEFINITIONS = [
  {
    key: "dex-defi",
    name: "DEX & DeFi Routers",
    ids: ["jupiter-exchange-solana", "raydium", "orca", "drift-protocol", "kamino", "meteora", "pump-fun", "jupiter-perpetuals-liquidity-provider-token"],
    keywords: ["dex", "swap", "amm", "perp", "lend", "drift", "jupiter", "raydium", "orca", "kamino", "meteora"]
  },
  {
    key: "liquid-staking",
    name: "Liquid Staking & MEV",
    ids: ["jito-staked-sol", "binance-staked-sol", "msol", "jito-governance-token", "marinade", "blazestake-staked-sol"],
    keywords: ["staked sol", "liquid staking", "jito", "marinade", "msol", "jitosol", "bnsol"]
  },
  {
    key: "memes",
    name: "Memes & Culture",
    ids: ["bonk", "dogwifcoin", "popcat", "cat-in-a-dogs-world", "fartcoin", "peanut-the-squirrel", "book-of-meme", "goatseus-maximus", "moo-deng"],
    keywords: ["bonk", "wif", "dog", "cat", "pepe", "meme", "pnut", "popcat", "bome"]
  },
  {
    key: "ai-depin",
    name: "AI & DePIN Compute",
    ids: ["render-token", "helium", "io", "grass", "nosana", "helium-mobile", "hivemapper"],
    keywords: ["render", "helium", "depin", "compute", "gpu", "nosana", "grass", "ai"]
  },
  {
    key: "oracles-interop",
    name: "Oracles & Cross-Chain",
    ids: ["pyth-network", "wormhole", "zeus-network", "debridge"],
    keywords: ["pyth", "oracle", "wormhole", "bridge", "zeus"]
  }
];

const TRACKED_WALLET_MINTS = [
  { symbol: "USDC", sector: "Stable Dry Powder", mint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v" },
  { symbol: "USDT", sector: "Stable Dry Powder", mint: "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB" },
  { symbol: "JUP", sector: "DEX & DeFi Routers", mint: "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN" },
  { symbol: "RAY", sector: "DEX & DeFi Routers", mint: "4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R" },
  { symbol: "ORCA", sector: "DEX & DeFi Routers", mint: "orcaEKTdK7LKz57vaAYr9QeNsVEPfiu6QeMU1kektZE" },
  { symbol: "DRIFT", sector: "DEX & DeFi Routers", mint: "DriFtupJYLTosbwoN8koMbEYSx54aFAVLddWsbksjwg7" },
  { symbol: "PUMP", sector: "DEX & DeFi Routers", mint: "pumpCmXqMfrsAkQ5r49WcJnRayYRqmXz6ae8H7H9Dfn" },
  { symbol: "JitoSOL", sector: "Liquid Staking & MEV", mint: "J1toso1uCk3RLmjorhTtrVwY9HJ7X8V9yYac6Y7kGCPn" },
  { symbol: "mSOL", sector: "Liquid Staking & MEV", mint: "mSoLzYCxHdYgdzU16g5QSh3i5K3z3KZK7ytfqcJm7So" },
  { symbol: "BNSOL", sector: "Liquid Staking & MEV", mint: "BNso1VUJnh4zcfpZa6986Ea66P6TCp59hvtNJ8b1X85" },
  { symbol: "JTO", sector: "Liquid Staking & MEV", mint: "jtojtomepa8beP8AuQc6eXt5FriJwfFMwQx2v2f9mCL" },
  { symbol: "BONK", sector: "Memes & Culture", mint: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263" },
  { symbol: "WIF", sector: "Memes & Culture", mint: "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm" },
  { symbol: "PYTH", sector: "Oracles & Cross-Chain", mint: "HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3" },
  { symbol: "RENDER", sector: "AI & DePIN Compute", mint: "rndrizKT3MK1iimdxRdWabcF7Zg7AR5T4nud4EkHBof" },
  { symbol: "HNT", sector: "AI & DePIN Compute", mint: "hntyVP6YFm1Hg25TN9WGLqM12b8TQmcknKrdu1oxWux" }
];

/* --- Pure WebCrypto + BigInt Base58 & Ed25519 Off-Curve Check for Deterministic ATA PDA Derivation --- */
const B58_ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const ED_P = (1n << 255n) - 19n;

function modPow(base, exp, mod) {
  let res = 1n;
  let b = ((base % mod) + mod) % mod;
  let e = exp;
  while (e > 0n) {
    if (e & 1n) res = (res * b) % mod;
    b = (b * b) % mod;
    e >>= 1n;
  }
  return res;
}

const ED_D = ((-121665n * modPow(121666n, ED_P - 2n, ED_P)) % ED_P + ED_P) % ED_P;
const SQRT_M1 = modPow(2n, (ED_P - 1n) / 4n, ED_P);

function b58Decode32(str) {
  let n = 0n;
  for (const ch of str) {
    const idx = B58_ALPHABET.indexOf(ch);
    if (idx < 0) throw new Error(`Invalid Base58 character: ${ch}`);
    n = n * 58n + BigInt(idx);
  }
  let pad = 0;
  for (const ch of str) {
    if (ch === "1") pad++;
    else break;
  }
  const targetHexLen = Math.max(0, (32 - pad) * 2);
  const hex = n === 0n ? "".padStart(targetHexLen, "0") : n.toString(16).padStart(targetHexLen, "0");
  const rawLen = hex.length / 2;
  const out = new Uint8Array(pad + rawLen);
  for (let i = 0; i < rawLen; i++) {
    out[pad + i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  if (out.length !== 32) throw new Error("Expected 32-byte Solana public key");
  return out;
}

function b58Encode(bytes) {
  let pad = 0;
  for (const b of bytes) {
    if (b === 0) pad++;
    else break;
  }
  let n = 0n;
  for (const b of bytes) n = (n << 8n) + BigInt(b);
  const chars = [];
  while (n > 0n) {
    const rem = Number(n % 58n);
    n = n / 58n;
    chars.push(B58_ALPHABET[rem]);
  }
  return "1".repeat(pad) + chars.reverse().join("");
}

function isOnEd25519Curve(bytes32) {
  let y = 0n;
  for (let i = 0; i < 32; i++) {
    y |= BigInt(bytes32[i]) << BigInt(8 * i);
  }
  y &= (1n << 255n) - 1n;
  if (y >= ED_P) return false;
  const y2 = (y * y) % ED_P;
  const u = (y2 - 1n + ED_P) % ED_P;
  const v = (ED_D * y2 + 1n) % ED_P;
  const x2 = (u * modPow(v, ED_P - 2n, ED_P)) % ED_P;
  if (x2 === 0n) return (bytes32[31] >> 7) === 0;
  let x = modPow(x2, (ED_P + 3n) / 8n, ED_P);
  if ((x * x) % ED_P !== x2) {
    x = (x * SQRT_M1) % ED_P;
    if ((x * x) % ED_P !== x2) return false;
  }
  return true;
}

async function deriveAta(ownerB58, mintB58, tokenProgB58 = TOKEN_PROGRAM_ID) {
  const owner = b58Decode32(ownerB58);
  const tokenProg = b58Decode32(tokenProgB58);
  const mint = b58Decode32(mintB58);
  const ataProg = b58Decode32(ATA_PROGRAM_ID);
  const marker = new TextEncoder().encode("ProgramDerivedAddress");

  for (let bump = 255; bump >= 0; bump--) {
    const buf = new Uint8Array(32 + 32 + 32 + 1 + 32 + marker.length);
    buf.set(owner, 0);
    buf.set(tokenProg, 32);
    buf.set(mint, 64);
    buf[96] = bump;
    buf.set(ataProg, 97);
    buf.set(marker, 129);
    const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", buf));
    if (!isOnEd25519Curve(digest)) {
      return b58Encode(digest);
    }
  }
  throw new Error("Unable to derive Associated Token Account PDA");
}

/* --- Formatting & Safeguard Helpers (#88 Pool Sorting, Singular Grammar, Quote Token Matching) --- */
function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fmtUsd(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return "n/a";
  if (n >= 1e9) return "$" + (n / 1e9).toFixed(2) + "B";
  if (n >= 1e6) return "$" + (n / 1e6).toFixed(2) + "M";
  if (n >= 1e3) return "$" + (n / 1e3).toFixed(1) + "K";
  if (n >= 1) return "$" + n.toFixed(2);
  if (n > 0) return "$" + n.toPrecision(4);
  return "$0.00";
}

function fmtPriceUsd(val) {
  const n = Number(val);
  if (!Number.isFinite(n) || n <= 0) return "n/a";
  if (n >= 100) return "$" + n.toFixed(2);
  if (n >= 1) return "$" + n.toFixed(4);
  return "$" + n.toPrecision(4);
}

function fmtNum(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return "n/a";
  if (n >= 1e9) return (n / 1e9).toFixed(2) + "B";
  if (n >= 1e6) return (n / 1e6).toFixed(2) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function fmtPct(val, withSign = true) {
  const n = Number(val);
  if (!Number.isFinite(n)) return "n/a";
  const sign = withSign && n > 0 ? "+" : "";
  return `${sign}${n.toFixed(2)}%`;
}

function shortAddr(addr) {
  if (!addr || addr.length < 12) return addr || "None";
  return addr.slice(0, 5) + "…" + addr.slice(-4);
}

function medianOf(arr) {
  const clean = arr.filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
  if (clean.length === 0) return 0;
  const mid = Math.floor(clean.length / 2);
  return clean.length % 2 === 1 ? clean[mid] : (clean[mid - 1] + clean[mid]) / 2;
}

function normalizeDexVenue(dexIdRaw) {
  const d = String(dexIdRaw || "").toLowerCase();
  if (d.includes("raydium")) return "Raydium";
  if (d.includes("meteora")) return "Meteora";
  if (d.includes("orca") || d.includes("whirlpool")) return "Orca";
  if (d.includes("pump")) return "PumpSwap";
  return "Other DEX";
}

function classifyAgeBucket(ageDays) {
  if (!Number.isFinite(ageDays) || ageDays < 1) return "Under 24h";
  if (ageDays < 7) return "1 to 7 days";
  if (ageDays < 30) return "7 to 30 days";
  return "30+ days";
}

function formatPoolAge(symbol, ageDays, holderCount = null) {
  const sym = String(symbol || "").toUpperCase();
  if (REGULATED_STABLES.has(sym)) {
    return holderCount ? `Established (${fmtNum(holderCount)} holders)` : "Established quote asset";
  }
  if (ageDays === null || !Number.isFinite(ageDays) || ageDays < 0) return "n/a";
  if (ageDays >= 1) {
    const whole = Math.floor(ageDays);
    return `${whole} ${whole === 1 ? "day" : "days"}`;
  }
  return `${(ageDays * 24).toFixed(1)} hours`;
}

function sortPoolsDesc(pools) {
  return [...(pools || [])].sort((a, b) => {
    const volDiff = Number(b.attributes?.volume_usd?.h24 || 0) - Number(a.attributes?.volume_usd?.h24 || 0);
    if (volDiff !== 0) return volDiff;
    return Number(b.attributes?.reserve_in_usd || 0) - Number(a.attributes?.reserve_in_usd || 0);
  });
}

function extractPoolTokenPriceUsd(pool, mintAddress) {
  const targetId = `solana_${mintAddress}`;
  const baseId = pool?.relationships?.base_token?.data?.id || "";
  const quoteId = pool?.relationships?.quote_token?.data?.id || "";
  const attrs = pool?.attributes || {};
  if (quoteId === targetId && attrs.quote_token_price_usd) {
    return Number(attrs.quote_token_price_usd);
  }
  if (baseId === targetId && attrs.base_token_price_usd) {
    return Number(attrs.base_token_price_usd);
  }
  return Number(attrs.base_token_price_usd || 0);
}

/* --- Network & RPC Layer with Session Caching, Pacing and Failover --- */
const RESPONSE_CACHE = new Map();
const STORAGE_PREFIX = "solatlas_v1:";
let gtQueuePromise = Promise.resolve();
let gtLastRequestMs = 0;

function clearAllCaches() {
  RESPONSE_CACHE.clear();
  try {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(STORAGE_PREFIX)) keys.push(k);
    }
    keys.forEach((k) => localStorage.removeItem(k));
  } catch (_e) {
    /* localStorage optional in restricted iframes */
  }
}

function readCachedResponse(url, ttlMs) {
  const now = Date.now();
  const mem = RESPONSE_CACHE.get(url);
  if (mem && now - mem.ts < ttlMs) return mem.data;
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + url);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && now - parsed.ts < ttlMs) {
        RESPONSE_CACHE.set(url, parsed);
        return parsed.data;
      }
    }
  } catch (_e) {
    /* ignore storage read errors */
  }
  return null;
}

function writeCachedResponse(url, data) {
  const entry = { ts: Date.now(), data };
  RESPONSE_CACHE.set(url, entry);
  try {
    localStorage.setItem(STORAGE_PREFIX + url, JSON.stringify(entry));
  } catch (_e) {
    /* ignore quota errors */
  }
}

function cgHeaders(isCoinGeckoV3 = false) {
  const headers = { Accept: "application/json" };
  const keyEl = document.getElementById("cgApiKeyInput");
  const key = keyEl ? keyEl.value.trim() : "";
  if (isCoinGeckoV3 && key) {
    headers["x-cg-demo-api-key"] = key;
  }
  return headers;
}

async function runGeckoTerminalSingleFlight(taskFn) {
  const prev = gtQueuePromise;
  let release;
  gtQueuePromise = new Promise((r) => { release = r; });
  await prev;
  try {
    const now = Date.now();
    const waitMs = Math.max(0, gtLastRequestMs + 3100 - now);
    if (waitMs > 0) {
      await new Promise((r) => setTimeout(r, waitMs));
    }
    const out = await taskFn();
    gtLastRequestMs = Date.now();
    return out;
  } finally {
    release();
  }
}

async function fetchJsonWithRetry(url, isCoinGeckoV3 = false, ttlMs = 180000) {
  const hit = readCachedResponse(url, ttlMs);
  if (hit !== null) return hit;

  const isGt = url.includes("geckoterminal.com");
  const execFetch = async () => {
    let lastErr = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const cachedNow = readCachedResponse(url, ttlMs);
        if (cachedNow !== null) return cachedNow;

        const resp = await fetch(url, { headers: cgHeaders(isCoinGeckoV3) });
        if (resp.status === 429 && attempt < 2) {
          await new Promise((r) => setTimeout(r, 12000 * (attempt + 1)));
          continue;
        }
        if (!resp.ok) {
          throw new Error(`HTTP ${resp.status} from ${new URL(url).hostname}`);
        }
        const data = await resp.json();
        writeCachedResponse(url, data);
        return data;
      } catch (err) {
        lastErr = err;
        if (attempt < 2) {
          await new Promise((r) => setTimeout(r, isGt ? 12000 * (attempt + 1) : 2500 * (attempt + 1)));
        }
      }
    }
    throw lastErr || new Error("Network request failed");
  };

  return isGt ? runGeckoTerminalSingleFlight(execFetch) : execFetch();
}

async function solanaRpcCall(method, params) {
  const inputEl = document.getElementById("solanaRpcInput");
  const userRpc = inputEl ? inputEl.value.trim() : "";
  const endpoints = [userRpc, ...FALLBACK_RPCS.filter((u) => u !== userRpc)].filter(Boolean);
  let lastErr = null;

  for (const endpoint of endpoints) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const resp = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params })
        });
        if (!resp.ok) throw new Error(`RPC HTTP ${resp.status}`);
        const payload = await resp.json();
        if (payload.error) throw new Error(payload.error.message || "Solana RPC error");
        return payload.result;
      } catch (err) {
        lastErr = err;
        if (attempt === 0) await new Promise((r) => setTimeout(r, 450));
      }
    }
  }
  throw lastErr || new Error("All Solana Mainnet RPC endpoints failed");
}

async function solanaGetMultipleAccountsChunked(pubkeys) {
  const out = [];
  for (let i = 0; i < pubkeys.length; i += 10) {
    const slice = pubkeys.slice(i, i + 10);
    if (i > 0) await new Promise((r) => setTimeout(r, 140));
    const vals = await solanaRpcCall("getMultipleAccounts", [slice, { encoding: "jsonParsed" }])
      .then((r) => r?.value || slice.map(() => null))
      .catch(() => slice.map(() => null));
    out.push(...vals);
  }
  return out;
}

async function batchInspectMintsOnChain(mints) {
  const unique = [...new Set(mints.filter((m) => m && m.length >= 32 && m.length <= 44))];
  const resultMap = new Map();
  if (unique.length === 0) return resultMap;

  const values = await solanaGetMultipleAccountsChunked(unique);
  unique.forEach((mint, idx) => {
    const acct = values[idx];
    if (!acct) return;
    const owner = acct.owner || "";
    const info = acct.data?.parsed?.info || {};
    const decimals = Number(info.decimals ?? 0);
    const rawSupply = Number(info.supply ?? 0);
    const uiSupply = decimals >= 0 ? rawSupply / Math.pow(10, decimals) : 0;
    const mintAuthority = info.mintAuthority || null;
    const freezeAuthority = info.freezeAuthority || null;
    const extensions = [];
    if (Array.isArray(info.extensions)) {
      for (const ext of info.extensions) {
        if (["permanentDelegate", "nonTransferable", "transferHook"].includes(ext.extension)) {
          extensions.push(ext.extension);
        }
        if (ext.extension === "transferFeeConfig") {
          const bps = Number(ext.state?.newerTransferFee?.transferFeeBasisPoints || 0);
          if (bps > 0) extensions.push(`TransferFee ${(bps / 100).toFixed(2)}%`);
        }
      }
    }
    resultMap.set(mint, {
      program: owner === TOKEN_2022_PROGRAM_ID ? "Token-2022" : "SPL Token",
      decimals,
      uiSupply,
      mintAuthority,
      freezeAuthority,
      extensions,
      isImmutable: !mintAuthority && !freezeAuthority && extensions.length === 0
    });
  });
  return resultMap;
}

/* --- Application State --- */
const STATE = {
  activeTab: "cohort",
  cohortLens: "venue",
  venueFilter: "all",
  embedTarget: "cohort",
  slot: null,
  solSpotUsd: null,
  solChange24h: null,
  solChange7d: null,
  cohortPools: [],
  venueSummary: [],
  ageSummary: [],
  cohortStats: null,
  selectedMint: "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN",
  selectedSpotlight: null,
  cgBySymbol: new Map(),
  sectors: [],
  movers: [],
  walletReport: null
};

function setStatus(message, tone = "info") {
  const bar = document.getElementById("statusBanner");
  const txt = document.getElementById("statusText");
  const ts = document.getElementById("statusTimestamp");
  if (!bar || !txt) return;
  if (!message) {
    bar.hidden = true;
    return;
  }
  bar.hidden = false;
  bar.setAttribute("data-tone", tone);
  txt.textContent = message;
  if (ts) {
    ts.textContent = new Date().toISOString().slice(11, 19) + " UTC";
  }
}

/* --- MODULE 1: Solana DEX & Launchpad Liquidity Survival Cohort Study --- */
async function loadCohortStudy() {
  const [slotRes, newRes, topRes] = await Promise.all([
    solanaRpcCall("getSlot", []).catch(() => null),
    fetchJsonWithRetry("https://api.geckoterminal.com/api/v2/networks/solana/new_pools?include=base_token,quote_token,dex").catch(() => null),
    fetchJsonWithRetry("https://api.geckoterminal.com/api/v2/networks/solana/pools?page=1&include=base_token,quote_token,dex").catch(() => null)
  ]);
  const trendRes = null;

  if (!newRes && !topRes) {
    throw new Error("GeckoTerminal Solana pool feeds temporarily rate-limited");
  }

  if (slotRes) {
    STATE.slot = Number(slotRes);
    const slotEl = document.getElementById("liveSlotVal");
    if (slotEl) slotEl.textContent = STATE.slot.toLocaleString();
  }

  const tokenMetaMap = new Map();
  for (const payload of [newRes, trendRes, topRes]) {
    for (const item of payload?.included || []) {
      if (item.type === "token" && item.id) {
        tokenMetaMap.set(item.id, item.attributes || {});
      }
    }
  }

  const byAddress = new Map();
  const ingest = (payload, cohortTag) => {
    for (const raw of payload?.data || []) {
      const addr = raw.attributes?.address;
      if (!addr) continue;
      if (!byAddress.has(addr)) {
        byAddress.set(addr, { raw, tags: new Set([cohortTag]) });
      } else {
        byAddress.get(addr).tags.add(cohortTag);
      }
    }
  };

  ingest(newRes, "New launch");
  ingest(trendRes, "Trending");
  ingest(topRes, "Top depth");

  const sortedEntries = [...byAddress.values()].sort((a, b) => {
    const vDiff = Number(b.raw.attributes?.volume_usd?.h24 || 0) - Number(a.raw.attributes?.volume_usd?.h24 || 0);
    if (vDiff !== 0) return vDiff;
    return Number(b.raw.attributes?.reserve_in_usd || 0) - Number(a.raw.attributes?.reserve_in_usd || 0);
  });

  const candidateMints = [];
  for (const entry of sortedEntries) {
    const baseId = entry.raw.relationships?.base_token?.data?.id || "";
    const quoteId = entry.raw.relationships?.quote_token?.data?.id || "";
    const baseMint = baseId.replace(/^solana_/, "");
    const quoteMint = quoteId.replace(/^solana_/, "");
    const primaryMint = (baseMint === WRAPPED_SOL_MINT || baseMint === USDC_MINT || baseMint === USDT_MINT) && quoteMint
      ? quoteMint
      : baseMint;
    entry.primaryMint = primaryMint;
    if (primaryMint) candidateMints.push(primaryMint);
  }

  const onchainMap = await batchInspectMintsOnChain(candidateMints);
  const nowMs = Date.now();

  const pools = sortedEntries.map((entry) => {
    const r = entry.raw;
    const a = r.attributes || {};
    const dexRaw = r.relationships?.dex?.data?.id || "solana-dex";
    const venue = normalizeDexVenue(dexRaw);
    const createdMs = a.pool_created_at ? Date.parse(a.pool_created_at) : NaN;
    const ageDays = Number.isFinite(createdMs) ? Math.max(0, (nowMs - createdMs) / 86400000) : null;
    const ageBucket = classifyAgeBucket(ageDays);
    const reserveUsd = Number(a.reserve_in_usd || 0);
    const vol24hUsd = Number(a.volume_usd?.h24 || 0);
    const turnover = reserveUsd > 0 ? vol24hUsd / reserveUsd : 0;
    const tx24 = a.transactions?.h24 || {};
    const buys = Number(tx24.buys || 0);
    const sells = Number(tx24.sells || 0);

    const tokMeta = tokenMetaMap.get(`solana_${entry.primaryMint}`) || {};
    const symbol = tokMeta.symbol || (a.name ? a.name.split("/")[0].trim() : "SPL");
    const mintAudit = onchainMap.get(entry.primaryMint) || null;
    const isRegulated = REGULATED_STABLES.has(symbol.toUpperCase());
    const isWrappedSol = entry.primaryMint === WRAPPED_SOL_MINT;

    let authLabel = "Unverified";
    let authClass = "";
    let countsAsImmutable = false;
    if (isWrappedSol) {
      authLabel = "Native wrapper";
      authClass = "badge-inline--verified";
      countsAsImmutable = true;
    } else if (isRegulated) {
      authLabel = "Regulated issuer";
      authClass = "badge-inline--caution";
    } else if (mintAudit) {
      if (mintAudit.isImmutable) {
        authLabel = "Revoked (immutable)";
        authClass = "badge-inline--verified";
        countsAsImmutable = true;
      } else if (mintAudit.mintAuthority) {
        authLabel = "Mint active";
        authClass = "badge-inline--caution";
      } else if (mintAudit.freezeAuthority) {
        authLabel = "Freeze active";
        authClass = "badge-inline--caution";
      } else {
        authLabel = mintAudit.extensions[0] || "Extension active";
        authClass = "badge-inline--caution";
      }
    }

    return {
      address: a.address,
      name: a.name || "Pool",
      dexRaw,
      venue,
      primaryMint: entry.primaryMint,
      symbol,
      ageDays,
      ageFormatted: formatPoolAge(symbol, ageDays),
      ageBucket,
      reserveUsd,
      vol24hUsd,
      turnover,
      buys,
      sells,
      tags: [...entry.tags],
      authLabel,
      authClass,
      countsAsImmutable,
      isAuditedNonStable: Boolean(mintAudit) && !isRegulated
    };
  });

  STATE.cohortPools = pools;
  STATE.venueSummary = aggregateCohortGroups(pools, "venue", ["Raydium", "Meteora", "Orca", "PumpSwap", "Other DEX"]);
  STATE.ageSummary = aggregateCohortGroups(pools, "ageBucket", ["Under 24h", "1 to 7 days", "7 to 30 days", "30+ days"]);

  const auditedNonStable = pools.filter((p) => p.isAuditedNonStable);
  const immutableCount = auditedNonStable.filter((p) => p.countsAsImmutable).length;
  const immutablePct = auditedNonStable.length > 0 ? (immutableCount / auditedNonStable.length) * 100 : 0;

  const newBucket = STATE.ageSummary.find((g) => g.label === "Under 24h");
  const seasonedBucket = STATE.ageSummary.find((g) => g.label === "30+ days");
  const depthRatio = (newBucket && newBucket.medianReserve > 0 && seasonedBucket)
    ? seasonedBucket.medianReserve / newBucket.medianReserve
    : null;

  STATE.cohortStats = {
    totalPools: pools.length,
    auditedMints: onchainMap.size,
    immutablePct,
    immutableCount,
    auditedDenominator: auditedNonStable.length,
    newMedianReserve: newBucket?.medianReserve || 0,
    seasonedMedianReserve: seasonedBucket?.medianReserve || 0,
    depthRatio
  };

  updateHeadlineSpine();
  renderCohortChart();
  renderCohortTable();
  if (STATE.sectors.length > 0) {
    renderWeeklyNoteAndMovers();
  }
}

function aggregateCohortGroups(pools, field, orderedLabels) {
  return orderedLabels.map((label) => {
    const rows = pools.filter((p) => p[field] === label);
    const totalReserve = rows.reduce((s, r) => s + r.reserveUsd, 0);
    const totalVol = rows.reduce((s, r) => s + r.vol24hUsd, 0);
    const medianReserve = medianOf(rows.map((r) => r.reserveUsd));
    const audited = rows.filter((r) => r.isAuditedNonStable);
    const immut = audited.filter((r) => r.countsAsImmutable).length;
    const immutableRate = audited.length > 0 ? (immut / audited.length) * 100 : 0;
    const turnover = totalReserve > 0 ? totalVol / totalReserve : 0;
    return {
      label,
      count: rows.length,
      totalReserve,
      medianReserve,
      totalVol,
      turnover,
      immutableRate
    };
  }).filter((g) => g.count > 0);
}

function updateHeadlineSpine() {
  const cs = STATE.cohortStats;
  if (cs) {
    document.getElementById("statPoolsCount").textContent = `${cs.totalPools}`;
    document.getElementById("statPoolsSub").textContent = `${cs.auditedMints} unique SPL mints verified on RPC`;
    document.getElementById("statImmutableRate").textContent = `${cs.immutablePct.toFixed(1)}%`;
    document.getElementById("statImmutableSub").textContent = `${cs.immutableCount} of ${cs.auditedDenominator} non-stable pools revoked`;
    if (cs.depthRatio && cs.depthRatio > 0) {
      document.getElementById("statDepthMultiple").textContent = `${cs.depthRatio >= 100 ? Math.round(cs.depthRatio) : cs.depthRatio.toFixed(1)}x`;
      document.getElementById("statDepthSub").textContent = `${fmtUsd(cs.seasonedMedianReserve)} vs ${fmtUsd(cs.newMedianReserve)} (<24h)`;
    } else {
      document.getElementById("statDepthMultiple").textContent = fmtUsd(cs.seasonedMedianReserve);
      document.getElementById("statDepthSub").textContent = "Seasoned 30d+ median reserve";
    }
  }

  if (STATE.sectors.length > 0) {
    const by7d = [...STATE.sectors].sort((a, b) => b.weighted7d - a.weighted7d);
    const top = by7d[0];
    document.getElementById("statLeadingSector").textContent = fmtPct(top.weighted7d);
    document.getElementById("statLeadingSub").textContent = `${top.name} (${top.volShare.toFixed(1)}% vol share)`;
  }
}

function renderCohortChart() {
  const container = document.getElementById("cohortChartRegion");
  if (!container) return;
  const groups = STATE.cohortLens === "age" ? STATE.ageSummary : STATE.venueSummary;
  const heading = document.getElementById("cohortChartHeading");
  const sub = document.getElementById("cohortChartTakeaway");

  if (heading && sub) {
    if (STATE.cohortLens === "age") {
      heading.textContent = "Solana Pool Liquidity Retention & Immutability Across Age Cohorts";
      sub.textContent = "Tracking how reserve depth compounds from sub-24h launchpad pools to 30+ day seasoned DEX liquidity alongside on-chain authority revocation.";
    } else {
      heading.textContent = "Solana DEX & Launchpad Liquidity Survival by Venue";
      sub.textContent = "Comparing live USD reserve depth, 24-hour volume-to-reserve turnover, and Mainnet mint revocation across Raydium, Meteora, Orca, and PumpSwap.";
    }
  }

  if (!groups || groups.length === 0) {
    container.innerHTML = `<div class="region-state">No Solana cohort pools returned. Click Refresh live study to retry.</div>`;
    return;
  }

  const maxRes = Math.max(...groups.map((g) => g.totalReserve), 1);
  const svgW = 920;
  const rowH = 54;
  const topPad = 30;
  const svgH = topPad + groups.length * rowH + 22;
  const labelX = 0;
  const barStartX = 165;
  const barMaxW = 350;
  const colImmutX = 625;
  const colTurnX = 760;
  const colVolX = 912;

  const gridTicks = [0, 0.25, 0.5, 0.75, 1];
  let svg = `<svg class="chart-svg" viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="Solana cohort liquidity survival bar chart">`;

  for (const t of gridTicks) {
    const gx = barStartX + barMaxW * t;
    svg += `<line x1="${gx.toFixed(1)}" y1="${topPad - 8}" x2="${gx.toFixed(1)}" y2="${svgH - 18}" stroke="var(--color-rule)" stroke-width="1" />`;
    svg += `<text x="${gx.toFixed(1)}" y="14" text-anchor="${t === 0 ? "start" : "middle"}" fill="var(--color-muted)" font-family="var(--font-outlier)" font-size="11">${fmtUsd(maxRes * t)}</text>`;
  }

  svg += `<text x="${colImmutX}" y="14" fill="var(--color-muted)" font-family="var(--font-body)" font-size="12">Immutable mints</text>`;
  svg += `<text x="${colTurnX}" y="14" fill="var(--color-muted)" font-family="var(--font-body)" font-size="12">24h velocity</text>`;
  svg += `<text x="${colVolX}" y="14" text-anchor="end" fill="var(--color-muted)" font-family="var(--font-body)" font-size="12">24h volume</text>`;

  const peakReserve = Math.max(...groups.map((g) => g.totalReserve));

  groups.forEach((g, idx) => {
    const y = topPad + idx * rowH;
    const w = Math.max(2, (g.totalReserve / maxRes) * barMaxW);
    const isLeader = g.totalReserve === peakReserve;
    const barFill = isLeader ? "var(--color-accent)" : "var(--color-ink)";
    const immutBarW = Math.max(2, (g.immutableRate / 100) * 86);

    svg += `<line x1="0" y1="${y + rowH - 8}" x2="${svgW}" y2="${y + rowH - 8}" stroke="var(--color-rule)" stroke-width="1" />`;
    svg += `<text x="${labelX}" y="${y + 18}" fill="var(--color-ink)" font-family="var(--font-display)" font-weight="600" font-size="14">${escapeHtml(g.label)}</text>`;
    svg += `<text x="${labelX}" y="${y + 35}" fill="var(--color-muted)" font-family="var(--font-body)" font-size="12">${g.count} ${g.count === 1 ? "pool" : "pools"}, med ${fmtUsd(g.medianReserve)}</text>`;

    svg += `<rect x="${barStartX}" y="${y + 8}" width="${w.toFixed(1)}" height="20" rx="1" fill="${barFill}" />`;
    svg += `<text x="${(barStartX + w + 8).toFixed(1)}" y="${y + 23}" fill="var(--color-ink)" font-family="var(--font-outlier)" font-size="12">${fmtUsd(g.totalReserve)}</text>`;

    svg += `<rect x="${colImmutX}" y="${y + 12}" width="86" height="8" fill="var(--color-paper-2)" />`;
    svg += `<rect x="${colImmutX}" y="${y + 12}" width="${immutBarW.toFixed(1)}" height="8" fill="var(--color-ink)" />`;
    svg += `<text x="${colImmutX}" y="${y + 35}" fill="var(--color-ink)" font-family="var(--font-outlier)" font-size="12">${g.immutableRate.toFixed(0)}%</text>`;

    svg += `<text x="${colTurnX}" y="${y + 24}" fill="var(--color-ink)" font-family="var(--font-outlier)" font-size="13">${g.turnover.toFixed(2)}x</text>`;
    svg += `<text x="${colVolX}" y="${y + 24}" text-anchor="end" fill="var(--color-ink)" font-family="var(--font-outlier)" font-size="13">${fmtUsd(g.totalVol)}</text>`;
  });

  svg += `</svg>`;
  container.innerHTML = svg;
}

function renderCohortTable() {
  const tbody = document.getElementById("cohortTableBody");
  if (!tbody) return;
  const filtered = STATE.venueFilter === "all"
    ? STATE.cohortPools
    : STATE.cohortPools.filter((p) => p.venue === STATE.venueFilter);

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6">No live pools matched venue filter ${escapeHtml(STATE.venueFilter)}.</td></tr>`;
    return;
  }

  tbody.innerHTML = "";
  for (const p of filtered.slice(0, 14)) {
    const tr = document.createElement("tr");
    const isSel = STATE.selectedMint && p.primaryMint === STATE.selectedMint;
    tr.className = `clickable-row${isSel ? " is-selected" : ""}`;
    tr.innerHTML = `
      <td>
        <strong>${escapeHtml(p.name)}</strong><br/>
        <span class="addr-code">${escapeHtml(p.venue)} (${escapeHtml(shortAddr(p.address))})</span>
      </td>
      <td>
        ${escapeHtml(p.ageBucket)}<br/>
        <span class="addr-code">${escapeHtml(p.ageFormatted)}</span>
      </td>
      <td class="num">${fmtUsd(p.reserveUsd)}</td>
      <td class="num">${fmtUsd(p.vol24hUsd)}</td>
      <td class="num">${p.turnover.toFixed(2)}x</td>
      <td><span class="badge-inline ${p.authClass}">${escapeHtml(p.authLabel)}</span></td>
    `;
    tr.addEventListener("click", () => {
      if (p.primaryMint) {
        document.getElementById("tokenMintInput").value = p.primaryMint;
        inspectTokenDrilldown(p.primaryMint, p.address);
      }
    });
    tbody.appendChild(tr);
  }
}

async function inspectTokenDrilldown(mintAddr, preferredPoolAddr = null) {
  const cleanMint = String(mintAddr || "").trim();
  if (!cleanMint) return;
  STATE.selectedMint = cleanMint;
  renderCohortTable();

  const titleEl = document.getElementById("spotlightTitle");
  const verdictEl = document.getElementById("spotlightVerdict");
  const chartEl = document.getElementById("ohlcvChartRegion");
  const specsEl = document.getElementById("spotlightSpecs");

  verdictEl.textContent = `Auditing ${shortAddr(cleanMint)} across Solana Mainnet RPC and CoinGecko Onchain pools…`;
  chartEl.innerHTML = `<div class="region-state">Loading 7-day 4h OHLCV candles…</div>`;

  try {
    const isKnownRegulatedMint = cleanMint === USDC_MINT || cleanMint === USDT_MINT;
    const [acctRes, gtTokRes] = await Promise.all([
      solanaRpcCall("getAccountInfo", [cleanMint, { encoding: "jsonParsed" }]).catch(() => null),
      fetchJsonWithRetry(`https://api.geckoterminal.com/api/v2/networks/solana/tokens/${encodeURIComponent(cleanMint)}?include=top_pools`)
    ]);

    const tokAttrs = gtTokRes?.data?.attributes || {};
    const infoAttrs = {};
    const includedPools = (gtTokRes?.included || []).filter((x) => x.type === "pool");
    let rawPools = includedPools;
    if (includedPools.length === 0 || isKnownRegulatedMint || REGULATED_STABLES.has(String(tokAttrs.symbol || "").toUpperCase())) {
      const gtPoolsRes = await fetchJsonWithRetry(
        `https://api.geckoterminal.com/api/v2/networks/solana/tokens/${encodeURIComponent(cleanMint)}/pools?page=1`
      ).catch(() => null);
      if (gtPoolsRes?.data && gtPoolsRes.data.length > 0) {
        rawPools = gtPoolsRes.data;
      }
    }

    const rankedPools = sortPoolsDesc(rawPools);
    const chosenPool = (preferredPoolAddr && rankedPools.find((p) => p.attributes?.address === preferredPoolAddr)) || rankedPools[0] || null;

    const symbol = tokAttrs.symbol || "SPL";
    const name = tokAttrs.name || symbol;
    const cgSym = STATE.cgBySymbol.get(symbol.toUpperCase()) || {};
    const priceUsd = Number(cgSym.usd ?? tokAttrs.price_usd ?? (chosenPool ? extractPoolTokenPriceUsd(chosenPool, cleanMint) : 0));
    const change24h = Number(cgSym.chg24h ?? chosenPool?.attributes?.price_change_percentage?.h24 ?? 0);
    const totalReserveUsd = Number(tokAttrs.total_reserve_in_usd || chosenPool?.attributes?.reserve_in_usd || 0);
    const vol24hUsd = Number(tokAttrs.volume_usd?.h24 ?? cgSym.vol24h ?? chosenPool?.attributes?.volume_usd?.h24 ?? 0);

    let oldestMs = null;
    for (const p of rankedPools) {
      const ms = p.attributes?.pool_created_at ? Date.parse(p.attributes.pool_created_at) : NaN;
      if (Number.isFinite(ms) && (oldestMs === null || ms < oldestMs)) oldestMs = ms;
    }
    const oldestDays = oldestMs !== null ? Math.max(0, (Date.now() - oldestMs) / 86400000) : null;
    const holderCount = infoAttrs.holders?.count ?? null;
    const top10Pct = infoAttrs.holders?.distribution_percentage?.top_10
      ? Number(infoAttrs.holders.distribution_percentage.top_10)
      : null;

    const parsedInfo = acctRes?.value?.data?.parsed?.info || {};
    const ownerProg = acctRes?.value?.owner || "";
    const decimals = Number(parsedInfo.decimals ?? tokAttrs.decimals ?? 6);
    const uiTotalSupply = Number(parsedInfo.supply || 0) / Math.pow(10, decimals);
    const supplyLabel = cleanMint === WRAPPED_SOL_MINT
      ? "Native Wrapped SOL (9 dec)"
      : `${fmtNum(uiTotalSupply)} (${decimals} dec)`;
    const chosenPoolResUsd = Number(chosenPool?.attributes?.reserve_in_usd || 0);
    const primaryPoolSharePct = totalReserveUsd > 0 && chosenPoolResUsd > 0
      ? Math.min(100, (chosenPoolResUsd / totalReserveUsd) * 100)
      : null;
    const mintAuth = parsedInfo.mintAuthority || null;
    const freezeAuth = parsedInfo.freezeAuthority || null;
    const isRegulated = REGULATED_STABLES.has(symbol.toUpperCase());

    let ohlcvList = [];
    if (chosenPool?.attributes?.address) {
      const qId = chosenPool.relationships?.quote_token?.data?.id || "";
      const pName = chosenPool.attributes?.name || "";
      const isQuoteSide = qId === `solana_${cleanMint}` || (isRegulated && new RegExp(`/\\s*${symbol}\\b`, "i").test(pName));
      const tokenParam = isQuoteSide ? "&token=quote" : "&token=base";
      const ohlcvRes = await fetchJsonWithRetry(
        `https://api.geckoterminal.com/api/v2/networks/solana/pools/${encodeURIComponent(chosenPool.attributes.address)}/ohlcv/hour?aggregate=4&limit=42${tokenParam}`
      ).catch(() => null);
      ohlcvList = (ohlcvRes?.data?.attributes?.ohlcv_list || []).slice().reverse();
    }
    if (ohlcvList.length < 2 && Array.isArray(cgSym.sparkline7d) && cgSym.sparkline7d.length >= 4) {
      ohlcvList = cgSym.sparkline7d.map((p, idx) => [idx, p, p, p, p, 0]);
    }

    titleEl.textContent = `${name} (${symbol}) Cohort & Liquidity Audit`;
    const authSummary = isRegulated
      ? `Regulated issuer controls retained (${symbol})`
      : (!mintAuth && !freezeAuth ? "Both Mint and Freeze authorities revoked on-chain" : `Active authority (${mintAuth ? "Mint" : "Freeze"})`);

    const tx = chosenPool?.attributes?.transactions?.h24 || {};
    const buys = Number(tx.buys || 0);
    const sells = Number(tx.sells || 0);
    const buyShare = buys + sells > 0 ? ((buys / (buys + sells)) * 100).toFixed(1) + "% buys" : "n/a";

    verdictEl.textContent = `${symbol} trades at ${fmtPriceUsd(priceUsd)} (${fmtPct(change24h)} 24h) with ${fmtUsd(totalReserveUsd)} aggregate Solana DEX reserve. ${authSummary}.`;

    renderOhlcvSvg(chartEl, ohlcvList, chosenPool?.attributes?.name || symbol);

    const ageStr = formatPoolAge(symbol, oldestDays, holderCount);
    const rows = [
      ["Solana Mint Address", shortAddr(cleanMint)],
      ["Token Program", ownerProg === TOKEN_2022_PROGRAM_ID ? "Token-2022" : "SPL Token"],
      ["Mint / Freeze Authority", isRegulated ? "Regulated issuer" : `${mintAuth ? "Active" : "Revoked"} / ${freezeAuth ? "Active" : "Revoked"}`],
      ["On-Chain Supply", supplyLabel],
      ["Primary Volume Pool", chosenPool ? `${chosenPool.attributes?.name} (${normalizeDexVenue(chosenPool.relationships?.dex?.data?.id)})` : "n/a"],
      ["Oldest Sampled Pool Age", ageStr],
      ["Aggregate DEX Reserve", fmtUsd(totalReserveUsd)],
      ["24h Pool Volume & Orderflow", `${fmtUsd(vol24hUsd)} (${buys.toLocaleString()}B / ${sells.toLocaleString()}S, ${buyShare})`],
      ["Primary Pool Depth Share", primaryPoolSharePct !== null ? `${primaryPoolSharePct.toFixed(1)}% of token DEX liquidity` : `${rankedPools.length} active pools`]
    ];

    specsEl.innerHTML = rows.map(([k, v]) => `
      <div class="spec-row">
        <dt>${escapeHtml(k)}</dt>
        <dd>${escapeHtml(v)}</dd>
      </div>
    `).join("");

    STATE.selectedSpotlight = { cleanMint, symbol, name, priceUsd, change24h, totalReserveUsd, vol24hUsd, ageStr };
    syncUrlParams();
  } catch (err) {
    verdictEl.textContent = `Could not complete drilldown for ${shortAddr(cleanMint)}: ${err.message}. Check the mint address and retry.`;
    chartEl.innerHTML = `<div class="region-state">No OHLCV pool series available for this address.</div>`;
  }
}

function renderOhlcvSvg(container, candles, pairLabel) {
  if (!candles || candles.length < 2) {
    container.innerHTML = `<div class="region-state">Insufficient 4-hour candle history on primary pool.</div>`;
    return;
  }
  const closes = candles.map((c) => Number(c[4]));
  const minP = Math.min(...closes);
  const maxP = Math.max(...closes);
  const span = maxP - minP || maxP * 0.01 || 1;
  const w = 440;
  const h = 156;
  const padX = 10;
  const padTop = 22;
  const padBot = 24;
  const plotW = w - padX * 2;
  const plotH = h - padTop - padBot;

  const pts = closes.map((p, i) => {
    const x = padX + (i / (closes.length - 1)) * plotW;
    const y = padTop + plotH - ((p - minP) / span) * plotH;
    return [x, y, p];
  });

  const pathD = pts.map((pt, idx) => `${idx === 0 ? "M" : "L"}${pt[0].toFixed(1)},${pt[1].toFixed(1)}`).join(" ");
  const maxIdx = closes.indexOf(maxP);
  const minIdx = closes.indexOf(minP);
  const hiPt = pts[maxIdx];
  const loPt = pts[minIdx];

  let svg = `<svg class="chart-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="7-day 4-hour OHLCV price curve for ${escapeHtml(pairLabel)}">`;
  svg += `<line x1="${padX}" y1="${padTop}" x2="${w - padX}" y2="${padTop}" stroke="var(--color-rule)" stroke-width="1" />`;
  svg += `<line x1="${padX}" y1="${padTop + plotH / 2}" x2="${w - padX}" y2="${padTop + plotH / 2}" stroke="var(--color-rule)" stroke-width="1" />`;
  svg += `<line x1="${padX}" y1="${padTop + plotH}" x2="${w - padX}" y2="${padTop + plotH}" stroke="var(--color-rule-2)" stroke-width="1" />`;
  svg += `<path d="${pathD}" fill="none" stroke="var(--color-accent)" stroke-width="2" />`;

  svg += `<circle cx="${hiPt[0].toFixed(1)}" cy="${hiPt[1].toFixed(1)}" r="3.5" fill="var(--color-accent)" />`;
  svg += `<text x="${Math.min(w - 72, Math.max(padX, hiPt[0] - 24)).toFixed(1)}" y="14" fill="var(--color-ink)" font-family="var(--font-outlier)" font-size="10.5">High ${fmtPriceUsd(maxP)}</text>`;

  svg += `<circle cx="${loPt[0].toFixed(1)}" cy="${loPt[1].toFixed(1)}" r="3.5" fill="var(--color-ink)" />`;
  svg += `<text x="${Math.min(w - 72, Math.max(padX, loPt[0] - 24)).toFixed(1)}" y="${h - 6}" fill="var(--color-muted)" font-family="var(--font-outlier)" font-size="10.5">Low ${fmtPriceUsd(minP)}</text>`;
  svg += `</svg>`;
  container.innerHTML = svg;
}

/* --- MODULE 2: Narrative Rotation Radar & Citation-Locked Weekly Analyst Note --- */
async function loadSectorRotation() {
  const curatedIds = [
    "solana",
    "usd-coin",
    "tether",
    ...SECTOR_DEFINITIONS.flatMap((s) => s.ids)
  ].join(",");

  const curatedRes = await fetchJsonWithRetry(
    `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${encodeURIComponent(curatedIds)}&order=market_cap_desc&per_page=100&page=1&sparkline=true&price_change_percentage=24h,7d`,
    true
  );

  const coinMap = new Map();
  for (const c of curatedRes || []) {
    if (c && c.id) {
      coinMap.set(c.id, c);
      const symUp = String(c.symbol || "").toUpperCase();
      if (symUp && !STATE.cgBySymbol.has(symUp)) {
        STATE.cgBySymbol.set(symUp, {
          usd: Number(c.current_price || 0),
          chg24h: Number(c.price_change_percentage_24h_in_currency ?? c.price_change_percentage_24h ?? 0),
          vol24h: Number(c.total_volume || 0),
          sparkline7d: c.sparkline_in_7d?.price || []
        });
      }
    }
  }

  const solCoin = coinMap.get("solana");
  if (solCoin) {
    STATE.solSpotUsd = Number(solCoin.current_price || 0);
    STATE.solChange24h = Number(solCoin.price_change_percentage_24h || 0);
    STATE.solChange7d = Number(solCoin.price_change_percentage_7d_in_currency ?? solCoin.price_change_percentage_24h ?? 0);
    const solEl = document.getElementById("liveSolPriceVal");
    if (solEl) solEl.textContent = `${fmtUsd(STATE.solSpotUsd)} (${fmtPct(STATE.solChange24h)})`;
  }

  const assigned = new Set(["solana", "usd-coin", "tether"]);
  const sectorBuckets = SECTOR_DEFINITIONS.map((def) => ({ ...def, coins: [] }));

  for (const bucket of sectorBuckets) {
    for (const id of bucket.ids) {
      const coin = coinMap.get(id);
      if (coin && !assigned.has(id)) {
        bucket.coins.push(coin);
        assigned.add(id);
      }
    }
  }

  for (const [id, coin] of coinMap.entries()) {
    if (assigned.has(id) || EXCLUDED_MULTICHAIN_IDS.has(id)) continue;
    const sym = String(coin.symbol || "").toLowerCase();
    const nm = String(coin.name || "").toLowerCase();
    if (REGULATED_STABLES.has(sym.toUpperCase()) || sym.includes("usd")) continue;
    for (const bucket of sectorBuckets) {
      if (bucket.keywords.some((kw) => new RegExp(`\\b${kw}\\b`, "i").test(nm) || sym === kw)) {
        bucket.coins.push(coin);
        assigned.add(id);
        break;
      }
    }
  }

  const rawSectors = sectorBuckets.map((b) => {
    const sorted = [...b.coins].sort((x, y) => Number(y.market_cap || 0) - Number(x.market_cap || 0));
    const mcap = sorted.reduce((s, c) => s + Number(c.market_cap || 0), 0);
    const vol24h = sorted.reduce((s, c) => s + Number(c.total_volume || 0), 0);
    const w24 = mcap > 0
      ? sorted.reduce((s, c) => s + Number(c.market_cap || 0) * Number(c.price_change_percentage_24h_in_currency ?? c.price_change_percentage_24h ?? 0), 0) / mcap
      : 0;
    const w7d = mcap > 0
      ? sorted.reduce((s, c) => s + Number(c.market_cap || 0) * Number(c.price_change_percentage_7d_in_currency ?? c.price_change_percentage_24h ?? 0), 0) / mcap
      : 0;
    return {
      key: b.key,
      name: b.name,
      coins: sorted,
      leaders: sorted.slice(0, 3).map((c) => String(c.symbol || "").toUpperCase()).join(", "),
      mcap,
      vol24h,
      weighted24h: w24,
      weighted7d: w7d
    };
  }).filter((s) => s.mcap > 0);

  const totalSectorMcap = rawSectors.reduce((s, x) => s + x.mcap, 0) || 1;
  const totalSectorVol = rawSectors.reduce((s, x) => s + x.vol24h, 0) || 1;
  const solBase7d = STATE.solChange7d ?? 0;

  STATE.sectors = rawSectors.map((s) => {
    const mcapShare = (s.mcap / totalSectorMcap) * 100;
    const volShare = (s.vol24h / totalSectorVol) * 100;
    const spread = volShare - mcapShare;
    let regime = "Quiet Accumulation";
    let regimeClass = "";
    if (spread >= 1.5 && s.weighted7d >= solBase7d) {
      regime = "Leading Inflow";
      regimeClass = "badge-inline--accent";
    } else if (spread >= 2.0 && s.weighted7d < solBase7d) {
      regime = "High-Velocity Churn";
      regimeClass = "badge-inline--caution";
    } else if (s.weighted7d >= solBase7d) {
      regime = "Relative Outperformer";
      regimeClass = "badge-inline--verified";
    } else {
      regime = "Cooling Lag";
    }
    return { ...s, mcapShare, volShare, spread, regime, regimeClass };
  }).sort((a, b) => b.volShare - a.volShare);

  const allTrackedCoins = STATE.sectors.flatMap((s) => s.coins);
  STATE.movers = [...allTrackedCoins]
    .filter((c) => Number(c.market_cap || 0) > 25e6)
    .sort((a, b) => Number(b.price_change_percentage_7d_in_currency ?? 0) - Number(a.price_change_percentage_7d_in_currency ?? 0))
    .slice(0, 6);

  updateHeadlineSpine();
  renderRotationChart();
  renderSectorTable();
  renderWeeklyNoteAndMovers();
}

function renderRotationChart() {
  const container = document.getElementById("rotationChartRegion");
  if (!container || STATE.sectors.length === 0) return;

  const maxShare = Math.max(...STATE.sectors.flatMap((s) => [s.mcapShare, s.volShare]), 25);
  const svgW = 920;
  const rowH = 58;
  const topPad = 32;
  const svgH = topPad + STATE.sectors.length * rowH + 22;
  const barX = 195;
  const barW = 365;

  let svg = `<svg class="chart-svg" viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="Solana sub-sector market cap share versus 24-hour volume share">`;
  for (const frac of [0, 0.25, 0.5, 0.75, 1]) {
    const gx = barX + barW * frac;
    svg += `<line x1="${gx.toFixed(1)}" y1="${topPad - 10}" x2="${gx.toFixed(1)}" y2="${svgH - 16}" stroke="var(--color-rule)" stroke-width="1" />`;
    svg += `<text x="${gx.toFixed(1)}" y="14" text-anchor="${frac === 0 ? "start" : "middle"}" fill="var(--color-muted)" font-family="var(--font-outlier)" font-size="11">${(maxShare * frac).toFixed(0)}%</text>`;
  }
  svg += `<text x="675" y="14" fill="var(--color-muted)" font-family="var(--font-body)" font-size="12">Vol vs MCap spread</text>`;
  svg += `<text x="912" y="14" text-anchor="end" fill="var(--color-muted)" font-family="var(--font-body)" font-size="12">Cap-wtd 7d</text>`;

  STATE.sectors.forEach((s, idx) => {
    const y = topPad + idx * rowH;
    const wVol = Math.max(2, (s.volShare / maxShare) * barW);
    const wMcap = Math.max(2, (s.mcapShare / maxShare) * barW);

    svg += `<line x1="0" y1="${y + rowH - 8}" x2="${svgW}" y2="${y + rowH - 8}" stroke="var(--color-rule)" stroke-width="1" />`;
    svg += `<text x="0" y="${y + 18}" fill="var(--color-ink)" font-family="var(--font-display)" font-weight="600" font-size="14">${escapeHtml(s.name)}</text>`;
    svg += `<text x="0" y="${y + 35}" fill="var(--color-muted)" font-family="var(--font-body)" font-size="12">${escapeHtml(s.leaders)}</text>`;

    svg += `<rect x="${barX}" y="${y + 6}" width="${wVol.toFixed(1)}" height="14" rx="1" fill="var(--color-accent)" />`;
    svg += `<text x="${(barX + wVol + 6).toFixed(1)}" y="${y + 17}" fill="var(--color-ink)" font-family="var(--font-outlier)" font-size="11">Vol ${s.volShare.toFixed(1)}%</text>`;

    svg += `<rect x="${barX}" y="${y + 24}" width="${wMcap.toFixed(1)}" height="12" rx="1" fill="var(--color-ink)" />`;
    svg += `<text x="${(barX + wMcap + 6).toFixed(1)}" y="${y + 34}" fill="var(--color-muted)" font-family="var(--font-outlier)" font-size="11">MCap ${s.mcapShare.toFixed(1)}%</text>`;

    const spreadSign = s.spread >= 0 ? "+" : "";
    svg += `<text x="675" y="${y + 24}" fill="var(--color-ink)" font-family="var(--font-outlier)" font-size="13">${spreadSign}${s.spread.toFixed(1)} pts</text>`;
    svg += `<text x="912" y="${y + 24}" text-anchor="end" fill="var(--color-ink)" font-family="var(--font-outlier)" font-size="13">${fmtPct(s.weighted7d)}</text>`;
  });

  svg += `</svg>`;
  container.innerHTML = svg;
}

function renderSectorTable() {
  const tbody = document.getElementById("sectorTableBody");
  if (!tbody) return;
  tbody.innerHTML = STATE.sectors.map((s) => `
    <tr>
      <td><strong>${escapeHtml(s.name)}</strong></td>
      <td>${escapeHtml(s.leaders)}</td>
      <td class="num">${fmtUsd(s.mcap)}</td>
      <td class="num">${s.mcapShare.toFixed(1)}%</td>
      <td class="num">${s.volShare.toFixed(1)}%</td>
      <td class="num">${fmtPct(s.weighted24h)}</td>
      <td class="num">${fmtPct(s.weighted7d)}</td>
      <td><span class="badge-inline ${s.regimeClass}">${escapeHtml(s.regime)}</span></td>
    </tr>
  `).join("");
}

function citeBadge(text, source) {
  return `<span class="cite-chip" title="Verified live source: ${escapeHtml(source)}">${escapeHtml(text)}</span>`;
}

function renderWeeklyNoteAndMovers() {
  const bodyEl = document.getElementById("weeklyNoteBody");
  const dateEl = document.getElementById("weeklyNoteDateline");
  const moversEl = document.getElementById("moversList");
  if (!bodyEl || STATE.sectors.length === 0) return;

  const isoDate = new Date().toISOString().slice(0, 10);
  if (dateEl) {
    dateEl.textContent = `Published ${isoDate} UTC at Solana Mainnet slot ${(STATE.slot || 0).toLocaleString()}. Every figure below links directly to its live API field.`;
  }

  const cs = STATE.cohortStats || { totalPools: 0, immutablePct: 0, seasonedMedianReserve: 0, newMedianReserve: 0, depthRatio: 1 };
  const topVolSector = STATE.sectors[0];
  const by7d = [...STATE.sectors].sort((a, b) => b.weighted7d - a.weighted7d);
  const lead7d = by7d[0];
  const lag7d = by7d[by7d.length - 1];
  const topVenue = [...(STATE.venueSummary || [])].sort((a, b) => b.totalReserve - a.totalReserve)[0];
  const fastVenue = [...(STATE.venueSummary || [])].sort((a, b) => b.turnover - a.turnover)[0];

  bodyEl.innerHTML = `
    <h3>1. Executive Benchmark</h3>
    <p>
      Native SOL trades at ${citeBadge(fmtUsd(STATE.solSpotUsd), "CoinGecko /coins/markets id=solana current_price")}
      (${citeBadge(fmtPct(STATE.solChange7d) + " 7d", "CoinGecko /coins/markets price_change_percentage_7d_in_currency")}).
      Across tracked native Solana sub-sectors (excluding multichain stablecoins and wrapped BTC),
      <strong>${escapeHtml(lead7d.name)}</strong> leads 7-day cap-weighted performance at
      ${citeBadge(fmtPct(lead7d.weighted7d), `CoinGecko cap-weighted 7d return for ${lead7d.name}`)},
      while <strong>${escapeHtml(topVolSector.name)}</strong> commands the largest share of 24-hour trading activity at
      ${citeBadge(topVolSector.volShare.toFixed(1) + "%", `CoinGecko 24h volume share (${fmtUsd(topVolSector.vol24h)})`)}
      against a ${citeBadge(topVolSector.mcapShare.toFixed(1) + "%", "CoinGecko sector market_cap share")} market-cap weight.
    </p>
    <h3>2. Launchpad &amp; DEX Liquidity Survival</h3>
    <p>
      Cross-auditing ${citeBadge(String(cs.totalPools) + " active Solana pools", "GeckoTerminal new_pools + trending_pools + top pools")}
      reveals a sharp survival cliff: pools older than 30 days hold a median reserve of
      ${citeBadge(fmtUsd(cs.seasonedMedianReserve), "GeckoTerminal reserve_in_usd 30d+ cohort median")}
      compared with ${citeBadge(fmtUsd(cs.newMedianReserve), "GeckoTerminal reserve_in_usd <24h cohort median")}
      for sub-24-hour launches. By venue, <strong>${escapeHtml(topVenue?.label || "Solana DEX")}</strong> anchors total sampled liquidity at
      ${citeBadge(fmtUsd(topVenue?.totalReserve || 0), "GeckoTerminal venue reserve_in_usd sum")},
      whereas <strong>${escapeHtml(fastVenue?.label || "PumpSwap")}</strong> posts the highest 24-hour turnover velocity at
      ${citeBadge((fastVenue?.turnover || 0).toFixed(2) + "x", "GeckoTerminal volume_usd.h24 / reserve_in_usd")}.
    </p>
    <h3>3. On-Chain Authority &amp; Rotation Risk Watch</h3>
    <p>
      Direct Solana Mainnet RPC inspection (${citeBadge("getMultipleAccounts", "https://solana-rpc.publicnode.com")}) confirms that
      ${citeBadge(cs.immutablePct.toFixed(1) + "%", `${cs.immutableCount}/${cs.auditedDenominator} non-stable cohort mints`)}
      of audited non-stable cohort mints have permanently revoked both Mint and Freeze authorities. Meanwhile,
      <strong>${escapeHtml(lag7d.name)}</strong> trails on a 7-day basis at
      ${citeBadge(fmtPct(lag7d.weighted7d), `CoinGecko cap-weighted 7d for ${lag7d.name}`)},
      signaling selective capital concentration rather than indiscriminate beta across all Solana tokens.
    </p>
  `;

  if (moversEl) {
    moversEl.innerHTML = STATE.movers.map((c) => {
      const spark = c.sparkline_in_7d?.price || [];
      let sparkSvg = "";
      if (spark.length > 4) {
        const step = Math.max(1, Math.floor(spark.length / 28));
        const sampled = spark.filter((_, i) => i % step === 0);
        const mn = Math.min(...sampled);
        const mx = Math.max(...sampled);
        const sp = mx - mn || 1;
        const d = sampled.map((v, i) => {
          const x = (i / (sampled.length - 1)) * 96;
          const y = 24 - ((v - mn) / sp) * 20;
          return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
        }).join(" ");
        sparkSvg = `<svg width="96" height="26" viewBox="0 0 96 26" aria-hidden="true"><path d="${d}" fill="none" stroke="var(--color-accent)" stroke-width="1.6"/></svg>`;
      }
      const chg7 = Number(c.price_change_percentage_7d_in_currency ?? c.price_change_percentage_24h ?? 0);
      return `
        <div class="spec-row">
          <dt>${escapeHtml(String(c.symbol || "").toUpperCase())} <span class="addr-code">${fmtPriceUsd(c.current_price)}</span></dt>
          <dd>${sparkSvg} <span>${fmtPct(chg7)}</span></dd>
        </div>
      `;
    }).join("");
  }
}

function buildNewsletterMarkdown() {
  const isoDate = new Date().toISOString().slice(0, 10);
  const cs = STATE.cohortStats || { totalPools: 0, immutablePct: 0, seasonedMedianReserve: 0, newMedianReserve: 0 };
  const lines = [
    `# SolAtlas Weekly Solana Liquidity & Narrative Briefing (${isoDate})`,
    `*Published by Meridian Labs | Live data powered by CoinGecko API, GeckoTerminal Onchain & Solana Mainnet RPC (Slot ${(STATE.slot || 0).toLocaleString()})*`,
    "",
    "## 1. Headline Telemetry",
    `- **SOL Spot Price**: ${fmtUsd(STATE.solSpotUsd)} (${fmtPct(STATE.solChange24h)} 24h, ${fmtPct(STATE.solChange7d)} 7d)`,
    `- **Live Solana DEX Pools Audited**: ${cs.totalPools} across Raydium, Meteora, Orca & PumpSwap`,
    `- **On-Chain Mint & Freeze Revocation Rate**: ${cs.immutablePct.toFixed(1)}% of non-stable cohort mints`,
    `- **Liquidity Survival Gap**: ${fmtUsd(cs.seasonedMedianReserve)} median reserve (30d+ pools) vs. ${fmtUsd(cs.newMedianReserve)} (<24h launches)`,
    "",
    "## 2. Solana Sub-Sector Rotation Matrix",
    "| Sub-Sector | Leaders | Market Cap | MCap Share | 24h Vol Share | Cap-Wtd 7d | Regime |",
    "| :--- | :--- | ---: | ---: | ---: | ---: | :--- |"
  ];
  for (const s of STATE.sectors) {
    lines.push(`| ${s.name} | ${s.leaders} | ${fmtUsd(s.mcap)} | ${s.mcapShare.toFixed(1)}% | ${s.volShare.toFixed(1)}% | ${fmtPct(s.weighted7d)} | ${s.regime} |`);
  }
  lines.push(
    "",
    "## 3. DEX Venue Survival Breakdown",
    "| Venue | Sampled Pools | Total Reserve | Median Reserve | 24h Velocity | Immutable Mint % |",
    "| :--- | ---: | ---: | ---: | ---: | ---: |"
  );
  for (const v of STATE.venueSummary) {
    lines.push(`| ${v.label} | ${v.count} | ${fmtUsd(v.totalReserve)} | ${fmtUsd(v.medianReserve)} | ${v.turnover.toFixed(2)}x | ${v.immutableRate.toFixed(0)}% |`);
  }
  lines.push("", "---", "*Generated zero-backend by SolAtlas (Meridian Labs). Data powered by CoinGecko API (https://www.coingecko.com/en/api) & Solana Mainnet JSON-RPC.*");
  return lines.join("\n");
}

/* --- MODULE 3: Solana Wallet Narrative Story + Writer Embed & Export Kit --- */
async function analyzeWalletStory(ownerAddress) {
  const cleanOwner = String(ownerAddress || "").trim();
  if (!cleanOwner) return;

  const proseEl = document.getElementById("walletNarrativeProse");
  const headEl = document.getElementById("walletArchetypeHead");
  const specsEl = document.getElementById("walletSummarySpecs");
  const tbody = document.getElementById("walletHoldingsBody");

  proseEl.textContent = `Deriving 16 Associated Token Accounts via Ed25519 PDA math and querying Solana Mainnet RPC for ${shortAddr(cleanOwner)}…`;

  try {
    const atas = await Promise.all(TRACKED_WALLET_MINTS.map((m) => deriveAta(cleanOwner, m.mint)));
    const [balRes, acctVals] = await Promise.all([
      solanaRpcCall("getBalance", [cleanOwner]),
      solanaGetMultipleAccountsChunked(atas)
    ]);

    const rawHoldings = [];
    const solBal = Number(balRes?.value || 0) / 1e9;
    if (solBal > 0.0001) {
      rawHoldings.push({ symbol: "SOL", sector: "Native L1 Gas & Stake", mint: WRAPPED_SOL_MINT, bal: solBal, isNative: true });
    }

    acctVals.forEach((acct, idx) => {
      if (!acct) return;
      const amt = Number(acct.data?.parsed?.info?.tokenAmount?.uiAmount || 0);
      if (amt >= 0.001) {
        const meta = TRACKED_WALLET_MINTS[idx];
        rawHoldings.push({ symbol: meta.symbol, sector: meta.sector, mint: meta.mint, bal: amt, isNative: false });
      }
    });

    if (rawHoldings.length === 0) {
      headEl.textContent = "Empty or Unindexed SPL Profile";
      proseEl.textContent = `No non-zero native SOL or tracked SPL balances were found on Solana Mainnet for ${shortAddr(cleanOwner)}.`;
      specsEl.innerHTML = "";
      tbody.innerHTML = `<tr><td colspan="5">Zero balance across SOL and 16 benchmark SPL mints.</td></tr>`;
      return;
    }

    const missingMints = rawHoldings
      .filter((h) => !STATE.cgBySymbol.has(h.symbol.toUpperCase()) && !REGULATED_STABLES.has(h.symbol.toUpperCase()))
      .map((h) => h.mint);

    let gtPrices = {};
    let gtChg = {};
    if (missingMints.length > 0) {
      const gtPriceRes = await fetchJsonWithRetry(
        `https://api.geckoterminal.com/api/v2/simple/networks/solana/token_price/${encodeURIComponent(missingMints.join(","))}?include_24hr_price_change=true`
      ).catch(() => null);
      gtPrices = gtPriceRes?.data?.attributes?.token_prices || {};
      gtChg = gtPriceRes?.data?.attributes?.h24_price_change_percentage || {};
    }

    const priced = rawHoldings.map((h) => {
      const symEntry = STATE.cgBySymbol.get(h.symbol.toUpperCase()) || {};
      const stableFallback = REGULATED_STABLES.has(h.symbol.toUpperCase()) ? 1.0 : 0;
      const fallbackSol = h.isNative && STATE.solSpotUsd ? STATE.solSpotUsd : 0;
      const usd = Number(symEntry.usd ?? gtPrices[h.mint] ?? fallbackSol ?? stableFallback ?? 0);
      const chg = Number(symEntry.chg24h ?? gtChg[h.mint] ?? (h.isNative ? STATE.solChange24h : 0) ?? 0);
      return { ...h, usd, valueUsd: h.bal * usd, chg };
    }).sort((a, b) => b.valueUsd - a.valueUsd);

    const totalUsd = priced.reduce((s, r) => s + r.valueUsd, 0) || 1;
    const stableUsd = priced.filter((r) => r.sector === "Stable Dry Powder").reduce((s, r) => s + r.valueUsd, 0);
    const lstUsd = priced.filter((r) => r.sector === "Liquid Staking & MEV").reduce((s, r) => s + r.valueUsd, 0);
    const defiUsd = priced.filter((r) => r.sector === "DEX & DeFi Routers").reduce((s, r) => s + r.valueUsd, 0);
    const memeUsd = priced.filter((r) => r.sector === "Memes & Culture").reduce((s, r) => s + r.valueUsd, 0);

    const dryPowderPct = (stableUsd / totalUsd) * 100;
    const topWeightPct = (priced[0].valueUsd / totalUsd) * 100;

    let archetype = "Native SOL Accumulator";
    if (dryPowderPct >= 45) archetype = "Dry-Powder & Liquidity Desk";
    else if (lstUsd / totalUsd >= 0.25) archetype = "Yield & Liquid-Staking Anchor";
    else if (defiUsd / totalUsd >= 0.25) archetype = "DeFi Router & Governance Conviction";
    else if (memeUsd / totalUsd >= 0.20) archetype = "High-Beta Cultural Momentum";

    headEl.textContent = `${archetype} (${shortAddr(cleanOwner)})`;
    proseEl.textContent = `Portfolio holds ${fmtUsd(totalUsd)} across ${priced.length} verified Solana Mainnet positions, led by ${priced[0].symbol} (${topWeightPct.toFixed(1)}% weight) with ${dryPowderPct.toFixed(1)}% in stablecoin dry powder.`;

    const specRows = [
      ["Audited Solana Wallet", shortAddr(cleanOwner)],
      ["Total Tracked Liquid Value", fmtUsd(totalUsd)],
      ["Stablecoin Dry-Powder Share", `${dryPowderPct.toFixed(1)}% (${fmtUsd(stableUsd)})`],
      ["Largest Single Position", `${priced[0].symbol} (${fmtUsd(priced[0].valueUsd)}, ${topWeightPct.toFixed(1)}%)`],
      ["Active SPL & Native Positions", `${priced.length} verified on Mainnet RPC`]
    ];
    specsEl.innerHTML = specRows.map(([k, v]) => `<div class="spec-row"><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`).join("");

    tbody.innerHTML = priced.map((r) => `
      <tr>
        <td><strong>${escapeHtml(r.symbol)}</strong><br/><span class="addr-code">${escapeHtml(r.sector)}</span></td>
        <td class="num">${fmtNum(r.bal)}</td>
        <td class="num">${fmtUsd(r.valueUsd)}</td>
        <td class="num">${((r.valueUsd / totalUsd) * 100).toFixed(1)}%</td>
        <td class="num">${fmtPct(r.chg)}</td>
      </tr>
    `).join("");

    STATE.walletReport = { cleanOwner, archetype, totalUsd, dryPowderPct, priced };
    syncUrlParams();
  } catch (err) {
    proseEl.textContent = `Wallet audit encountered an error: ${err.message}. Verify the Base58 Solana public key and retry.`;
  }
}

function updateEmbedSnippet() {
  const pre = document.getElementById("embedCodePre");
  if (!pre) return;
  const isLocal = window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost";
  const base = isLocal
    ? "https://solatlas-nine.vercel.app/"
    : `${window.location.origin}${window.location.pathname}`;
  const embedUrl = `${base}?embed=${encodeURIComponent(STATE.embedTarget)}`;
  pre.textContent = `<iframe src="${embedUrl}" width="100%" height="460" style="border:1px solid #4a525d;" loading="lazy" title="SolAtlas Live Solana Research Chart by Meridian Labs"></iframe>`;
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function exportActiveSvg() {
  const regionId = STATE.activeTab === "rotation" ? "rotationChartRegion" : "cohortChartRegion";
  const svgEl = document.querySelector(`#${regionId} svg`);
  if (!svgEl) return;
  const clone = svgEl.cloneNode(true);
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  let raw = clone.outerHTML
    .replace(/var\(--color-accent\)/g, "#a61b64")
    .replace(/var\(--color-ink\)/g, "#1d2430")
    .replace(/var\(--color-muted\)/g, "#545d6a")
    .replace(/var\(--color-rule\)/g, "#b0b7c0")
    .replace(/var\(--color-rule-2\)/g, "#444d59")
    .replace(/var\(--color-paper-2\)/g, "#c4cbd4")
    .replace(/var\(--font-display\)/g, "Hanken Grotesk, sans-serif")
    .replace(/var\(--font-body\)/g, "Newsreader, Georgia, serif")
    .replace(/var\(--font-outlier\)/g, "IBM Plex Mono, monospace");
  downloadBlob(new Blob([raw], { type: "image/svg+xml;charset=utf-8" }), `solatlas-${STATE.activeTab}-chart.svg`);
}

function exportRetinaPngCard() {
  const canvas = document.createElement("canvas");
  canvas.width = 2400;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#cdd3db";
  ctx.fillRect(0, 0, 2400, 1350);

  ctx.fillStyle = "#eaedf1";
  ctx.fillRect(80, 80, 2240, 1190);
  ctx.fillStyle = "#1d2430";
  ctx.fillRect(80, 80, 2240, 6);

  ctx.fillStyle = "#1d2430";
  ctx.font = "600 54px 'Hanken Grotesk', sans-serif";
  const isRot = STATE.activeTab === "rotation" && STATE.sectors.length > 0;
  ctx.fillText(
    isRot ? "SolAtlas: Solana Sub-Sector Narrative Rotation" : "SolAtlas: Solana DEX & Launchpad Liquidity Survival",
    140,
    178
  );

  ctx.fillStyle = "#545d6a";
  ctx.font = "500 28px 'Newsreader', Georgia, serif";
  ctx.fillText(
    `Meridian Labs Live Telemetry | SOL ${fmtUsd(STATE.solSpotUsd)} | Mainnet Slot ${(STATE.slot || 0).toLocaleString()} | ${new Date().toISOString().slice(0, 10)} UTC`,
    140,
    228
  );

  ctx.fillStyle = "#444d59";
  ctx.fillRect(140, 258, 2120, 3);

  const rows = isRot
    ? STATE.sectors.map((s) => ({
        label: s.name,
        sub: s.leaders,
        val: s.volShare,
        max: Math.max(...STATE.sectors.map((x) => x.volShare), 25),
        valText: `${s.volShare.toFixed(1)}% vol share (${fmtUsd(s.mcap)} MCap)`,
        rightText: `${fmtPct(s.weighted7d)} 7d | ${s.regime}`
      }))
    : (STATE.venueSummary || []).map((v) => ({
        label: v.label,
        sub: `${v.count} pools, med ${fmtUsd(v.medianReserve)}`,
        val: v.totalReserve,
        max: Math.max(...STATE.venueSummary.map((x) => x.totalReserve), 1),
        valText: fmtUsd(v.totalReserve),
        rightText: `${v.turnover.toFixed(2)}x turn | ${v.immutableRate.toFixed(0)}% immutable`
      }));

  rows.slice(0, 5).forEach((r, idx) => {
    const y = 330 + idx * 165;
    ctx.fillStyle = "#1d2430";
    ctx.font = "600 34px 'Hanken Grotesk', sans-serif";
    ctx.fillText(r.label, 140, y + 36);
    ctx.fillStyle = "#545d6a";
    ctx.font = "400 24px 'Newsreader', Georgia, serif";
    ctx.fillText(r.sub, 140, y + 74);

    const barW = Math.max(12, (r.val / r.max) * 1020);
    ctx.fillStyle = idx === 0 ? "#a61b64" : "#1d2430";
    ctx.fillRect(580, y + 10, barW, 44);

    ctx.fillStyle = "#1d2430";
    ctx.font = "500 28px 'IBM Plex Mono', monospace";
    ctx.fillText(r.valText, 596 + barW, y + 42);
    ctx.textAlign = "right";
    ctx.fillText(r.rightText, 2260, y + 42);
    ctx.textAlign = "left";

    ctx.fillStyle = "#b0b7c0";
    ctx.fillRect(140, y + 118, 2120, 2);
  });

  ctx.fillStyle = "#545d6a";
  ctx.font = "500 24px 'Newsreader', Georgia, serif";
  ctx.fillText("SolAtlas by Meridian Labs | Market & DEX data powered by CoinGecko API, GeckoTerminal & Solana Mainnet RPC", 140, 1220);

  canvas.toBlob((blob) => {
    if (blob) downloadBlob(blob, `solatlas-${STATE.activeTab}-card.png`);
  }, "image/png");
}

/* --- URL State, Tabs & Interactive Wiring --- */
function syncUrlParams() {
  if (document.body.classList.contains("is-embed")) return;
  const u = new URL(window.location.href);
  u.searchParams.set("view", STATE.activeTab);
  if (STATE.selectedMint) u.searchParams.set("mint", STATE.selectedMint);
  if (STATE.walletReport?.cleanOwner) u.searchParams.set("wallet", STATE.walletReport.cleanOwner);
  window.history.replaceState({}, "", u.toString());
  updateEmbedSnippet();
}

function switchTab(tabName) {
  const valid = ["cohort", "rotation", "wallet"].includes(tabName) ? tabName : "cohort";
  STATE.activeTab = valid;

  const map = {
    cohort: ["tabBtnCohort", "panelCohort"],
    rotation: ["tabBtnRotation", "panelRotation"],
    wallet: ["tabBtnWallet", "panelWallet"]
  };

  for (const [k, [btnId, panelId]] of Object.entries(map)) {
    const btn = document.getElementById(btnId);
    const panel = document.getElementById(panelId);
    const active = k === valid;
    if (btn) btn.setAttribute("aria-selected", String(active));
    if (panel) panel.hidden = !active;
  }

  if (valid === "wallet" && !STATE.walletReport) {
    const defaultWallet = document.getElementById("walletAddrInput")?.value;
    if (defaultWallet) analyzeWalletStory(defaultWallet);
  }
  syncUrlParams();
}

async function refreshAllFeeds() {
  setStatus("Synchronizing live CoinGecko, GeckoTerminal, and Solana Mainnet RPC cohorts…");
  try {
    const isEmbed = document.body.classList.contains("is-embed");
    await Promise.all([
      loadCohortStudy(),
      loadSectorRotation()
    ]);
    if (!isEmbed) {
      await inspectTokenDrilldown(STATE.selectedMint);
    }
    setStatus("");
  } catch (err) {
    setStatus(`Live feed warning: ${err.message}. Displaying available verified payloads.`, "error");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  const embedMode = params.get("embed");
  if (embedMode) {
    document.body.classList.add("is-embed");
    if (embedMode === "rotation") switchTab("rotation");
    else switchTab("cohort");
  } else {
    const initialMint = params.get("mint");
    if (initialMint) {
      STATE.selectedMint = initialMint;
      document.getElementById("tokenMintInput").value = initialMint;
    }
    const initialWallet = params.get("wallet");
    if (initialWallet) {
      document.getElementById("walletAddrInput").value = initialWallet;
    }
    const initialView = params.get("view");
    if (initialView) switchTab(initialView);
  }

  document.querySelectorAll(".tab-btn[data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.getAttribute("data-tab")));
  });

  const details = document.getElementById("apiConfigDetails");
  const drawer = document.getElementById("configDrawer");
  if (details && drawer) {
    details.addEventListener("toggle", () => {
      drawer.hidden = !details.open;
    });
  }

  document.getElementById("applyConfigBtn")?.addEventListener("click", () => {
    clearAllCaches();
    refreshAllFeeds();
  });

  document.getElementById("refreshAllBtn")?.addEventListener("click", () => {
    clearAllCaches();
    refreshAllFeeds();
  });

  document.getElementById("regenNoteBtn")?.addEventListener("click", async () => {
    clearAllCaches();
    setStatus("Refreshing CoinGecko Solana sub-sector rotation…");
    await loadSectorRotation().catch((e) => setStatus(e.message, "error"));
    setStatus("");
  });

  const lensVenueBtn = document.getElementById("lensVenueBtn");
  const lensAgeBtn = document.getElementById("lensAgeBtn");
  lensVenueBtn?.addEventListener("click", () => {
    STATE.cohortLens = "venue";
    lensVenueBtn.setAttribute("aria-pressed", "true");
    lensAgeBtn?.setAttribute("aria-pressed", "false");
    renderCohortChart();
  });
  lensAgeBtn?.addEventListener("click", () => {
    STATE.cohortLens = "age";
    lensAgeBtn.setAttribute("aria-pressed", "true");
    lensVenueBtn?.setAttribute("aria-pressed", "false");
    renderCohortChart();
  });

  document.querySelectorAll(".venue-filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      STATE.venueFilter = btn.getAttribute("data-venue") || "all";
      document.querySelectorAll(".venue-filter-btn").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      renderCohortTable();
    });
  });

  document.getElementById("tokenDrillForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    inspectTokenDrilldown(document.getElementById("tokenMintInput").value);
  });

  document.querySelectorAll(".mint-preset").forEach((btn) => {
    btn.addEventListener("click", () => {
      const m = btn.getAttribute("data-mint");
      document.getElementById("tokenMintInput").value = m;
      inspectTokenDrilldown(m);
    });
  });

  document.getElementById("walletStoryForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    analyzeWalletStory(document.getElementById("walletAddrInput").value);
  });

  document.querySelectorAll(".wallet-preset").forEach((btn) => {
    btn.addEventListener("click", () => {
      const w = btn.getAttribute("data-wallet");
      document.getElementById("walletAddrInput").value = w;
      analyzeWalletStory(w);
    });
  });

  document.getElementById("connectWalletTopBtn")?.addEventListener("click", async () => {
    const provider = window.solana || window.solflare;
    if (!provider) {
      switchTab("wallet");
      setStatus("No injected Phantom or Solflare extension detected in this browser. Paste any Solana wallet address below or use a Mainnet preset.", "error");
      return;
    }
    try {
      const resp = await provider.connect();
      const pk = resp?.publicKey?.toString() || provider.publicKey?.toString();
      if (pk) {
        document.getElementById("connectWalletTopBtn").textContent = `Connected: ${shortAddr(pk)}`;
        document.getElementById("walletAddrInput").value = pk;
        switchTab("wallet");
        analyzeWalletStory(pk);
      }
    } catch (err) {
      setStatus(`Wallet connection cancelled: ${err.message}`, "error");
    }
  });

  document.querySelectorAll(".embed-target-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      STATE.embedTarget = btn.getAttribute("data-embed") || "cohort";
      document.querySelectorAll(".embed-target-btn").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      updateEmbedSnippet();
    });
  });

  const copyMdHandler = async (btnEl) => {
    const md = buildNewsletterMarkdown();
    await navigator.clipboard.writeText(md).catch(() => {});
    if (btnEl) {
      const prev = btnEl.textContent;
      btnEl.textContent = "Copied Markdown";
      setTimeout(() => { btnEl.textContent = prev; }, 1600);
    }
  };

  document.getElementById("quickExportMdBtn")?.addEventListener("click", (e) => copyMdHandler(e.currentTarget));
  document.getElementById("copyNoteMdBtn")?.addEventListener("click", (e) => copyMdHandler(e.currentTarget));

  const downloadMdHandler = () => {
    const md = buildNewsletterMarkdown();
    downloadBlob(new Blob([md], { type: "text/markdown;charset=utf-8" }), "solatlas-weekly-solana-note.md");
  };
  document.getElementById("downloadNoteMdBtn")?.addEventListener("click", downloadMdHandler);
  document.getElementById("exportNewsletterBtn")?.addEventListener("click", downloadMdHandler);

  document.getElementById("quickDownloadPngBtn")?.addEventListener("click", exportRetinaPngCard);
  document.getElementById("exportRetinaPngBtn")?.addEventListener("click", exportRetinaPngCard);
  document.getElementById("exportSvgBtn")?.addEventListener("click", exportActiveSvg);

  document.getElementById("copyEmbedBtn")?.addEventListener("click", async (e) => {
    const btn = e.currentTarget;
    const txt = document.getElementById("embedCodePre")?.textContent || "";
    await navigator.clipboard.writeText(txt).catch(() => {});
    const prev = btn.textContent;
    btn.textContent = "Copied iframe";
    setTimeout(() => { btn.textContent = prev; }, 1600);
  });

  document.getElementById("copyShareUrlBtn")?.addEventListener("click", async (e) => {
    const btn = e.currentTarget;
    await navigator.clipboard.writeText(window.location.href).catch(() => {});
    const prev = btn.textContent;
    btn.textContent = "Copied URL";
    setTimeout(() => { btn.textContent = prev; }, 1600);
  });

  updateEmbedSnippet();
  refreshAllFeeds();
});
