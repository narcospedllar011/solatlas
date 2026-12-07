# SolAtlas: Solana Liquidity Survival, Sector Rotation & Data-Story Studio

[![Data powered by CoinGecko API](https://img.shields.io/badge/Data%20powered%20by-CoinGecko%20API-8DC63F?style=for-the-badge)](https://www.coingecko.com/en/api)
[![Network Solana Mainnet](https://img.shields.io/badge/Network-Solana%20Mainnet-14F195?style=for-the-badge)](https://solana.com)
[![License MIT](https://img.shields.io/badge/License-MIT-1d2430?style=for-the-badge)](./LICENSE)

> **Built from scratch in December 2026 by Meridian Labs** for the **CoinGecko API x Superteam Long Tail Hackathon (`Analytics, Data & Media` Track)**.
> Market, sector, and DEX pool data powered by [CoinGecko API](https://www.coingecko.com/en/api) and CoinGecko Onchain (GeckoTerminal), cross-audited live against **Solana Mainnet JSON-RPC**.

**Live Studio:** [https://solatlas-nine.vercel.app/](https://solatlas-nine.vercel.app/)
**Live Walkthrough Video (1080p):** [https://solatlas-nine.vercel.app/demo.html](https://solatlas-nine.vercel.app/demo.html) ([Direct MP4](https://solatlas-nine.vercel.app/videos/solatlas-demo.mp4))
**Live Embed Widget Preview:** [https://solatlas-nine.vercel.app/?embed=cohort](https://solatlas-nine.vercel.app/?embed=cohort)

Most crypto dashboards print raw price tickers without explaining whether newly launched liquidity survives, which sub-sector actually commands real volume relative to its market cap, or whether an SPL token's supply is immutable on-chain. **SolAtlas** turns live Solana market and on-chain telemetry into **something researchers, writers, and traders read, cite, and embed**:

1. **Solana DEX & Launchpad Liquidity Survival Cohort Study**: Samples live newly created, trending, and top-reserve Solana DEX pools across **Raydium, Meteora, Orca, and PumpSwap**, cross-auditing every cohort token mint in one batched **Solana Mainnet `getMultipleAccounts`** call to compare reserve retention (`<24h`, `1-7d`, `7-30d`, `30d+`), 24h volume-to-reserve turnover, 7-day 4h OHLCV price trajectories, and on-chain Mint/Freeze revocation rates.
2. **Narrative Rotation Radar & Citation-Verified Weekly Analyst Note**: Tracks five native Solana sub-sectors (**DEX & DeFi Routers, Liquid Staking & MEV, Memes & Culture, AI & DePIN Compute, Oracles & Cross-Chain**) while filtering out multichain stablecoins and BTC wrappers so `USDT`/`WBTC` global market caps never distort Solana sector shares. Generates a publication-ready **Weekly Solana Liquidity & Narrative Briefing** where every numeric claim carries a verified inline API source badge.
3. **Solana Wallet Narrative Story & Writer Media Kit**: Derives 16 SPL Associated Token Accounts deterministically in the browser via pure WebCrypto + BigInt **Ed25519 off-curve PDA math**, reads live Mainnet balances (`getBalance` + `getMultipleAccounts`), grades portfolio narrative tilt and dry-powder share, and exports **1-click `<iframe>` live chart embeds**, **Substack/Ghost Markdown issues**, **vector SVGs**, and **2400x1350 Retina PNG cards**.

---

## Screenshots

### 1. Solana DEX & Launchpad Liquidity Survival Cohort Study + 7-Day OHLCV Audit
![SolAtlas Launchpad and DEX Liquidity Survival Study](https://solatlas-nine.vercel.app/screenshots/hero_cohort_survival.png)

### 2. Solana Sub-Sector Narrative Rotation Radar & Citation-Verified Weekly Analyst Note
![SolAtlas Sector Rotation Radar and Weekly Research Note](https://solatlas-nine.vercel.app/screenshots/sector_rotation_note.png)

### 3. Live Solana Wallet Narrative Story (Ed25519 PDA ATA Scan) & Writer Embed Kit
![SolAtlas Wallet Narrative Story and Writer Embed Kit](https://solatlas-nine.vercel.app/screenshots/wallet_story_embed_kit.png)

---

## How Coingecko API is used

SolAtlas runs 100% client-side with zero backend servers or hardcoded secrets, combining **CoinGecko REST API v3** and **CoinGecko Onchain / GeckoTerminal API v2** (with optional session-memory `x-cg-demo-api-key` support and automatic rate-limit pacing):

1. **Solana Sub-Sector Capital Rotation & 7-Day Sparklines (`/api/v3/coins/markets`)**:
   - Queries curated native Solana benchmark constituents (`vs_currency=usd`, `sparkline=true`, `price_change_percentage=24h,7d`) alongside `category=solana-ecosystem&per_page=100`, explicitly excluding multichain fiat stablecoins (`USDT`, `USDC`, `USDS`, `PYUSD`) and non-Solana wrapped assets (`WBTC`, `cbBTC`) from sector denominators.
   - Computes **Market Cap Share (%)**, **24h Volume Share (%)**, **Volume-vs-MCap Overweight Spread**, **Cap-Weighted 24h & 7d Returns**, and **Flow Regimes** (*Leading Inflow*, *High-Velocity Churn*, *Relative Outperformer*, *Cooling Lag*).
2. **Live Solana Launchpad & DEX Cohort Sampling (`/api/v2/networks/solana/new_pools`, `/trending_pools`, `/pools?page=1`)**:
   - Samples newly launched, trending, and top-liquidity Solana pools (`include=base_token,quote_token,dex`), deduplicating pool addresses and grouping across **Raydium**, **Meteora**, **Orca**, and **PumpSwap** as well as four age survival cohorts (`Under 24h`, `1 to 7 days`, `7 to 30 days`, `30+ days`).
3. **Volume-Ranked Token Drilldown, Holder Concentration & 7-Day 4h OHLCV (`/api/v2/networks/solana/tokens/{mint}`, `/pools`, `/info`, `/ohlcv/hour`, `/api/v3/simple/token_price/solana`)**:
   - Sorts every token's active Solana pools strictly descending by `volume_usd.h24` (with `reserve_in_usd` tie-break), matches `base_token_price_usd` vs `quote_token_price_usd` per pool, extracts Top-10 holder concentration (`holders.distribution_percentage.top_10`), and plots 7-day 4-hour OHLCV candle curves.
   - Batch-prices multi-asset Solana wallets via `/api/v3/simple/token_price/solana` and `/api/v2/simple/networks/solana/token_price/{mints}`.

---

## How Solana is used

SolAtlas queries **Solana Mainnet JSON-RPC** (`https://solana-rpc.publicnode.com` with automatic failover to `https://api.mainnet-beta.solana.com`) directly from the browser:

1. **Batched Cohort Mint & Token-2022 Authority Cross-Audit (`getSlot`, `getMultipleAccounts` with `jsonParsed`)**:
   - Extracts every unique SPL token mint across the sampled DEX cohort (`35-55` mints) and audits them in a single batched `getMultipleAccounts` Mainnet RPC call.
   - Verifies program ownership (`SPL Token` vs `Token-2022`), live `supply` and `decimals`, whether `mintAuthority` and `freezeAuthority` are permanently revoked (`null`), and whether `Token-2022` extensions (`permanentDelegate`, `transferFeeConfig`, `transferHook`, `nonTransferable`) are active, distinguishing regulated fiat issuers (`USDC`, `USDT`) from unrevoked launchpad tokens.
2. **Zero-Dependency Client-Side Ed25519 PDA ATA Wallet Story (`deriveAta` + `getBalance` + `getMultipleAccounts`)**:
   - Connects to injected Solana wallets (`Phantom` / `Solflare`) or audits any pasted Solana Mainnet public key.
   - Derives 16 Associated Token Account PDAs (`ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL`) in pure browser WebCrypto (`SHA-256`) + BigInt modulo `2^255 - 19` Ed25519 off-curve verification, reads native `SOL` + SPL balances in two RPC calls, and generates a shareable **Wallet Narrative & Liquidity Quality Story**.

---

## Quickstart (Zero Keys Required)

```bash
cp .env.example .env
python -m http.server 8080
```

Open `http://localhost:8080` in any modern browser. Embed compact live charts on external articles using `?embed=cohort` or `?embed=rotation`.

### Run Unit & Live Mainnet / CoinGecko Integration Tests

```bash
python tests/test_solatlas.py -v
```

---

## License

MIT License — Copyright (c) 2026 **Meridian Labs**. Market and DEX liquidity data powered by [CoinGecko API](https://www.coingecko.com/en/api).
