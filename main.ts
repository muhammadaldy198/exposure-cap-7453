// Exposure-capped sprint entrypoint.
//
// Protocol: newline-delimited JSON on stdin/stdout. The grader sends a
// hello frame with the run configuration, then batch frames carrying
// market events, then a done frame. Each batch is answered with exactly
// one reply line echoing its seq and listing the chosen orders.
//
// Shell rules, kept deliberately boring:
//   - blank or malformed lines are skipped, never fatal;
//   - a batch before hello gets an empty order list;
//   - a strategy exception still produces a reply with no orders, so a
//     single bad window cannot stall the replay;
//   - done closes stdin and the process exits on its own.
//
// Every trading decision lives in strategy.ts. This file only moves
// frames between the grader and the bot instance.
import { createInterface } from 'node:readline';
import { Strategy as ExposureBot } from './strategy.ts';

type Frame = {
  type?: string;
  seq?: number;
  [key: string]: unknown;
};

let bot: ExposureBot | null = null;

function answer(seq: number | undefined, orders: unknown[]): void {
  process.stdout.write(JSON.stringify({ type: 'reply', seq, orders }) + '\n');
}

function handleBatch(frame: Frame): void {
  let chosen: unknown[] = [];
  if (bot !== null) {
    try {
      chosen = bot.onBatch(frame) ?? [];
    } catch {
      chosen = [];
    }
  }
  answer(frame.seq, chosen);
}

const input = createInterface({ input: process.stdin, crlfDelay: Infinity });

input.on('line', (rawLine: string) => {
  const line = rawLine.trim();
  if (line.length === 0) return;
  let frame: Frame;
  try {
    frame = JSON.parse(line) as Frame;
  } catch {
    return;
  }
  if (frame.type === 'hello') {
    try {
      bot = new ExposureBot(frame);
    } catch {
      bot = null;
    }
  } else if (frame.type === 'batch') {
    handleBatch(frame);
  } else if (frame.type === 'done') {
    input.close();
  }
  // Unknown frame kinds are ignored, never answered, so a future
  // protocol extension cannot desync the reply stream.
});
