# Kancy: judge-mode score (2026-11-29)

Mode: hackathon (sponsored), UHI11 "Active Management & Curation". Domain: crypto.
Guidelines page (learn.atrium.academy) is login-gated and could not be read; rfh.atrium.academy is a JS-rendered Notion page, also unreadable.

Score: 71/90 (hackathon weights). Verdict: a strong finalist candidate, but not a lock.

Main risks:
1. The hook is thin: it is a guard plus counters, and the logic lives in the vault and settler.
2. Losses are measured in USDC, so the stake absorbs ETH's price moves, not only the manager's mistakes.
3. The demo depends on a mock oracle to show a loss within a 1-hour epoch.
4. Sponsor prize undecided; no URC-4 work.
5. Overlap check: BELTA's IL-underwriter RFC (a first-loss vault, but underwriters are paid premiums; no manager market).

Sources: blog.uniswap.org/dualpool-hook-is-now-live (2026-07-22); theblock.co aggregator hooks (2026-10-22); gov.uniswap.org/t/rfc-il-hedge-hook.../26059.
