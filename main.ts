// Pump.fun Paper Sprint (six hours, free entry) — run 1051A Dec11.
// Selective momentum, paper only: buy only curves already holding real
// reserve with many trades and buy flow dominating sell flow; exit on
// take-profit, stop-loss, or max hold. One trade per mint, ever.
// Dev iteration (grade-local): v1 +0.1165 SOL / 3 coins / dd 3.2% (best);
// looser filters -0.2497, TP1.15+hold6000 +0.0931, stake0.3 +0.0831.
import { runBot } from './vendor/makefun-bot.ts';

const STAKE = 200_000_000n; // 0.2 SOL, capped by maxBuyLamports
const MIN_RESERVE = 10_000_000_000n; // 10 SOL real reserve
const MIN_TRADES = 50;
const BUY_DOMINANCE = 4n;
const TAKE_PROFIT = 1.25;
const STOP_LOSS = 0.9;
const MAX_HOLD_SLOTS = 3000;

const flow = new Map();
const traded = new Set();
const heldSince = new Map();

await runBot({
  onBatch(state, batch) {
    const orders = [];
    for (const e of batch.events) {
      if (e.event !== 'TradeEvent') continue;
      let f = flow.get(e.mint);
      if (!f) { f = { bought: 0n, sold: 0n }; flow.set(e.mint, f); }
      if (e.is_buy) f.bought += BigInt(e.sol_amount);
      else f.sold += BigInt(e.sol_amount);
    }
    for (const [mint, pos] of state.positions) {
      if (!heldSince.has(mint)) heldSince.set(mint, batch.slot);
      const curve = state.curves.get(mint);
      if (!curve || curve.complete || curve.virtual_token_reserves === 0n) continue;
      const mark = Number(pos.token_amount * curve.virtual_quote_reserves / curve.virtual_token_reserves);
      const ratio = mark / Number(pos.cost_lamports);
      if (ratio >= TAKE_PROFIT || ratio <= STOP_LOSS || batch.slot - heldSince.get(mint) > MAX_HOLD_SLOTS) {
        orders.push({ side: 'sell', mint, token_amount: pos.token_amount, max_slippage_bps: 1000 });
        heldSince.delete(mint);
      }
    }
    let slots = state.hello.caps.max_open_positions - state.committedPositionCount();
    let cash = state.freeCashLamports();
    for (const e of batch.events) {
      if (slots <= 0 || orders.length >= state.hello.caps.max_orders_per_batch) break;
      if (e.event !== 'TradeEvent' || !e.is_buy) continue;
      const mint = e.mint;
      if (traded.has(mint) || state.positions.has(mint)) continue;
      const curve = state.curves.get(mint);
      const f = flow.get(mint);
      if (!curve || curve.complete || !f) continue;
      if (curve.real_quote_reserves < MIN_RESERVE) continue;
      if (curve.trades < MIN_TRADES) continue;
      if (f.bought < f.sold * BUY_DOMINANCE) continue;
      const cap = state.maxBuyLamports(mint);
      const amount = cap < STAKE ? cap : STAKE;
      if (amount < 11_000_000n) continue;
      if (cash < amount + state.txFeeLamports()) continue;
      orders.push({ side: 'buy', mint, quote_lamports: amount, max_slippage_bps: 500 });
      traded.add(mint);
      slots--;
      cash -= amount + state.txFeeLamports();
    }
    return orders;
  },
});
