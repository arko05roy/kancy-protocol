# Kancy Protocol: demo video script (~3 min)

Spoken at about 150 words a minute. The **[SCREEN]** lines say what to show. Everything is live on **Unichain Sepolia** at [kancy-protocol.vercel.app](https://kancy-protocol.vercel.app).

---

### 1. Hook (0:00–0:15)
**[SCREEN]** Black screen, then the Kancy banner.

> "Wall Street closes on Friday, and passive Uniswap LPs bleed to arbitrageurs all week. We built a Uniswap v4 hook where experts manage your liquidity 24/7 — your idle USDC earns Morpho yield between swaps, and if a manager messes up or Monday's open gaps, *they* lose first, not you."

### 2. The problem (0:15–0:42)
**[SCREEN]** Big numbers, one per beat: **$20.4M**, **1 in 6**, then **−77% / −78% / −83%**.

> "Passive Uniswap LPs finished **$20 million behind just holding**. Only **1 in 6** concentrated LPs even break even.
> Active management fixes this — Prop AMMs earn positive markout every block — but they only trade their own money. And the automated LP managers that tried to open it up? Down **70 to 80 percent**, because when a strategy blows up, *depositors* eat the loss."

### 3. Why now (0:42–1:05)
**[SCREEN]** "$9B+ curated vaults (>90% overlap)" next to "Uniswap v4 DualPool + Tokenized Stocks".

> "Meanwhile, **$9 billion** sits in Morpho and Euler curated vaults — Steakhouse, Gauntlet, Re7 — with over **90% asset overlap** in the same lending loops. None of it touches DEX liquidity, because curators demand two things: **zero idle drag** and **hard downside protection**.
> And on Uniswap v4, tokenized stocks are live — but nobody wants to LP over the weekend because of Monday-morning gap risk.
> Kancy solves both in one hook."

### 4. The solution (1:05–1:30)
**[SCREEN]** `/dashboard` overview — highlight the 3 roles + Hook panels.

> "Kancy is an **After-Hours Dual-Yield Hook** on Uniswap v4.
> **Managers** post a USDC first-loss stake and actively quote ranges.
> **Curators** — like Steakhouse, Gauntlet, and Re7 — allocate depositor USDC across managers.
> Between swaps, 100% of idle USDC sweeps automatically into an **ERC-4626 Morpho yield vault** earning 5.2% base APY.
> And when Wall Street closes, `KancyHook` automatically flips to **After-Hours Mode** — surging the dynamic swap fee from 0.30% to 1.00% while managers' first-loss stakes insure the weekend gap."

### 5. Live demo on Unichain Sepolia (1:30–2:40)
**[SCREEN]** Screen recording of the live app on Unichain Sepolia (chain 1301).

- **/dashboard — Multi-Market & Dual-Yield (20 s):**
  > "This is live on Unichain Sepolia — no mocks. Three dynamic-fee Uniswap v4 markets bound to `KancyHook`: `mWETH/mUSDC`, `mNVDA/mUSDC` for 24/7 tokenized equities, and `msUSDe/mUSDC` for pure-spread stable yield. Right here, **$136,000** in vault USDC is actively compounding in `MorphoYieldVault` at 5.20% APY, ticking up live every block."
- **/dashboard — After-Hours Gap Shield Toggle (15 s), flashy moment:**
  Click **Simulate Weekend Mode →** (confirm tx).
  > "Watch `KancyHook` in action. Normally it tracks NYSE UTC hours automatically, or we can trigger Weekend Mode onchain right now. Boom — dynamic hook fee jumps from **0.30% to 1.00%** inside `beforeSwap`, taxing after-hours flow while managers' stakes absorb Monday's gap."
- **/vaults → Steakhouse Dual-Yield USDC (15 s):**
  Deposit `1,000 mUSDC`.
  > "As a depositor, I deposit 1,000 mUSDC into Steakhouse Dual-Yield. In the exact same transaction, the vault mints my shares and sweeps that 1,000 USDC straight into Morpho — zero idle drag."
- **/managers (10 s):**
  > "Here's the live Scoreboard: three staked managers with **$24,500** in first-loss collateral — all tracked directly from onchain events."
- **Bad manager's epoch result (10 s), the money shot:**
  > "When an epoch settles at the Chainlink oracle price, any loss hits the manager's stake first. **Stake absorbed 100%. Depositor loss: zero.**"

### 6. Close (2:40–3:00)
**[SCREEN]** Banner, then the URL and GitHub link.

> "Morpho proved curators can raise billions. Spark DualPool proved ERC-4626 sweeps bring massive TVL to v4. Kancy combines both with first-loss active LPing and 24/7 weekend gap protection.
> Anyone can manage other people's Uniswap liquidity — **because they lose first.**
> It's live on Unichain Sepolia. Go try it."

**[SCREEN]** `kancy-protocol.vercel.app` · `github.com/arko05roy/kancy-protocol`

---

## Before you record
- Connect the deployer wallet (`0xb8E0…140A`) on `/dashboard` so the **Simulate Weekend Mode →** button is visible for the live `beforeSwap` dynamic-fee flip.
- On `/vaults`, depositing even `100 mUSDC` into `Steakhouse Dual-Yield USDC` visibly increments the live **Morpho Dual-Yield TVL** counter on `/dashboard` in the same tx.
- Keep the camera tight on the two live hook panels at the top of `/dashboard` (After-Hours Gap Shield + Morpho Dual-Yield) before scrolling to the 3 live v4 markets.
