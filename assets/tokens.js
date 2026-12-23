/* Live token stats from DexScreener's public API. Fails quietly; never blocks the page. */
(function () {
  const boxes = [...document.querySelectorAll("[data-stats]")].filter((b) => b.dataset.stats);
  if (!boxes.length) return;
  const usd = (n, d) => (n == null || isNaN(n) ? "–" : n >= 1e9 ? "$" + (n / 1e9).toFixed(2) + "B" : n >= 1e6 ? "$" + (n / 1e6).toFixed(2) + "M" : n >= 1e3 ? "$" + (n / 1e3).toFixed(1) + "K" : "$" + (+n).toFixed(d ?? 2));
  const price = (p) => { p = +p; if (!p) return "–"; if (p >= 1) return "$" + p.toFixed(2); const z = Math.max(0, Math.floor(-Math.log10(p))); return "$" + p.toFixed(Math.min(z + 3, 12)); };
  async function load() {
    try {
      const r = await fetch("https://api.dexscreener.com/latest/dex/tokens/" + boxes.map((b) => b.dataset.stats).join(","), { cache: "no-store" });
      if (!r.ok) throw 0;
      const pairs = (await r.json()).pairs || [];
      boxes.forEach((b) => {
        const mine = pairs.filter((p) => p.baseToken && p.baseToken.address === b.dataset.stats).sort((a, z) => ((z.liquidity || {}).usd || 0) - ((a.liquidity || {}).usd || 0));
        const dd = b.querySelectorAll("dd");
        if (!mine.length) { dd[0].textContent = "Bonding curve"; dd[1].innerHTML = '<a href="' + b.dataset.pump + '" target="_blank" rel="noopener noreferrer">See on pump.fun ↗</a>'; dd[2].textContent = "–"; b.classList.add("curve"); return; }
        const p = mine[0], ch = (p.priceChange || {}).h24;
        dd[0].textContent = price(p.priceUsd);
        dd[1].textContent = usd(p.marketCap || p.fdv, 0);
        dd[2].textContent = ch == null ? "–" : (ch > 0 ? "+" : "") + (+ch).toFixed(1) + "%";
        dd[2].className = ch > 0 ? "chg-pos" : ch < 0 ? "chg-neg" : "";
        if (b.dataset.more && dd.length >= 6) {
          dd[3].textContent = usd((p.liquidity || {}).usd, 0);
          dd[4].textContent = usd((p.volume || {}).h24, 0);
          const tx = (p.txns || {}).h24 || {}; dd[5].textContent = tx.buys == null ? "\u2013" : (tx.buys + tx.sells).toLocaleString() + "";
        }
        b.classList.remove("curve");
      });
    } catch (e) { /* keep the dashes */ }
  }
  load();
  let t = setInterval(load, 60000);
  document.addEventListener("visibilitychange", () => { clearInterval(t); if (!document.hidden) { load(); t = setInterval(load, 60000); } });
})();
