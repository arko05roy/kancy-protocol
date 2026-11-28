# Kancy Protocol: demo video script (~3 min)

Spoken at about 150 words a minute. The **[SCREEN]** lines say what to show. The pages are the real ones on [kancy-protocol.vercel.app](https://kancy-protocol.vercel.app).

---

### 1. Hook (0:00–0:15)
**[SCREEN]** Black screen, then the Kancy banner.

> "If you put money into Uniswap today, you're probably losing it. Not to hackers — to math. We built a way for experts to manage that liquidity for you, where *they* lose first, not you."

### 2. The problem (0:15–0:45)
**[SCREEN]** Big numbers, one per beat: **$20.4M**, **1 in 6**, then **−77% / −78% / −83%**.

> "Uniswap pools never check the real price. When ETH moves, arbitrageurs trade against the stale pool and pocket the difference — straight out of LPs' pockets.
> Ethereum v3 LPs ended **$20 million behind just holding**. Only **1 in 6** concentrated LPs even break even.
> Active management fixes this — but the people good at it trade only their own money. And the products that let you hand it off? Down **70 to 80 percent** this year, because if your manager blows up, *you* eat it."

### 3. Why now (0:45–1:05)
**[SCREEN]** "$10B curated vaults" next to "$0 in DEX liquidity".

> "Meanwhile there's **$10 billion** sitting in curated lending vaults — Steakhouse, Gauntlet, Sentora. None of it touches Uniswap liquidity. Why? Curated money only trusts one thing: **protection**. After Stream Finance lost $285 million, everyone said the same fix — managers need skin in the game.
> So we made skin in the game the protocol."

### 4. The solution (1:05–1:30)
**[SCREEN]** Landing page, then the "how it works" diagram from the README.

> "Kancy is a Uniswap v4 hook plus vaults. Three roles:
> **Managers** post a first-loss stake and actively manage a range.
> **Curators** pick which managers to back.
> **Depositors** just deposit USDC.
> And three promises: your capital never leaves the pool — the hook blocks it. Managers lose first — every loss hits their stake before yours. And the scoreboard is written by contracts, not by managers."

### 5. Live demo (1:30–2:35)
**[SCREEN]** Screen recording of the app on Unichain Sepolia.

- **/faucet (5 s):** "Grab test USDC."
- **/vaults → a vault (15 s):** Deposit USDC. "Shares mint at the last settled price, so nobody can buy into a result that's already known."
- **/managers (15 s):** The Scoreboard. "Two live managers: one good bot, one deliberately bad. Return, fees, coverage. All from onchain events."
- **/manage (10 s):** "Anyone can become a manager: stake 1,000 USDC and run our open-source bot. You can rebalance your range, and that's *all* you can do."
- **Bad manager's epoch result (20 s), the money shot. Zoom in on the card:**
  > "Every hour the epoch settles. Positions are valued at the **Chainlink** price, so you can't fake profits by pushing the pool. This epoch, the bad manager lost money. Look: **stake absorbed 100%. Depositor loss: zero.**"
- **/portfolio (5 s):** "And here's what the depositor sees — the same thing."

### 6. Business model (2:35–2:50)
**[SCREEN]** A simple fee-flow graphic.

> "Managers earn a 20% performance fee on profits from backed capital. Curators take a cut of that. Everyone's paid for doing well, and only the manager pays for doing badly."

### 7. Close (2:50–3:05)
**[SCREEN]** Banner, then the URL and the GitHub link.

> "Prop AMMs proved active liquidity wins. Morpho proved curators can raise billions. Kancy connects them — on Uniswap, with protection built in.
> Anyone can manage other people's liquidity — **because they lose first.**
> It's live on Unichain Sepolia. Go try it."

**[SCREEN]** `kancy-protocol.vercel.app` · `github.com/arko05roy/kancy-protocol`

---

## Before you record
- The "stake absorbed 100%, your loss: 0" moment is the whole pitch. It needs a real settlement where the bad manager loses, so let the bots run a few epochs first.
- The Scoreboard and the epoch result card need the indexer hosted and `NEXT_PUBLIC_INDEXER_URL` set in Vercel.
- If the price feed is too quiet for a loss to happen within an hour, record the result card from a past epoch.
