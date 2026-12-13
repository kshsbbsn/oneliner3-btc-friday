// oneliner3-btc-friday — entry for the make.fun bounty
// "Bitcoin Next Friday: One Number, One Reason".
//
// The program writes exactly one line to /output/entry.txt: a single exact
// Bitcoin USD price for next Friday (18 December 2026) plus the one concrete
// market reason behind that number. The sealed gate accepts UTF-8 text of
// 1 to 160 characters, so the line is measured before it is written and the
// program refuses to emit anything the gate would reject.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// ---------------------------------------------------------------------------
// Market anchor, checked before the call was written
// ---------------------------------------------------------------------------

// CoinGecko's public price endpoint, read on Sunday 13 December 2026 at
// about 02:06 UTC, put Bitcoin at $47,850, up 0.66% over the previous
// 24 hours. Binance spot had printed an intraday high of $48,288 earlier
// that morning, so $48,288 is the level overhead that a Friday close has
// to clear for the move to mean anything.
const SPOT_WHEN_CHECKED_USD = 47850;
const INTRADAY_HIGH_USD = 48288;

// The flow fact the call stands on: United States spot Bitcoin ETFs took
// in roughly $571 million across the week ending 11 December, the first
// net-inflow week after six straight weeks of withdrawals. One week of
// renewed institutional buying does not start a bull market on its own,
// but it does put a persistent bid under a market that had been sold for
// six weeks, and bids like that tend to grind price through nearby highs
// rather than bounce off them.
const ETF_WEEKLY_INFLOW_USD_MILLIONS = 571;
const ETF_OUTFLOW_WEEKS_ENDED = 6;

// ---------------------------------------------------------------------------
// The call
// ---------------------------------------------------------------------------

// Friday 18 December 2026: $49,240. That is about 2.9% above the checked
// spot price and a clean step above the $48,288 intraday high — the kind
// of close a returning ETF bid produces when short positioning built up
// over six outflow weeks has to cover into thin pre-holiday liquidity.
// It is deliberately not a round number and not a moonshot: one exact,
// checkable figure that a trader could size against.
const FRIDAY_CALL_USD = 49240;
const FRIDAY_DATE_LABEL = "Dec 18";

/** Format a whole-dollar price the way a trading desk writes it. */
function formatUsd(price: number): string {
  return `$${price.toLocaleString("en-US")}`;
}

/**
 * Assemble the one line from the numbers above, so the figure in the text
 * can never drift away from the figure the reasoning was built on.
 */
function buildEntryLine(): string {
  const call = formatUsd(FRIDAY_CALL_USD);
  const inflow = `$${ETF_WEEKLY_INFLOW_USD_MILLIONS}M`;
  const high = formatUsd(INTRADAY_HIGH_USD);
  return (
    `${call} next Friday: spot ETFs took in ${inflow} last week, their ` +
    `first inflow after ${ETF_OUTFLOW_WEEKS_ENDED} outflow weeks, and that ` +
    `bid lifts BTC through the ${high} high into ${FRIDAY_DATE_LABEL}.`
  );
}

// ---------------------------------------------------------------------------
// Gate check and output
// ---------------------------------------------------------------------------

// The gate from the bounty rules: UTF-8 text, 1 to 160 characters, not
// only white space. Counted in Unicode code points, the way the gate
// counts characters.
const GATE_MIN_CHARS = 1;
const GATE_MAX_CHARS = 160;

function assertGate(text: string): void {
  const chars = [...text].length;
  if (chars < GATE_MIN_CHARS || chars > GATE_MAX_CHARS) {
    throw new Error(`entry line is ${chars} chars, gate allows 1..160`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry line is only white space");
  }
  if (text.includes("\n")) {
    throw new Error("entry must be a single line");
  }
}

function main(): void {
  // Sanity: the call must actually sit above both the checked spot price
  // and the intraday high the reasoning says it clears. If a future edit
  // breaks that, fail loudly instead of shipping a self-contradicting line.
  if (FRIDAY_CALL_USD <= SPOT_WHEN_CHECKED_USD) {
    throw new Error("call is not above the checked spot price");
  }
  if (FRIDAY_CALL_USD <= INTRADAY_HIGH_USD) {
    throw new Error("call does not clear the intraday high it cites");
  }

  const line = buildEntryLine();
  assertGate(line);

  const outPath = "/output/entry.txt";
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, line, "utf8");
  console.log(line);
  console.log(`(${[...line].length} chars, gate max ${GATE_MAX_CHARS})`);
}

main();
