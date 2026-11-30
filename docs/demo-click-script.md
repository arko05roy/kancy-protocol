# Kancy Protocol — Click-by-Click Demo Recording Script (~3 min)

A hands-on recording guide paired with [demo-script.md](file:///Users/arkoroy/Desktop/kancy-protocol/docs/demo-script.md). Every beat tells you **exactly what to click, type, hover, and wait for** while you speak.

**Live App:** `https://kancy-protocol.vercel.app` (Unichain Sepolia · Chain ID `1301`)

---

## Pre-Recording Checklist (Do this BEFORE hitting Record)

1. Open `https://kancy-protocol.vercel.app/dashboard` in a clean browser window (16:9, 100% zoom, hide bookmarks bar).
2. Click **`Connect wallet`** (top-right corner) and connect the **deployer wallet (`0xb8E0…140A`)** on **Unichain Sepolia**.
   - *Why:* Only the hook owner wallet sees the **`Simulate Weekend Mode →`** button on `/dashboard`.
3. Check the top-left panel on `/dashboard`:
   - Make sure it says **`Regular Market Hours · LIVE`** (0.30% fee).
   - If it currently says `After-Hours Gap Shield · ACTIVE`, click **`Switch to Regular Hours →`** and confirm the wallet tx so you start in Regular Hours.
4. Make sure your wallet has at least `1,000 mUSDC` and a little Unichain Sepolia ETH for gas.
   - *If you need mUSDC:* Click **`Faucet`** in the left sidebar → claim mUSDC → return to **`Dashboard`**.
5. Have your intro slides/cards ready (or start on the landing page `/` and click into `/dashboard` at 1:05).

---

## Scene-by-Scene Click Guide

### 1. Hook (0:00–0:15)
- **Screen:** Intro slide / Kancy banner (no clicks yet).
- **Say:**
  > "Wall Street closes on Friday, and passive Uniswap LPs bleed to arbitrageurs all week. We built a Uniswap v4 hook where experts manage your liquidity 24/7 — your idle USDC earns Morpho yield between swaps, and if a manager messes up or Monday's open gaps, *they* lose first, not you."

---

### 2. The Problem (0:15–0:42)
- **Screen:** Problem slide(s) showing **$20.4M**, **1 in 6**, and **−77% / −78% / −83%**.
- **Say:**
  > "Passive Uniswap LPs finished **$20 million behind just holding**. Only **1 in 6** concentrated LPs even break even. Active management fixes this — Prop AMMs earn positive markout every block — but they only trade their own money. And the automated LP managers that tried to open it up? Down **70 to 80 percent**, because when a strategy blows up, *depositors* eat the loss."

---

### 3. Why Now (0:42–1:05)
- **Screen:** Market slide showing **$9B+ curated vaults (>90% overlap)** next to **Uniswap v4 DualPool + Tokenized Stocks**.
- **Say:**
  > "Meanwhile, **$9 billion** sits in Morpho and Euler curated vaults — Steakhouse, Gauntlet, Re7 — with over **90% asset overlap** in the same lending loops. None of it touches DEX liquidity, because curators demand two things: **zero idle drag** and **hard downside protection**. And on Uniswap v4, tokenized stocks are live — but nobody wants to LP over the weekend because of Monday-morning gap risk. Kancy solves both in one hook."

---

### 4. The Solution — Dashboard Overview (1:05–1:30)
- **Action:**
  1. Switch to your browser tab on **`/dashboard`** (already connected as `0xb8E0…140A`).
  2. **Hover your cursor slowly** over the two top panels:
     - Left panel: **`Regular Market Hours · LIVE`**
     - Right panel: **`Idle-to-Morpho Dual-Yield (ERC-4626)`**
  3. **Glance/hover** over the 6-stat strip right below (`First-loss stake posted`, `Held in vaults`, `Morpho Dual-Yield TVL`, `Active v4 markets`, `Managers`, `ETH oracle price`).
- **Say:**
  > "Kancy is an **After-Hours Dual-Yield Hook** on Uniswap v4. **Managers** post a USDC first-loss stake and actively quote ranges. **Curators** — like Steakhouse, Gauntlet, and Re7 — allocate depositor USDC across managers. Between swaps, 100% of idle USDC sweeps automatically into an **ERC-4626 Morpho yield vault** earning 5.2% base APY. And when Wall Street closes, `KancyHook` automatically flips to **After-Hours Mode** — surging the dynamic swap fee from 0.30% to 1.00% while managers' first-loss stakes insure the weekend gap."

---

### 5. Live Demo: Multi-Market & Dual-Yield (1:30–1:50)
- **Action:**
  1. Stay on **`/dashboard`**.
  2. **Scroll down slightly** to the **`Live Uniswap v4 Markets`** panel.
  3. **Hover left-to-right** across the 3 market cards:
     - **`mWETH/mUSDC`**
     - **`mNVDA/mUSDC`**
     - **`msUSDe/mUSDC`**
  4. **Scroll back up** to the top-right panel **`Idle-to-Morpho Dual-Yield (ERC-4626)`** and point your cursor at the live **`$136,000`** / **`5.20% Base APY`** numbers.
- **Say:**
  > "This is live on Unichain Sepolia — no mocks. Three dynamic-fee Uniswap v4 markets bound to `KancyHook`: `mWETH/mUSDC`, `mNVDA/mUSDC` for 24/7 tokenized equities, and `msUSDe/mUSDC` for pure-spread stable yield. Right here, **$136,000** in vault USDC is actively compounding in `MorphoYieldVault` at 5.20% APY, ticking up live every block."

---

### 6. Live Demo: After-Hours Gap Shield Toggle — *The Flashy Moment* (1:50–2:05)
- **Action:**
  1. Look at the top-left panel: **`Regular Market Hours · LIVE`**.
  2. **Click** the button **`Simulate Weekend Mode →`** (top-right of that panel).
  3. **Wallet popup:** Click **`Confirm`** in MetaMask/Rabby.
  4. **Wait ~2–3 seconds** on screen until:
     - Button text changes from `Switching...` → **`Switch to Regular Hours →`**
     - Panel title flips to **`After-Hours Gap Shield · ACTIVE`**
     - Panel description updates to **`1.00% dynamic surge spread onchain`**.
- **Say:**
  > "Watch `KancyHook` in action. Normally it tracks NYSE UTC hours automatically, or we can trigger Weekend Mode onchain right now. *(click & confirm)* Boom — dynamic hook fee jumps from **0.30% to 1.00%** inside `beforeSwap`, taxing after-hours flow while managers' stakes absorb Monday's gap."

---

### 7. Live Demo: Deposit into Curated Vault (2:05–2:20)
- **Action:**
  1. In the **left sidebar** under *Markets*, click **`Vaults`** (goes to `/vaults`).
  2. Click on **`Steakhouse Dual-Yield USDC`** (opens `/vaults/<address>`).
  3. On the right-hand **`Your position`** panel:
     - Make sure the **`Deposit`** tab is selected (it is by default).
     - Click the **`Amount to deposit`** input field and type **`1000`** *(or `100` if you want to conserve testnet mUSDC)*.
     - Click the **`Deposit`** button.
  4. **Wallet popup(s):**
     - If prompted for ERC-20 approval first, click **`Confirm`** (Approve), then **`Confirm`** (Deposit).
     - Wait for the success toast / updated share balance under **`Your position`**.
- **Say:**
  > "As a depositor, I deposit 1,000 mUSDC into Steakhouse Dual-Yield. In the exact same transaction, the vault mints my shares and sweeps that 1,000 USDC straight into Morpho — zero idle drag."

---

### 8. Live Demo: Manager Scoreboard (2:20–2:30)
- **Action:**
  1. In the **left sidebar** under *Markets*, click **`Scoreboard`** (goes to `/managers`).
  2. **Pause 2 seconds** so viewers can see the full table (`Return`, `Stake`, `Backed`, `Losses absorbed`, `Passed to backers`).
  3. **Hover** over the **`Stake`** and **`Losses absorbed`** columns.
- **Say:**
  > "Here's the live Scoreboard: three staked managers with **$24,500** in first-loss collateral — all tracked directly from onchain events."

---

### 9. Live Demo: First-Loss Absorption — *The Money Shot* (2:30–2:40)
- **Action:**
  1. On **`/managers`**, click the row of the manager that has a non-zero **`Losses absorbed`** value (and **`0`** under **`Passed to backers`**) — or click **`Dashboard`** in the sidebar and scroll to **`Latest settlements`** to show the settled epoch card directly.
  2. **Hover** over the **`Losses absorbed`** vs **`Passed to backers ($0)`** numbers so the viewer's eye goes straight there.
- **Say:**
  > "When an epoch settles at the Chainlink oracle price, any loss hits the manager's stake first. **Stake absorbed 100%. Depositor loss: zero.**"

---

### 10. Close (2:40–3:00)
- **Action:** Switch to your closing slide / banner showing `kancy-protocol.vercel.app` and `github.com/arko05roy/kancy-protocol`.
- **Say:**
  > "Morpho proved curators can raise billions. Spark DualPool proved ERC-4626 sweeps bring massive TVL to v4. Kancy combines both with first-loss active LPing and 24/7 weekend gap protection. Anyone can manage other people's Uniswap liquidity — **because they lose first.** It's live on Unichain Sepolia. Go try it."

---

## Quick Troubleshooting During Recording
- **Don't see `Simulate Weekend Mode →`?** Check the top-right wallet button — you must be connected as the deployer wallet (`0xb8E0…140A`), not a secondary wallet.
- **Deposit prompts for 2 transactions (Approve + Deposit)?** That's normal the first time for a vault. To make the recording smoother, you can do a tiny `1 mUSDC` deposit *before* recording or pre-approve, though a quick Approve + Deposit on Unichain Sepolia only takes ~3 seconds.
- **Want to re-record Scene 6?** Just click **`Switch to Regular Hours →`** on `/dashboard` to reset the hook back to `0.30%`.
