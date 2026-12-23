/* Live staking stats: reads the Streamflow stake and reward pool accounts straight from Solana. Read-only; never asks for a wallet. */
(function () {
  const root = document.getElementById("stake");
  if (!root) return;
  const RPC = "https://solana-rpc.publicnode.com";
  const ds = root.dataset, live = !!(ds.stakePool && ds.rewardPool);
  const STAKE_DISC = [121, 34, 206, 21, 79, 127, 255, 28], REWARD_DISC = [134, 121, 197, 211, 133, 154, 82, 32];
  const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
  const $ = (k) => root.querySelector('[data-k="' + k + '"]'), out = (k) => root.querySelector('[data-out="' + k + '"]'), inp = (k) => root.querySelector('[data-in="' + k + '"]');
  const b58 = (b) => { let n = 0n; for (const x of b) n = n * 256n + BigInt(x); let s = ""; while (n > 0n) { s = B58[Number(n % 58n)] + s; n /= 58n; } for (const x of b) { if (x) break; s = "1" + s; } return s; };
  const bytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const u64 = (d, o) => Number(new DataView(d.buffer, d.byteOffset + o, 8).getBigUint64(0, true));
  const disc = (d, want) => want.every((x, i) => d[i] === x);
  const num = (n, dp) => n == null || !isFinite(n) ? "–" : n >= 1e9 ? (n / 1e9).toFixed(2) + "B" : n >= 1e6 ? (n / 1e6).toFixed(2) + "M" : n >= 1e4 ? (n / 1e3).toFixed(1) + "K" : n.toLocaleString(undefined, { maximumFractionDigits: dp ?? 2 });
  const usd = (n) => n == null || !isFinite(n) ? "–" : "$" + (n >= 1e3 ? num(n, 0) : n.toFixed(2));
  const days = (s) => { const d = s / 86400; return (Math.round(d * 10) / 10).toString(); };
  let pool = null, prices = {};

  async function rpc(method, params) {
    const r = await fetch(RPC, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) });
    if (!r.ok) throw 0; const j = await r.json(); if (j.error) throw 0; return j.result;
  }
  async function loadPrices() {
    try {
      const r = await fetch("https://api.dexscreener.com/latest/dex/tokens/" + ds.hs + "," + ds.jj, { cache: "no-store" });
      const pairs = (await r.json()).pairs || [];
      [ds.hs, ds.jj].forEach((m) => { const p = pairs.filter((x) => x.baseToken && x.baseToken.address === m).sort((a, z) => ((z.liquidity || {}).usd || 0) - ((a.liquidity || {}).usd || 0))[0]; if (p) prices[m] = +p.priceUsd; });
    } catch (e) {}
  }
  async function loadChain() {
    const keys = [ds.funderJj].concat(live ? [ds.stakePool, ds.rewardPool] : []);
    const res = (await rpc("getMultipleAccounts", [keys, { encoding: "base64" }])).value;
    const f = res[0];
    if (f) { const d = bytes(f.data[0]); if (b58(d.slice(0, 32)) === ds.jj) $("reserve").textContent = num(u64(d, 64) / 1e6) + " $jellyjelly"; }
    if (!live) return;
    const sp = res[1], rp = res[2];
    if (!sp || !rp || sp.owner !== ds.stakeProgram || rp.owner !== ds.rewardProgram) throw 0;
    const s = bytes(sp.data[0]), r = bytes(rp.data[0]);
    if (!disc(s, STAKE_DISC) || !disc(r, REWARD_DISC) || b58(s.slice(10, 42)) !== ds.hs || b58(r.slice(42, 74)) !== ds.jj || b58(r.slice(10, 42)) !== ds.stakePool) throw 0;
    pool = {
      maxWeight: u64(s, 114) / 1e9, minDur: u64(s, 122), maxDur: u64(s, 130), staked: u64(s, 203) / 1e6,
      rate: u64(r, 138) / 1e9 /* whole $jellyjelly per whole $humanso; both tokens use 6 decimals */, period: u64(r, 146), left: (u64(r, 219) - u64(r, 227)) / 1e6,
    };
  }
  const weight = (dur) => { const p = pool, span = p.maxDur - p.minDur; return span <= 0 ? 1 : Math.max(1, 1 + ((dur - p.minDur) / span) * (p.maxWeight - 1)); };
  function render() {
    if (!pool) return;
    const p = pool, hs = prices[ds.hs], jj = prices[ds.jj];
    $("staked").textContent = num(p.staked);
    $("rate").textContent = num(p.rate, 6) + " $jellyjelly per $humanso / " + days(p.period) + "d";
    $("lock").textContent = p.minDur === p.maxDur ? days(p.minDur) + " days" : days(p.minDur) + "–" + days(p.maxDur) + " days";
    $("left").textContent = num(p.left) + " $jellyjelly";
    const perYear = (365 * 86400) / p.period;
    $("apr").textContent = hs && jj ? (p.rate * perYear * jj / hs * 100).toFixed(0) + "%" + (p.maxWeight > 1 ? "–" + (p.rate * p.maxWeight * perYear * jj / hs * 100).toFixed(0) + "%" : "") : "–";
    const range = inp("days");
    range.min = Math.max(1, Math.ceil(p.minDur / 86400)); range.max = Math.max(+range.min, Math.floor(p.maxDur / 86400)); range.disabled = +range.min === +range.max;
    if (!range.dataset.set) { range.value = range.max; range.dataset.set = 1; }
    calc();
  }
  function calc() {
    if (!pool) return;
    const p = pool, amt = Math.max(0, +inp("amt").value || 0), d = +inp("days").value, w = weight(d * 86400);
    const per = amt * w * p.rate, periods = Math.floor((d * 86400) / p.period), total = per * periods, jj = prices[ds.jj];
    out("days").textContent = d; out("weight").textContent = w.toFixed(2) + "x";
    out("per").textContent = num(per); out("total").textContent = num(total); out("usd").textContent = jj ? usd(total * jj) : "–";
    out("note").textContent = total > p.left ? "Heads up: that's more than the pool has left right now. Rewards are paid while the pool has $jellyjelly, so you may get less unless it's topped up." : "Estimates use the live pool settings and today's prices. Rewards are paid every " + days(p.period) + " days while the pool has rewards left.";
  }
  root.addEventListener("input", calc);
  root.addEventListener("submit", (e) => e.preventDefault());
  async function load() {
    try { await Promise.all([loadChain(), loadPrices()]); render(); }
    catch (e) { if (live) { const st = document.querySelector("[data-pool-state]"); if (st) st.textContent = "Couldn't reach Solana just now. Stats will retry in a minute."; } }
  }
  load();
  let t = setInterval(load, 60000);
  document.addEventListener("visibilitychange", () => { clearInterval(t); if (!document.hidden) { load(); t = setInterval(load, 60000); } });
})();
