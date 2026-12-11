# Pump.fun Paper Sprint — Selective Momentum

[![make.fun](https://img.shields.io/badge/make.fun-bounty-blue)](https://make.fun/bounty/u-azazex-pump-fun-paper-sprint-free-entry-six-5e97103c)

Entry for the [Pump.fun Paper Sprint: Free Entry, Six Hours, Top 10 Paid](https://make.fun/bounty/u-azazex-pump-fun-paper-sprint-free-entry-six-5e97103c) bounty on make.fun. Paper trading only — no real funds move.

## Strategy

Selective momentum on the replayed pump.fun bonding curves:

- Buy only curves already holding at least 10 SOL of real reserve, with at
  least 50 trades, and cumulative buy flow at least 4x sell flow.
- Stake 0.2 SOL per position, capped by the harness per-mint maximum.
- Exit at +25% take-profit, -10% stop-loss (mark vs cost), or after a
  maximum hold of 3000 slots.
- One trade per mint, ever — no re-entry churn.

## Run

`main.ts` runs on Node 22.18+ against the kit harness via
`vendor/makefun-bot.ts`. Grade locally with the competition kit's
`grade-local` command.

MIT licensed.
