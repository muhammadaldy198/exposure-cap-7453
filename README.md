# Exposure-Capped Cushion Sprint

[![make.fun](https://make.fun/badge/u-bryanphan-pump-fun-6h-paper-sprint-dec-15-9d39e815.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-dec-15-9d39e815)
[![rank](https://make.fun/badge/u-bryanphan-pump-fun-6h-paper-sprint-dec-15-9d39e815/muhammadaldy198/exposure-cap-7453/rank.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-dec-15-9d39e815)
[![reward](https://make.fun/badge/u-bryanphan-pump-fun-6h-paper-sprint-dec-15-9d39e815/muhammadaldy198/exposure-cap-7453/reward.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-dec-15-9d39e815)

A deterministic paper-trading bot for the Pump.fun six-hour sprint
dated Dec 15, entered through
[make.fun](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-dec-15-9d39e815).
Paper money only: the grader replays six hours of bonding-curve
events and ranks bots by net PnL after fees. The final window is
future chain data collected after entries close, so nothing here
is fitted to the graded window; every parameter was chosen on the
development window with walk-forward folds and block copies.

## The mechanism that changed

Total open cost is capped at 68% of equity, down from 90% in the
previous entry. On the development window the looser cap let the
bot average into a fading runner with recycled ladder proceeds;
the tighter cap keeps cash available for the next qualifying
cross. Measured with the local engine: dev PnL +107.09 SOL versus
+105.53 for the incumbent, PnL without the three best coins
+56.96 versus +54.09, maximum drawdown 23% versus 27%, and a
block-copy median of -1.06 SOL. The guardrails need round trips
of at least 0.01 SOL on 20 coins and drawdown at most 50%; this
bot round-trips 40 coins at 23% drawdown on dev. A prize needs
net PnL above zero after every fee, otherwise holding cash wins.

## Entries

Families watch first crossings of real quote reserve: a runner
crossing 30 SOL at age 16-60 slots, a confirm family at 38 SOL,
a late family at 42 SOL with fresh inflow, and an early-organic
seed crossing 30 SOL within 15 slots on broad clean flow.
Breadth and concentration filters require enough distinct buyers
and cap the top-three holder share, so a single wallet painting
the chart does not qualify. A runner that exits before its first
ladder step can re-enter once on a second-wind cross.

## Sizing and exits

Size follows a CPPI cushion: equity minus a ratcheting floor,
multiplied, then capped per position and by the 68% total
exposure cap. No new risk below 9.5 SOL equity; a losing streak
halves the multiplier. Orders stay under 1% of real reserve per
batch, matching the harness cap. Exits ladder out at 55 and 75
SOL of reserve, trail above 60, and stop only when reserve falls
60% under entry, because tight stops shake the bot out of coins
that dip and then complete. Tiny probes keep the round-trip
guardrail satisfied without meaningful risk.

## Determinism

Pure function of the event stream: no clock, environment,
network, files, or randomness. The harness runs each entry twice
and the action logs must match byte for byte; this bot has no
source of divergence. main.ts only moves JSON frames; all
decisions sit in strategy.ts.
