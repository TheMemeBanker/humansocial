/* HumanSocial staking app: stake $humanso, earn $jellyjelly on Streamflow's staking programs.
   Bundled to /assets/stake-app.js by tools/bundle.sh. Talks to Solana directly; the site never holds tokens. */
import { Buffer } from "buffer";
globalThis.Buffer = globalThis.Buffer || Buffer;
import { Connection, PublicKey, VersionedTransaction, Transaction } from "@solana/web3.js";
import { getAssociatedTokenAddressSync, createAssociatedTokenAccountIdempotentInstruction, TOKEN_PROGRAM_ID, TOKEN_2022_PROGRAM_ID } from "@solana/spl-token";
import { getWallets } from "@wallet-standard/app";
import BN from "bn.js";
import { SolanaStakingClient, deriveStakePoolPDA, deriveStakeMintPDA, deriveStakeEntryPDA, deriveRewardPoolPDA, deriveRewardEntryPDA, calcRewards } from "@streamflow/staking";
import { ICluster } from "@streamflow/common";

const root = document.getElementById("stake");
if (root) main();

function main() {
  const ds = root.dataset;
  const RPC = ds.rpc || "https://solana-rpc.publicnode.com", CLUSTER = ds.cluster === "devnet" ? ICluster.Devnet : ICluster.Mainnet, CHAIN = "solana:" + (ds.cluster || "mainnet");
  const HS = new PublicKey(ds.hs), JJ = new PublicKey(ds.jj), FUNDER = new PublicKey(ds.funder), FUNDER_JJ = new PublicKey(ds.funderJj);
  const STAKE_PROGRAM = new PublicKey(ds.stakeProgram), REWARD_PROGRAM = new PublicKey(ds.rewardProgram);
  const POOL_NONCE = 0, REWARD_NONCE = 0, ENTRY_SCAN = 64, DEC = 1e6;
  // Pools are found by address, derived from the rewards wallet. Nobody else can create a pool at these addresses.
  const STAKE_POOL = deriveStakePoolPDA(STAKE_PROGRAM, HS, FUNDER, POOL_NONCE);
  const REWARD_POOL = deriveRewardPoolPDA(REWARD_PROGRAM, STAKE_POOL, JJ, REWARD_NONCE);
  const STAKE_MINT = deriveStakeMintPDA(STAKE_PROGRAM, STAKE_POOL);
  const connection = new Connection(RPC, { commitment: "confirmed", disableRetryOnRateLimit: false });
  const client = new SolanaStakingClient({ clusterUrl: RPC, cluster: CLUSTER, commitment: "confirmed" });
  const P = client.programs;

  const q = (s) => root.querySelector(s), qa = (s) => [...root.querySelectorAll(s)];
  const $ = (k) => q('[data-k="' + k + '"]'), out = (k) => q('[data-out="' + k + '"]'), inp = (k) => q('[data-in="' + k + '"]');
  const num = (n, dp) => n == null || !isFinite(n) ? "–" : n >= 1e9 ? (n / 1e9).toFixed(2) + "B" : n >= 1e6 ? (n / 1e6).toFixed(2) + "M" : n >= 1e4 ? (n / 1e3).toFixed(1) + "K" : n.toLocaleString(undefined, { maximumFractionDigits: dp ?? 2 });
  const full = (n) => n.toLocaleString(undefined, { maximumFractionDigits: 2 });
  const usd = (n) => n == null || !isFinite(n) ? "–" : "$" + (n >= 1e4 ? num(n) : n.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }));
  const days = (s) => String(Math.round((s / 86400) * 10) / 10);
  const short = (k) => { const s = k.toBase58(); return s.slice(0, 4) + "…" + s.slice(-4); };
  const date = (ts) => new Date(ts * 1000).toLocaleString(undefined, { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  let pool = null, reward = null, prices = {}, wallet = null, account = null, invoker = null, entries = [], hsBal = 0, jjBal = 0, busy = false;

  /* ---------- status line / toasts ---------- */
  const stateEl = document.querySelector("[data-pool-state]");
  function say(msg, kind) { const el = q("[data-msg]"); if (!el) return; el.textContent = msg || ""; el.className = "stk-msg" + (kind ? " " + kind : ""); }

  /* ---------- wallets (Wallet Standard: Phantom, Solflare, Backpack, ...) ---------- */
  const { get, on } = getWallets();
  const usable = () => get().filter((w) => w.features["standard:connect"] && w.features["solana:signTransaction"] && w.chains.some((c) => c.startsWith("solana:")));
  function walletList() {
    const box = q("[data-wallets]"), ws = usable();
    box.innerHTML = ws.length ? ws.map((w, i) => `<button type="button" class="wbtn" data-w="${i}"><img src="${esc(w.icon)}" alt="" width="28" height="28"><span>${esc(w.name)}</span></button>`).join("")
      : `<p>No Solana wallet found in this browser. Install <a href="https://phantom.com/" target="_blank" rel="noopener noreferrer">Phantom</a> or <a href="https://solflare.com/" target="_blank" rel="noopener noreferrer">Solflare</a>, then reload. On a phone, open humansocial.fun/stake/ inside your wallet app's browser.</p>`;
    qa("[data-w]").forEach((b) => b.addEventListener("click", () => connect(ws[+b.dataset.w])));
  }
  on("register", () => { if (!q("[data-wallet-dialog]").hidden) walletList(); });
  async function connect(w) {
    try {
      const res = await w.features["standard:connect"].connect();
      const acc = (res.accounts || w.accounts)[0]; if (!acc) throw new Error("No account");
      wallet = w; account = acc; q("[data-wallet-dialog]").hidden = true;
      const pk = new PublicKey(acc.address);
      const chain = CHAIN;
      const signOne = async (tx) => {
        const bytes = tx instanceof VersionedTransaction ? tx.serialize() : tx.serialize({ requireAllSignatures: false, verifySignatures: false });
        const [r] = await w.features["solana:signTransaction"].signTransaction({ account: acc, transaction: bytes, chain });
        return tx instanceof VersionedTransaction ? VersionedTransaction.deserialize(r.signedTransaction) : Transaction.from(r.signedTransaction);
      };
      invoker = { publicKey: pk, signTransaction: signOne, signAllTransactions: (txs) => Promise.all(txs.map(signOne)) };
      if (w.features["standard:events"]) w.features["standard:events"].on("change", ({ accounts }) => { if (accounts && accounts[0] && accounts[0].address !== account.address) { disconnect(); } });
      renderWallet(); await refresh();
    } catch (e) { say(e && e.message && /reject/i.test(e.message) ? "Connection cancelled." : "Couldn't connect that wallet.", "bad"); }
  }
  function disconnect() { try { wallet && wallet.features["standard:disconnect"] && wallet.features["standard:disconnect"].disconnect(); } catch (e) {} wallet = account = invoker = null; entries = []; renderWallet(); renderDash(); renderOwner(); renderForm(); }
  function renderWallet() {
    qa("[data-act=connect]").forEach((b) => { b.textContent = invoker ? short(invoker.publicKey) + " · Disconnect" : "Connect wallet"; });
    q("[data-dash]").hidden = !invoker;
  }

  /* ---------- chain reads ---------- */
  async function loadPrices() {
    try {
      const r = await fetch("https://api.dexscreener.com/latest/dex/tokens/" + ds.hs + "," + ds.jj, { cache: "no-store" });
      const pairs = (await r.json()).pairs || [];
      [ds.hs, ds.jj].forEach((m) => { const p = pairs.filter((x) => x.baseToken && x.baseToken.address === m).sort((a, z) => ((z.liquidity || {}).usd || 0) - ((a.liquidity || {}).usd || 0))[0]; if (p) prices[m] = +p.priceUsd; });
    } catch (e) {}
  }
  async function loadPools() {
    const [sp, rp, fj] = await connection.getMultipleAccountsInfo([STAKE_POOL, REWARD_POOL, FUNDER_JJ]);
    if (fj) $("reserve").textContent = num(Number(fj.data.readBigUInt64LE(64)) / DEC) + " $jellyjelly";
    pool = sp && sp.owner.equals(STAKE_PROGRAM) ? { pk: STAKE_POOL, ...P.stakePoolProgram.coder.accounts.decode("stakePool", sp.data) } : null;
    reward = rp && rp.owner.equals(REWARD_PROGRAM) ? { pk: REWARD_POOL, ...P.rewardPoolProgram.coder.accounts.decode("rewardPool", rp.data) } : null;
    if (pool && !pool.mint.equals(HS)) pool = null;
    if (reward && (!reward.mint.equals(JJ) || !reward.stakePool.equals(STAKE_POOL))) reward = null;
  }
  async function loadUser() {
    if (!invoker) return;
    const me = invoker.publicKey;
    const hsAta = getAssociatedTokenAddressSync(HS, me, true, TOKEN_2022_PROGRAM_ID), jjAta = getAssociatedTokenAddressSync(JJ, me, true, TOKEN_PROGRAM_ID);
    const [ha, ja] = await connection.getMultipleAccountsInfo([hsAta, jjAta]);
    hsBal = ha ? Number(ha.data.readBigUInt64LE(64)) / DEC : 0; jjBal = ja ? Number(ja.data.readBigUInt64LE(64)) / DEC : 0;
    entries = [];
    if (!pool) return;
    const keys = Array.from({ length: ENTRY_SCAN }, (_, n) => deriveStakeEntryPDA(STAKE_PROGRAM, STAKE_POOL, me, n));
    const infos = await connection.getMultipleAccountsInfo(keys);
    const found = [];
    infos.forEach((a, n) => { if (a && a.owner.equals(STAKE_PROGRAM)) found.push({ n, pk: keys[n], acc: P.stakePoolProgram.coder.accounts.decode("stakeEntry", a.data) }); });
    if (reward && found.length) {
      const rks = found.map((e) => deriveRewardEntryPDA(REWARD_PROGRAM, REWARD_POOL, e.pk));
      const ris = await connection.getMultipleAccountsInfo(rks);
      found.forEach((e, i) => { e.re = ris[i] && ris[i].owner.equals(REWARD_PROGRAM) ? { publicKey: rks[i], account: P.rewardPoolProgram.coder.accounts.decode("rewardEntry", ris[i].data) } : null; e.rk = rks[i]; });
    }
    entries = found.map((e) => {
      const a = e.acc, amount = a.amount.toNumber() / DEC, created = a.createdTs.toNumber(), dur = a.duration.toNumber(), closed = a.closedTs.toNumber();
      let claimable = 0, claimed = 0;
      if (reward) {
        try { claimable = calcRewards(e.re, { publicKey: e.pk, account: a }, { publicKey: REWARD_POOL, account: reward }).toNumber() / DEC; } catch (x) { claimable = 0; }
        claimed = e.re ? e.re.account.claimedAmount.toNumber() / DEC : 0;
      }
      return { nonce: e.n, amount, created, unlock: created + dur, dur, closed, claimable, claimed, hasRewardEntry: !!e.re };
    }).filter((e) => !(e.closed && e.claimable === 0 && e.amount === 0));
  }
  function freeNonce() { const used = new Set(entries.map((e) => e.nonce)); for (let n = 0; n < ENTRY_SCAN; n++) if (!used.has(n)) return n; return -1; }

  /* ---------- render ---------- */
  const weight = (dur) => { if (!pool) return 1; const min = pool.minDuration.toNumber(), max = pool.maxDuration.toNumber(), mw = pool.maxWeight.toNumber() / 1e9; if (max <= min) return 1; dur = Math.min(max, Math.max(min, dur)); return 1 + ((dur - min) / (max - min)) * (mw - 1); };
  const rate = () => (reward ? reward.rewardAmount.toNumber() / 1e9 : 0); // whole $jellyjelly per whole $humanso per period (both tokens use 6 decimals)
  const period = () => (reward ? reward.rewardPeriod.toNumber() : 86400);
  const left = () => (reward ? (reward.fundedAmount.toNumber() - reward.claimedAmount.toNumber()) / DEC : 0);
  function renderStats() {
    const live = !!(pool && reward);
    if (stateEl) stateEl.textContent = live ? (left() > 0 ? "Pool is open. Rewards are paid in $jellyjelly every " + days(period()) + " days." : "Pool is open. Rewards are being topped up.") : "The rewards pool isn't open yet. This page switches on by itself the moment it is.";
    stateEl && stateEl.classList.toggle("ok", live);
    if (!live) return;
    const hs = prices[ds.hs], jj = prices[ds.jj];
    $("staked").textContent = num(pool.totalStake.toNumber() / DEC);
    $("rate").textContent = num(rate() * 1e6, 2) + " per 1M $humanso / " + days(period()) + "d";
    const min = pool.minDuration.toNumber(), max = pool.maxDuration.toNumber();
    $("lock").textContent = min === max ? days(min) + " days" : days(min) + "–" + days(max) + " days";
    $("left").textContent = num(left()) + " $jellyjelly";
    const perYear = (365 * 86400) / period(), mw = pool.maxWeight.toNumber() / 1e9;
    $("apr").textContent = hs && jj ? Math.round(rate() * perYear * jj / hs * 100).toLocaleString() + "%" + (mw > 1 ? " – " + Math.round(rate() * mw * perYear * jj / hs * 100).toLocaleString() + "%" : "") : "–";
    document.querySelectorAll("[data-pool-link]").forEach((a) => { a.href = "https://solscan.io/account/" + STAKE_POOL.toBase58(); a.innerHTML = "<code>" + STAKE_POOL.toBase58() + "</code>"; });
  }
  function renderForm() {
    const live = !!(pool && reward), range = inp("days"), btn = q("[data-act=stake]");
    if (live) {
      range.min = Math.max(1, Math.ceil(pool.minDuration.toNumber() / 86400)); range.max = Math.max(+range.min, Math.floor(pool.maxDuration.toNumber() / 86400));
      range.disabled = +range.min === +range.max; if (!range.dataset.set) { range.value = range.max; range.dataset.set = 1; }
    }
    out("bal").textContent = invoker ? "Balance: " + full(hsBal) + " $humanso" : "";
    q("[data-act=max]").hidden = !invoker;
    btn.disabled = busy || !live;
    btn.textContent = !live ? "Stake (pool not open yet)" : !invoker ? "Connect wallet to stake" : "Stake $humanso";
    calc();
  }
  function calc() {
    const d = +inp("days").value, amt = Math.max(0, +inp("amt").value || 0);
    out("days").textContent = d;
    if (!(pool && reward)) { ["weight", "per", "total", "usd"].forEach((k) => (out(k).textContent = "–")); return; }
    const w = weight(d * 86400), per = amt * w * rate(), periods = Math.floor((d * 86400) / period()), total = per * periods, jj = prices[ds.jj];
    out("weight").textContent = w.toFixed(2) + "x"; out("per").textContent = num(per); out("total").textContent = num(total); out("usd").textContent = jj ? usd(total * jj) : "–";
    out("note").textContent = total > left() ? "Heads up: that's more than the pool holds right now. Rewards are paid while the pool has $jellyjelly in it." : "Rewards build up every " + days(period()) + " days and you can claim them any time. Your $humanso unlocks after " + d + " days.";
  }
  function renderDash() {
    const box = q("[data-entries]"); if (!box) return;
    const now = Date.now() / 1000, active = entries.filter((e) => !e.closed);
    const tStaked = active.reduce((s, e) => s + e.amount, 0), tClaim = entries.reduce((s, e) => s + e.claimable, 0), tClaimed = entries.reduce((s, e) => s + e.claimed, 0), jj = prices[ds.jj];
    out("my-staked").textContent = full(tStaked) + " $humanso";
    out("my-claim").textContent = full(tClaim) + " $jellyjelly" + (jj && tClaim ? " (" + usd(tClaim * jj) + ")" : "");
    out("my-claimed").textContent = full(tClaimed) + " $jellyjelly";
    out("my-wallet").textContent = full(jjBal) + " $jellyjelly";
    q("[data-act=claim-all]").disabled = busy || !(tClaim > 0) || !reward;
    if (!entries.length) { box.innerHTML = '<p class="empty">No stakes yet in this wallet. Stake above and your positions show up here.</p>'; return; }
    box.innerHTML = entries.map((e) => {
      const unlocked = now >= e.unlock, pct = Math.min(100, ((now - e.created) / Math.max(1, e.unlock - e.created)) * 100);
      const status = e.closed ? "Unstaked" : unlocked ? "Unlocked" : "Locked until " + date(e.unlock);
      return `<article class="pos">
        <div class="pos-top"><b>${full(e.amount)} $humanso</b><span class="tag ${e.closed ? "" : unlocked ? "ok" : "lock"}">${esc(status)}</span></div>
        <div class="bar" aria-hidden="true"><i style="width:${pct.toFixed(1)}%"></i></div>
        <dl><div><dt>Staked</dt><dd>${date(e.created)}</dd></div><div><dt>Lock</dt><dd>${days(e.dur)} days · ${weight(e.dur).toFixed(2)}x</dd></div><div><dt>Earned, ready to claim</dt><dd>${full(e.claimable)} $jellyjelly</dd></div><div><dt>Claimed so far</dt><dd>${full(e.claimed)} $jellyjelly</dd></div></dl>
        <div class="cta-row">
          <button type="button" class="btn btn-peri btn-sm" data-claim="${e.nonce}" ${busy || !(e.claimable > 0) || !reward ? "disabled" : ""}>Claim</button>
          ${e.closed ? "" : `<button type="button" class="btn btn-ghost btn-sm" data-unstake="${e.nonce}" ${busy || !unlocked ? "disabled" : ""}>${unlocked ? "Unstake" : "Unstake after " + new Date(e.unlock * 1000).toLocaleDateString()}</button>`}
          ${reward && !e.hasRewardEntry && !e.closed ? `<button type="button" class="btn btn-ghost btn-sm" data-track="${e.nonce}" ${busy ? "disabled" : ""}>Start earning</button>` : ""}
        </div></article>`;
    }).join("");
    qa("[data-claim]").forEach((b) => b.addEventListener("click", () => claim([+b.dataset.claim])));
    qa("[data-unstake]").forEach((b) => b.addEventListener("click", () => unstake(+b.dataset.unstake)));
    qa("[data-track]").forEach((b) => b.addEventListener("click", () => track(+b.dataset.track)));
  }
  function renderOwner() {
    const box = q("[data-owner]"); if (!box) return;
    const isOwner = !!invoker && invoker.publicKey.equals(FUNDER);
    box.hidden = !isOwner; if (!isOwner) return;
    q("[data-owner-create]").hidden = !!(pool && reward);
    q("[data-owner-fund]").hidden = !(pool && reward);
    out("owner-bal").textContent = full(jjBal) + " $jellyjelly in this wallet";
    out("owner-pool").textContent = pool ? (reward ? "Stake pool and reward pool are live." : "Stake pool exists. Next: create the reward pool.") : "No pool yet.";
    q("[data-act=create]").textContent = pool ? "Create the reward pool" : "Create the pool";
    ownerPreview();
  }
  function ownerPreview() {
    const per1m = +inp("o-rate").value || 0, pDays = +inp("o-period").value || 1;
    const r = (per1m / 1e6) * pDays, hs = prices[ds.hs], jj = prices[ds.jj];
    out("o-apr").textContent = hs && jj && r ? "At today's prices that's about " + Math.round((r * (365 / pDays) * jj / hs) * 100).toLocaleString() + "% APR at 1x weight." : "";
    const fundAmt = +inp("o-fund")?.value || 0, staked = pool ? pool.totalStake.toNumber() / DEC : 0;
    const perDay = reward ? (staked * rate() * 86400) / period() : 0;
    out("o-runway").textContent = reward ? (perDay > 0 ? "With what's staked now (at 1x), the pool pays about " + num(perDay) + " $jellyjelly a day, so " + num(left() + fundAmt) + " lasts about " + Math.floor((left() + fundAmt) / perDay) + " days." : "Nothing is staked yet.") : "";
  }

  /* ---------- transactions ---------- */
  const ext = () => ({ invoker, computePrice: 100_000, computeLimit: 350_000 });
  async function run(label, fn) {
    if (busy) return; busy = true; renderForm(); renderDash();
    say(label + ": confirm in your wallet…");
    try { const sig = await fn(); say(label + " done.", "good"); if (sig) { const a = q("[data-msg]"); a.innerHTML += ` <a href="https://solscan.io/tx/${esc(sig)}" target="_blank" rel="noopener noreferrer">View transaction ↗</a>`; } }
    catch (e) { console.warn(e); const m = (e && (e.contractErrorCode || e.message)) || ""; say(/reject|cancel|denied/i.test(m) ? label + " cancelled." : label + " failed: " + (m.length > 140 ? m.slice(0, 140) + "…" : m || "unknown error") + ". Nothing was sent.", "bad"); }
    busy = false; await refresh();
  }
  async function stake() {
    if (!invoker) return openWallets();
    const amt = +inp("amt").value, d = +inp("days").value;
    if (!(amt > 0)) return say("Enter how much $humanso to stake.", "bad");
    if (amt > hsBal + 1e-9) return say("That's more $humanso than this wallet holds.", "bad");
    const nonce = freeNonce(); if (nonce < 0) return say("This wallet has too many stakes. Unstake an old one first.", "bad");
    const me = invoker.publicKey, raw = new BN(Math.floor(amt * DEC).toString()), dur = new BN(Math.min(pool.maxDuration.toNumber(), Math.max(pool.minDuration.toNumber(), d * 86400)));
    await run("Stake", async () => {
      const ixs = [createAssociatedTokenAccountIdempotentInstruction(me, getAssociatedTokenAddressSync(STAKE_MINT, me, true, TOKEN_2022_PROGRAM_ID), me, STAKE_MINT, TOKEN_2022_PROGRAM_ID)];
      ixs.push(...(await client.prepareStakeInstructions({ nonce, amount: raw, duration: dur, stakePool: STAKE_POOL, stakePoolMint: HS, tokenProgramId: TOKEN_2022_PROGRAM_ID }, ext())).ixs);
      ixs.push(...(await client.prepareCreateRewardEntryInstructions({ stakePool: STAKE_POOL, rewardPoolNonce: REWARD_NONCE, depositNonce: nonce, rewardMint: JJ }, ext())).ixs);
      return (await client.execute(ixs, ext())).signature;
    });
  }
  async function track(nonce) {
    await run("Start earning", async () => (await client.execute((await client.prepareCreateRewardEntryInstructions({ stakePool: STAKE_POOL, rewardPoolNonce: REWARD_NONCE, depositNonce: nonce, rewardMint: JJ }, ext())).ixs, ext())).signature);
  }
  async function claim(nonces) {
    const me = invoker.publicKey;
    await run("Claim", async () => {
      const ixs = [createAssociatedTokenAccountIdempotentInstruction(me, getAssociatedTokenAddressSync(JJ, me, true, TOKEN_PROGRAM_ID), me, JJ, TOKEN_PROGRAM_ID)];
      for (const n of nonces) ixs.push(...(await client.prepareClaimRewardsInstructions({ rewardPoolNonce: REWARD_NONCE, depositNonce: n, stakePool: STAKE_POOL, rewardMint: JJ, tokenProgramId: TOKEN_PROGRAM_ID }, ext())).ixs);
      return (await client.execute(ixs, ext())).signature;
    });
  }
  async function unstake(nonce) {
    const e = entries.find((x) => x.nonce === nonce), me = invoker.publicKey;
    await run("Unstake", async () => {
      const ixs = [];
      if (e && e.claimable > 0 && reward) { // claim what's earned first so nothing is left behind
        ixs.push(createAssociatedTokenAccountIdempotentInstruction(me, getAssociatedTokenAddressSync(JJ, me, true, TOKEN_PROGRAM_ID), me, JJ, TOKEN_PROGRAM_ID));
        ixs.push(...(await client.prepareClaimRewardsInstructions({ rewardPoolNonce: REWARD_NONCE, depositNonce: nonce, stakePool: STAKE_POOL, rewardMint: JJ, tokenProgramId: TOKEN_PROGRAM_ID }, ext())).ixs);
      }
      ixs.push(...(await client.prepareUnstakeInstructions({ stakePool: STAKE_POOL, stakePoolMint: HS, nonce, tokenProgramId: TOKEN_2022_PROGRAM_ID }, ext())).ixs);
      return (await client.execute(ixs, ext())).signature;
    });
  }
  async function createPools() {
    const minD = Math.round(+inp("o-min").value), maxD = Math.round(+inp("o-max").value), mw = +inp("o-weight").value, per1m = +inp("o-rate").value, pDays = +inp("o-period").value;
    if (!pool) {
      if (!(minD >= 1 && maxD >= minD && maxD <= 3650)) return say("Lock days: minimum at least 1, maximum at least the minimum.", "bad");
      if (!(mw >= 1 && mw <= 10)) return say("Max weight must be between 1 and 10.", "bad");
    }
    if (!(per1m > 0 && pDays >= 1)) return say("Set a reward rate above 0 and a period of at least 1 day.", "bad");
    const rewardAmount = new BN(Math.round((per1m / 1e6) * pDays * 1e9).toString()); // 10^9 precision, both tokens 6 decimals
    if (rewardAmount.isZero()) return say("That reward rate is too small to record on-chain.", "bad");
    if (!pool) {
      await run("Create stake pool", async () => (await client.execute((await client.prepareCreateStakePoolInstructions({
        nonce: POOL_NONCE, mint: HS, tokenProgramId: TOKEN_2022_PROGRAM_ID, permissionless: false, freezeStakeMint: true, unstakePeriod: null,
        maxWeight: new BN(Math.round(mw * 1e9).toString()), minDuration: new BN(minD * 86400), maxDuration: new BN(maxD * 86400),
      }, ext())).ixs, ext())).signature);
      if (!pool) return;
    }
    await run("Create reward pool", async () => (await client.execute((await client.prepareCreateRewardPoolInstructions({
      nonce: REWARD_NONCE, rewardAmount, rewardPeriod: new BN(pDays * 86400), rewardMint: JJ, permissionless: false, stakePool: STAKE_POOL, tokenProgramId: TOKEN_PROGRAM_ID,
      lastClaimPeriodOpt: null, // must be null, not undefined, or the program rejects the instruction
    }, ext())).ixs, ext())).signature);
  }
  async function fund() {
    const amt = +inp("o-fund").value;
    if (!(amt > 0)) return say("Enter how much $jellyjelly to add.", "bad");
    if (amt > jjBal + 1e-9) return say("That's more $jellyjelly than this wallet holds.", "bad");
    await run("Fund reward pool", async () => (await client.execute((await client.prepareFundPoolInstructions({
      amount: new BN(Math.floor(amt * DEC).toString()), rewardMint: JJ, stakePool: STAKE_POOL, nonce: REWARD_NONCE, tokenProgramId: TOKEN_PROGRAM_ID,
      feeValue: (await client.getFeeValueIfExists(invoker.publicKey)) ? undefined : null, // optional account: null when this wallet has no custom fee record
    }, ext())).ixs, ext())).signature);
  }

  /* ---------- wiring ---------- */
  function openWallets() { q("[data-wallet-dialog]").hidden = false; walletList(); }
  qa("[data-act=connect]").forEach((b) => b.addEventListener("click", () => (invoker ? disconnect() : openWallets())));
  q("[data-act=close-wallets]").addEventListener("click", () => (q("[data-wallet-dialog]").hidden = true));
  q("[data-act=stake]").addEventListener("click", stake);
  q("[data-act=max]").addEventListener("click", () => { inp("amt").value = Math.floor(hsBal * DEC) / DEC; calc(); });
  q("[data-act=claim-all]").addEventListener("click", () => claim(entries.filter((e) => e.claimable > 0).map((e) => e.nonce)));
  q("[data-act=create]").addEventListener("click", createPools);
  q("[data-act=fund]").addEventListener("click", fund);
  q("[data-act=refresh]").addEventListener("click", refresh);
  root.addEventListener("input", (e) => { if (e.target.closest("[data-owner]")) ownerPreview(); else calc(); });
  root.addEventListener("submit", (e) => e.preventDefault());

  async function refresh() {
    try { await Promise.all([loadPools(), loadPrices()]); await loadUser(); }
    catch (e) { console.warn(e); if (stateEl) stateEl.textContent = "Couldn't reach Solana just now. Retrying in a minute."; }
    renderStats(); renderForm(); renderDash(); renderOwner();
  }
  refresh();
  let t = setInterval(() => !busy && refresh(), 60000);
  document.addEventListener("visibilitychange", () => { clearInterval(t); if (!document.hidden) { !busy && refresh(); t = setInterval(() => !busy && refresh(), 60000); } });
}
