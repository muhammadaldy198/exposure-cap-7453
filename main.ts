// Wire handling for the Dec 15 six-hour paper sprint.
//
// Frames arrive as one JSON object per line. The opening hello
// frame describes the universe, the paper capital and the caps the
// harness enforces. After that, each batch frame bundles the curve
// events of one slot and waits for a single reply carrying the
// same seq value plus whatever orders the bot wants filled. A done
// frame ends the run.
//
// Nothing in this file decides a trade. It buffers bytes until a
// full line is present, parses the line, routes hello and batch
// payloads into the strategy object, and serialises the reply.
// Splitting transport from decisions keeps the strategy a pure
// function of the event stream, so the harness can replay the
// entry twice and compare the two action logs byte for byte.

import { Strategy } from "./strategy.ts";

// Built from the hello frame, since the constructor reads capital
// and caps out of it. A batch that somehow lands before hello is
// answered with an empty orders array instead of an exception:
// holding cash for one slot is legal, crashing is not.
let bot: Strategy | null = null;

// Chunks from stdin can split a frame at any byte boundary, so
// decoded text accumulates here and only newline-terminated lines
// are dispatched. Whatever remains after the last newline is the
// beginning of the next frame.
let carry = "";

function send(frame: unknown): void {
  process.stdout.write(JSON.stringify(frame) + "\n");
}

function reply(seq: number, orders: unknown[]): void {
  send({ type: "reply", seq, orders });
}

function dispatch(frame: any): void {
  if (frame === null || typeof frame !== "object") return;
  switch (frame.type) {
    case "hello":
      try {
        bot = new Strategy(frame);
      } catch {
        bot = null;
      }
      break;
    case "batch": {
      const seq = typeof frame.seq === "number" ? frame.seq : 0;
      let orders: unknown[] = [];
      if (bot !== null) {
        try {
          orders = bot.onBatch(frame);
        } catch {
          // One bad slot must not end the run. An empty reply
          // keeps the bot in the replay for every later batch.
          orders = [];
        }
      }
      reply(seq, Array.isArray(orders) ? orders : []);
      break;
    }
    case "done":
      process.exit(0);
      break;
    default:
      // Unknown frame kinds get no reply, so a protocol addition
      // can never shift the reply stream out of alignment.
      break;
  }
}

function feed(text: string): void {
  carry += text;
  let cut = carry.indexOf("\n");
  while (cut >= 0) {
    const line = carry.slice(0, cut).trim();
    carry = carry.slice(cut + 1);
    if (line.length > 0) {
      try {
        dispatch(JSON.parse(line));
      } catch {
        // Skip a malformed line; the following frame still counts.
      }
    }
    cut = carry.indexOf("\n");
  }
}

// Decode as UTF-8 so a chunk boundary inside a multi-byte
// character cannot corrupt the frame being assembled.
process.stdin.setEncoding("utf8");
process.stdin.on("data", feed);
process.stdin.on("end", () => {
  const line = carry.trim();
  if (line.length > 0) {
    try {
      dispatch(JSON.parse(line));
    } catch {
      // A truncated final frame holds nothing recoverable.
    }
  }
});
