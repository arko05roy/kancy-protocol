# Kancy Protocol — Phase A Market Ideation (2026-11-30)

- **Target:** Kancy Protocol (Uniswap v4 hook + first-loss staked LP managers + Curator vaults, Unichain Sepolia / UHI11 & post-hackathon growth)
- **Mode:** Hackathon (sponsored / UHI11) + Ecosystem Growth
- **Domain:** Crypto / DeFi (no AI agents)

## 1. Fresh Market Signals (Late 2026)

| Signal | Source & Date | Current Usage / Numbers | Adoption Gap | Decider KPI |
|---|---|---|---|---|
| **Uniswap v4 hook explosion vs. volume gap** | FieldElevate / Dune / CoinLaw (late 2026) | >90,000 hooks deployed (up from 22.6k early 2026); $1.3B+ v4 TVL | 80–87% of baseline v4 volume still settles in plain, non-hooked pools | Hooked TVL & hooked volume share |
| **Curated vault oligopoly & 90% overlap** | DefiLlama / Castle Labs / arXiv (2026) | ~$9B+ TVL across ~100 risk curators; top 3 (Sentora, Steakhouse, Gauntlet) hold ~75% | Different curator vaults have >90% asset overlap in lending; almost $0 in active AMM liquidity | New uncorrelated yield markets for curators |
| **Prop AMMs beating passive LPs** | Category.xyz / arXiv / SolanaFloor (2026) | Prop AMMs (e.g. BisonFi) earn positive post-fill markout; passive LPs bleed LVR | Prop AMMs only trade proprietary firm capital; public/curated capital is locked out | Active LP TVL & tighter retail spreads on v4 |
| **Structured Senior/Junior first-loss tranching** | DeFiPrime / DefiLlama (2026) | Scaling across RWA & private credit (ERC-20 composable senior/junior tranches) | Almost zero adoption in DEX/AMM liquidity provision | Institutional / DAO treasury LP inflows |
| **Uniswap Foundation / UHI 2026 mandate** | Uniswap Foundation / Atrium Academy (2026) | Focus on Unichain, asset-class-specific liquidity, security, and metrics-driven maturity | Most hackathon hooks are thin wrappers or toy demos, not venture-grade TVL engines | Mainnet-ready hooks driving real TVL |

## 2. Crowd Map (Uniswap v4 & Curated DeFi)
- **Winning shapes:** Dynamic fee / MEV-mitigation hooks (Angstrom, BulkTrade, Sato); curated ERC-4626 vaults (Morpho, Euler V2); aggregator hooks unifying liquidity.
- **Crowded:** Plain automated LP range managers (Kamino, Arrakis, Gamma, Steer — all down 44%–83% YoY); generic lending vaults competing on the same ETH/USDC/LST loops.
- **Dead:** Passive "set and forget" LP vaults with no LVR protection; copy-LP where followers absorb 100% of manager mistakes; thin hooks that just emit events or gate access without changing execution/risk.

## 3. Evidenced Problems / Secrets
1. **The Curator Diversification Lie:** Everyone believes Morpho/Euler curators give depositors diversified yield. In fact, separate curators show >90% portfolio overlap in the same lending collateral — so curators desperately need a *non-lending* yield source with built-in downside protection.
2. **The Prop-AMM Lockout:** Everyone believes onchain market making is unprofitable for public capital. In fact, Prop AMMs earn positive post-fill markout — they just don't take outside deposits because there's no trust-minimized way to separate dealer skill from depositor principal.
3. **The Hook Volume Paradox:** Everyone believes 90,000 v4 hooks means hooked liquidity won. In fact, 80–87% of volume still sits in plain pools because most hooks don't improve execution, protect LPs mid-swap, or unlock institutional capital.
4. **The Tranching Gap:** Everyone believes first-loss tranching is only for RWA/private credit. In fact, active LPing has the exact same risk profile (high upside, tail-risk drawdowns) and zero composable Senior/Junior tranche market.

## 4. Candidate Market Directions (Round 1)
1. **Uncorrelated Yield for $9B+ Risk Curators (Morpho/Euler Ecosystem)**
2. **Public Access to Prop-AMM Economics (Retail & DAO Capital into Active Market Making)**
3. **Composable Senior/Junior LP Tranching (Institutional & Treasury Safe-Yield Market)**
4. **Asset-Class-Specific Protected Liquidity (Stablecoins, RWAs, or Long-Tail Pairs on Unichain)**

## 5. Readiness State (Round 1)
- [x] Target, mode, domain and constraints known (Kancy, UHI11/DeFi, no AI agents)
- [x] Decider and boss KPI identified (Uniswap/UHI judges → hooked TVL/volume; Curators → safe uncorrelated yield)
- [ ] User picked 1–2 market directions
- [x] At least 3 evidenced problems/secrets
- [ ] Saturation checked deeply on the chosen direction
- [ ] Target-user daily behavior mapped for the chosen direction
- [x] Crowd map written
- [x] Money lost today known ($9B+ curated overlap, passive LP LVR losses)
- [x] Crypto necessity answered (onchain atomic hook enforcement + permissionless pool accounting)

---

## 6. Phase A Round 2 — Saturation & Behavior Deep-Dive (Directions #1 + #4)

