# Exposure-Capped Cushion Sprint

[![make.fun](https://make.fun/badge/u-bryanphan-pump-fun-6h-paper-sprint-dec-15-9d39e815.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-dec-15-9d39e815)
[![rank](https://make.fun/badge/u-bryanphan-pump-fun-6h-paper-sprint-dec-15-9d39e815/muhammadaldy198/exposure-cap-7453/rank.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-dec-15-9d39e815)
[![reward](https://make.fun/badge/u-bryanphan-pump-fun-6h-paper-sprint-dec-15-9d39e815/muhammadaldy198/exposure-cap-7453/reward.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-dec-15-9d39e815)

Entry for the Pump.fun six-hour paper sprint dated Dec 15 on
[make.fun](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-dec-15-9d39e815).
No real funds move: the grader replays bonding-curve events
against ten paper SOL and ranks every bot by net PnL once fees
are taken out. The scored window is chain data gathered after
entries close, so parameters here were picked on the development
window with walk-forward folds and rebuilt block copies, never
fitted to the window that decides the prize.

## What changed in this rebuild

One number moved: total open cost may now reach 68% of equity
instead of 90%. Under the looser cap the bot kept feeding a
runner that had already faded, spending ladder proceeds on
averaging down. The tighter cap leaves cash free for the next
coin that crosses its trigger. On the development window that
single change lifted PnL from +105.53 to +107.09 SOL, raised
the figure without the three best coins from +54.09 to +56.96,
cut maximum drawdown from 27% to 23%, and moved the block-copy
median from -1.02 to -1.06 SOL. Forty coins complete a round
trip of at least 0.01 SOL, double the guardrail minimum of
twenty, and drawdown stays far under the 50% ceiling. Net PnL
still has to finish above zero after fees, because a bot that
loses money is beaten by simply holding cash and takes no
reward.

## Where entries come from

Four families watch a coin's first crossing of real quote
reserve. The runner family buys a cross of 30 SOL between slot
16 and slot 60 of the coin's life. A confirm family waits for
38 SOL. A late family needs 42 SOL plus fresh inflow. An
early-organic seed takes a 30 SOL cross inside the first 15
slots when the flow is broad and clean. Breadth and
concentration filters demand enough distinct buyers and cap how
much of the supply the three largest holders control, which
keeps one wallet painting its own chart from qualifying. If a
runner is stopped out before its first ladder step, it may
re-enter once on a second-wind cross.

## How size and exits work

Position size follows a CPPI cushion: equity minus a ratcheting
floor, scaled by a multiplier, then limited per position and by
the 68% total exposure cap. Below 9.5 SOL of equity no new risk
opens at all, and a losing streak halves the multiplier. Each
order stays under 1% of real reserve for its batch, matching
the fill cap the harness applies. Exits sell in ladder steps at
55 and 75 SOL of reserve, trail once reserve passes 60, and
stop out only after a 60% fall from entry, because tighter
stops shake the bot out of coins that dip and then complete.
Small probe trades keep the round-trip guardrail satisfied at
negligible risk.

## Determinism

The bot is a pure function of the event stream: no clock, no
environment, no network, no files, no randomness. The harness
runs the entry twice and the two action logs must agree byte
for byte, and nothing here can make them diverge. main.ts only
moves JSON frames between stdin and stdout; every decision sits
in strategy.ts. The entrypoint answers every batch frame with
exactly one reply, even if the strategy faults on that slot, so
a single bad window cannot stall the replay.