### Saturation Check (What Exists vs. The Gap)
- **EulerSwap (`Hook is the AMM`):** Routes v4 swaps through ERC-4626 lending vaults (`beforeSwapReturnDelta`), earning lending + swap yield. *Gap:* No active manager market, no first-loss slashing.
- **Spark DualPool Hook (`$150M+` migrated):** Sweeps idle stablecoin liquidity into ERC-4626 yield vaults between swaps and pulls it back just-in-time. *Gap:* Passive stablecoin liquidity only; no active quoting or manager accountability.
- **Uniswap Permissioned Pools (ERC-3643, Securitize/Superstate):** Unlocks tokenized stocks (AAPL, TSLA, NVDA) & RWAs (BUIDL) on v4 via `beforeSwap` compliance checks. *Gap:* Compliance is solved, but **who actively quotes tight spreads on RWAs/tokenized stocks (especially during weekend/after-hours market-open gaps) without LPs eating the loss?**

### Target-User Daily Behavior (Curators: Steakhouse, Gauntlet, Re7)
- Live 100% inside **ERC-4626** vaults (integrated with Fireblocks, Taurus, institutional prime brokers).
- Daily workflow: monitor debt ceilings, LTVs, oracle feeds, and rebalance idle USDC/stablecoins across isolated markets.
- They will **never** touch a non-ERC-4626, unhedged ETH-beta LP pool — they need **ERC-4626 composability + isolated risk + principal protection + zero idle drag**.

### Readiness Checklist (100% Met)
- [x] Target, mode, domain and constraints known
- [x] Decider and boss KPI identified
- [x] User picked 1–2 directions (#1 Curated Vault Spillover + #4 Asset-Class-Specific Protected Liquidity)
- [x] 3+ evidenced problems/secrets
- [x] Saturation known (EulerSwap, Spark DualPool, Permissioned Pools)
- [x] Target-user daily behavior known (ERC-4626, Fireblocks/Morpho workflow)
- [x] Crowd map written
- [x] Money lost today known ($9B+ curator overlap; idle LP drag; RWA/tokenized-stock quoting gap)
- [x] Crypto necessity answered

---

## 7. Phase B — Refined Survivors (#1 + #4)

### Combined 10x Concept: **Kancy After-Hours Dual-Yield Hook**
*Morpho base yield between swaps + 24/7 tokenized-stock liquidity where Managers absorb Monday's opening-bell gap.*

#### 1. Wildest Version
Every tokenized stock on Uniswap v4 (`AAPL`, `TSLA`, `NVDA`) is backed by Morpho/Euler curator vaults (`$9B+` ERC-4626 capital). Between swaps, 100% of idle USDC sits in Morpho earning risk-free lending yield. When a trade hits `KancyHook`, liquidity flashes in just-in-time, earns active LP fees, and snaps back. On Friday at 4:00 PM EST when Wall Street closes, `KancyHook` flips into **After-Hours Mode** — dynamic spreads widen automatically, and active Managers put their first-loss stake on the line to quote 24/7. If `NVDA` gaps 8% on Monday morning, the Manager's stake eats the gap before a single cent of Curator capital is touched. Kancy becomes the default 24/7 market-making engine for onchain Wall Street.

#### 2. Three Pitch Variants (≤12 words)
- **Curator angle:** *"Earn Morpho yield plus 24/7 stock-swap fees, with zero weekend gap risk."*
- **Flashy / Wall Street angle:** *"Wall Street closes Friday; Kancy managers stake their own cash to keep it open."*
- **Hook-native angle:** *"The Uniswap v4 hook that sweeps idle USDC to Morpho and insures weekend stock gaps."*

#### 3. Sharpened Boss Sentence
> *"Spark DualPool proved ERC-4626 yield sweeps bring $150M+ to v4, and Uniswap Permissioned Pools unlocked tokenized stocks — Kancy combines both and solves the #1 blocker (weekend gap risk) with a first-loss hook."*

#### 4. Three Beliefs That Must Be True
1. Tokenized equities / RWAs on Uniswap v4 (Securitize, Superstate, xStocks) keep growing 24/7 weekend demand.
2. Institutional curators (Steakhouse, Gauntlet, Re7) will allocate to v4 LPing if they keep ERC-4626 base yield *and* have hard first-loss protection.
3. Skilled market makers will stake first-loss capital for 20% performance fees + elevated weekend spreads.

#### 5. The 10-Second Live Demo Moment
1. **Weekday (Idle):** Show Depositor USDC earning `5.2%` in Morpho ERC-4626 → swap hits `KancyHook` → liquidity flashes in, earns fee, snaps back (`11.8%` live APY).
2. **Weekend (Flashy climax):** Click **"Simulate Friday 4:01 PM (NYSE Closed)"** → UI flips to dark **After-Hours Mode** (`Gap Shield Active`). Trigger a **+6% Monday Opening Gap** on `mNVDA/mUSDC` → Manager's first-loss stake absorbs `100%` of the gap → **Depositor loss: `$0.00`**.

#### 6. Pre-Mortem & Fix
- **Pre-mortem:** *"It failed because nobody had a reliable weekend equity oracle, so Monday's gap couldn't be settled cleanly."*
- **Fix:** Use Pyth's 24/5 + overnight/pre-market equity feeds (or settle weekend epochs right after Monday 9:30 AM EST market open when the primary Chainlink/Pyth equity feed resumes).
