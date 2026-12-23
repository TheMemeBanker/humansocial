import os
OUT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V="13"
JJ_CA="FeR8VBqNRSUD5NtXAj2n3j1dAHkZHfyDktKuLXD4pump"  # verified 12-23: SPL Token, "jelly-my-jelly"/jellyjelly, 6 dec, mint+freeze revoked
JJ_PUMP=f"https://pump.fun/coin/{JJ_CA}"
JJ_CHART=f"https://dexscreener.com/solana/{JJ_CA}"
HS_CA="7bRLMFnPFr6knHUbq9PhUMrXGtbf2nap97h1GUeQpump"  # verified 12-23: Token-2022, "human social"/humanso, 6 dec, 1B, mint+freeze revoked; on bonding curve (no DEX pairs yet)
HS_PUMP=f"https://pump.fun/coin/{HS_CA}" if HS_CA else ""
HS_CHART=f"https://dexscreener.com/solana/{HS_CA}"  # listed on DexScreener 12-23
FUNDER="4qMhJ42sCexUkXgqEkPt9nsyK93d92QeNGKZNyNYPGUb"  # rewards wallet; owns the stake pool (pool addresses are derived from it in assets/stake-app.js)
FUNDER_JJ="BuNyxHXaNM2EM89AtoCUqGszGBDeqD8HGAruF91ej2yn"  # its $jellyjelly token account
SF_STAKE_PROGRAM="STAKEvGqQTtzJZH6BWDcbpzXXn2BBerPAgQ3EGLN2GH"; SF_REWARD_PROGRAM="RWRDdfRbi3339VgKxTAXg4cjyniF7cbhNbMxZWiSKmj"
X_URL="https://x.com/humansocialsy"
X_ICON='<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.78L17.75 3zm-1.08 16.17h1.7L7.4 4.74H5.58l11.09 14.43z"/></svg>'
def HS_CHIP(cls="tok"):
    if HS_PUMP: return f'<a class="{cls} tok-hs" href="{HS_PUMP}" target="_blank" rel="noopener noreferrer" aria-label="Buy $humanso on pump.fun">$humanso <span>&#8599;</span></a>'
    return f'<span class="{cls} tok-hs pending" aria-label="$humanso contract address coming soon">$humanso <span>CA soon</span></span>'

def HEAD(title, desc, path, body_cls=""):
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#101019">
<link rel="canonical" href="https://humansocial.fun{path}">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/brand/icon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/brand/icon-16.png">
<link rel="apple-touch-icon" href="/brand/icon-180.png">
<link rel="manifest" href="/site.webmanifest">
<meta property="og:type" content="website">
<meta property="og:site_name" content="HumanSocial">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="https://humansocial.fun{path}">
<meta property="og:image" content="https://humansocial.fun/brand/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@humansocialsy">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self' https://api.dexscreener.com https://solana-rpc.publicnode.com; frame-src https://dexscreener.com; base-uri 'self'; form-action 'none'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<link rel="preload" href="/assets/fonts/fredoka.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css?v={V}">
{LD if path=="/" else ""}
</head>
<body{(' class="'+body_cls+'"') if body_cls else ''}>
<a class="skip" href="#main">Skip to content</a>'''

LD='''<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebSite","name":"HumanSocial","url":"https://humansocial.fun/","description":"Short videos from real people.","publisher":{"@type":"Organization","name":"HumanSocial","url":"https://humansocial.fun/","logo":"https://humansocial.fun/brand/icon-512.png","sameAs":["https://x.com/humansocialsy"]}}</script>'''
CUR='aria-current="page"'
def NAV(cur):
    items=[("/watch/","Watch"),("/upload/","Share a clip"),("/humanso/","$humanso"),("/stake/","Stake"),("/about/","About")]
    a="".join(f'<a href="{h}" {CUR if h==cur else ""}>{t}</a>' for h,t in items)
    s="".join(f'<a href="{h}">{t}</a>' for h,t in items)
    return f'''<header class="top">
  <div class="wrap">
    <a class="brand" href="/" aria-label="HumanSocial home"><img src="/brand/mark.svg" alt="" width="38" height="38"><span class="wm">human<b>social</b></span></a>
    <nav class="nav" aria-label="Main">{a}</nav>
    <a class="xbtn" href="{X_URL}" target="_blank" rel="noopener noreferrer" aria-label="HumanSocial on X">{X_ICON}</a>
    <div class="toks">{HS_CHIP()}<a class="tok" href="{JJ_PUMP}" target="_blank" rel="noopener noreferrer" aria-label="Buy $jellyjelly on pump.fun">$jellyjelly <span>&#8599;</span></a></div>
    <a class="btn btn-peri btn-sm" href="/watch/">Open the feed</a>
    <button class="menu" type="button" aria-label="Menu" aria-expanded="false"><span></span></button>
  </div>
</header>
<nav class="sheet" aria-label="Mobile">{s}<a href="{X_URL}" target="_blank" rel="noopener noreferrer">Follow @humansocialsy on X &#8599;</a>{('<a href="'+HS_PUMP+'" target="_blank" rel="noopener noreferrer">$humanso on pump.fun &#8599;</a>') if HS_PUMP else '<span class="sheet-soon">$humanso · CA soon</span>'}<a href="{JJ_PUMP}" target="_blank" rel="noopener noreferrer">$jellyjelly on pump.fun &#8599;</a><a href="/watch/" style="background:var(--peri);color:#0d0d1a">Open the feed</a></nav>'''

FOOT = f'''<footer class="foot">
  <div class="wrap">
    <div class="ca-strip"><span class="ca-tag">$humanso CA</span><code>{HS_CA}</code><button type="button" class="btn btn-ghost btn-sm" data-copy="{HS_CA}">Copy</button><a class="btn btn-peri btn-sm" href="{HS_PUMP}" target="_blank" rel="noopener noreferrer">Buy &#8599;</a></div>
    <div class="cols">
      <div>
        <a class="brand" href="/" aria-label="HumanSocial home"><img src="/brand/mark.svg" alt="" width="38" height="38"><span class="wm">human<b>social</b></span></a>
        <p>Short videos from real people. Share the moments you'd actually send a friend.</p>
        <a class="xfollow" href="{X_URL}" target="_blank" rel="noopener noreferrer">{X_ICON}<span>Follow @humansocialsy</span></a>
      </div>
      <div><h2 class="fh">Explore</h2><ul><li><a href="/watch/">Watch</a></li><li><a href="/upload/">Share a clip</a></li><li><a href="/humanso/">$humanso token</a></li><li><a href="/stake/">Stake $humanso</a></li><li><a href="/#how">How it works</a></li><li><a href="/about/#faq">FAQ</a></li></ul></div>
      <div><h2 class="fh">HumanSocial</h2><ul><li><a href="/about/">About</a></li><li><a href="/about/#privacy">Privacy</a></li><li><a href="/about/#brand">Brand</a></li></ul></div>
      <div><h2 class="fh">Ecosystem</h2><ul><li><a href="{X_URL}" target="_blank" rel="noopener noreferrer">X (@humansocialsy) &#8599;</a></li><li><a href="https://jellyjelly.com/" target="_blank" rel="noopener noreferrer">jellyjelly.com &#8599;</a></li><li><a href="{HS_PUMP}" target="_blank" rel="noopener noreferrer">$humanso &#8599;</a></li><li><a href="{JJ_PUMP}" target="_blank" rel="noopener noreferrer">$jellyjelly &#8599;</a></li></ul></div>
    </div>
    <div class="base"><span>&copy; <span data-year>2026</span> HumanSocial</span><span>In preview. Clips on this site are samples.</span></div>
  </div>
</footer>'''
SCRIPTS=f'<script src="/assets/clips.js?v={V}"></script>\n<script src="/assets/site.js?v={V}"></script>'

I = {
 "heart":'<svg viewBox="0 0 24 24" fill="#fff"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.8 4.5c2.1 0 3.6 1.1 5.2 3 1.6-1.9 3.1-3 5.2-3 3.8 0 5.9 3.9 4.4 7.3C19.5 16.4 12 21 12 21z"/></svg>',
 "chat":'<svg viewBox="0 0 24 24" fill="#fff"><path d="M12 3C6.5 3 2 6.8 2 11.5c0 2.6 1.4 4.9 3.6 6.5L5 21.5l4-2.1c.9.2 1.9.3 3 .3 5.5 0 10-3.8 10-8.5S17.5 3 12 3z"/></svg>',
 "share":'<svg viewBox="0 0 24 24" fill="#fff"><path d="M13 4l9 8-9 8v-5c-6 0-9.5 1.8-11 6 .5-6.5 4-11 11-12V4z"/></svg>',
 "note":'<svg viewBox="0 0 24 24" width="14" height="14" fill="#fff"><path d="M9 18V5l11-2v13" stroke="#fff" stroke-width="2" fill="none"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>',
 "play":'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10.4-6.5a1 1 0 0 0 0-1.8L9.5 4.6A1 1 0 0 0 8 5.5z"/></svg>',
 "up":'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M6 10l6-6 6 6M4 20h16"/></svg>',
 "people":'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17" cy="7" r="2.8"/><path d="M16.5 13c2.6.1 4.4 1.8 5 4.8"/></svg>',
 "cam":'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><rect x="2.5" y="6" width="13" height="12" rx="3"/><path d="M15.5 10.5l6-3.5v10l-6-3.5z"/></svg>',
 "circle":'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2"/></svg>',
 "lock":'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
}
PLAY_SM=I["play"].replace('fill="currentColor"','fill="#fff" width="12" height="12"')

PALSVG = '''<svg viewBox="0 0 512 512" aria-hidden="true">
  <defs><linearGradient id="pb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#aab4ff"/><stop offset="1" stop-color="#7d8af4"/></linearGradient></defs>
  <g transform="translate(-14 6)">
    <g class="arm"><path d="M360 300 C 398 276 418 236 428 192" fill="none" stroke="#8f9bf9" stroke-width="44" stroke-linecap="round"/><circle cx="430" cy="178" r="30" fill="#9aa5fb"/></g>
    <g class="body">
      <path d="M150 432 C 124 432 108 412 112 386 L 130 250 C 142 150 196 92 256 92 C 316 92 370 150 382 250 L 400 386 C 404 412 388 432 362 432 Z" fill="url(#pb)"/>
      <ellipse cx="206" cy="150" rx="34" ry="20" transform="rotate(-28 206 150)" fill="#fff" opacity=".38"/>
      <circle cx="218" cy="246" r="17" fill="#15152a"/><circle cx="294" cy="246" r="17" fill="#15152a"/>
      <circle cx="224" cy="240" r="5.5" fill="#fff"/><circle cx="300" cy="240" r="5.5" fill="#fff"/>
      <ellipse cx="186" cy="290" rx="18" ry="11" fill="#ff8f80" opacity=".75"/><ellipse cx="326" cy="290" rx="18" ry="11" fill="#ff8f80" opacity=".75"/>
      <path d="M226 298 Q 256 326 286 298" fill="none" stroke="#15152a" stroke-width="13" stroke-linecap="round"/>
    </g>
  </g>
</svg>'''

def tile(i, scene, who, cap, views):
    return f'<a class="tile reveal" href="/watch/#clip-{i}" aria-label="Watch sample clip by @{who}"><canvas data-scene="{scene}"></canvas><span class="views">{PLAY_SM} {views}</span><span class="meta">@{who}<small>{cap}</small></span></a>'

HS_BODY=(f'<div class="ca-box"><span class="ca-label">Contract address</span><code>{HS_CA}</code><button type="button" class="btn btn-ghost btn-sm" data-copy="{HS_CA}">Copy address</button></div><div class="cta-row"><a class="btn btn-peri btn-sm" href="{HS_PUMP}" target="_blank" rel="noopener noreferrer">Buy on pump.fun &#8599;</a>' + (f'<a class="btn btn-ghost btn-sm" href="{HS_CHART}" target="_blank" rel="noopener noreferrer">Chart &#8599;</a>' if HS_CHART else '') + '</div>'
  if HS_CA else '<div class="ca-box soon"><span class="ca-label">Contract address</span><code>Coming soon</code></div><div class="cta-row"><span class="btn btn-ghost btn-sm" aria-disabled="true" style="opacity:.6;cursor:default">CA soon</span></div>')
marquee="".join(f"<span>{w}</span>" for w in ["one take is enough","real people","share with your circle","no polish required","made by humans","press record","watch together"]*2)
dots="".join(f'<span style="width:46px;height:46px;border-radius:50%;background:{c};border:3px solid var(--ink);margin-left:-10px"></span>' for c in ["#8d99f8","#ff8f80","#ffd66b","#7fe3c4","#c878ff"])

index = HEAD("HumanSocial · Short videos from real people","HumanSocial is a video sharing app for real people. Record a moment, share it with your circle, and watch clips from people you actually know.","/") + f'''
{NAV("/")}
<main id="main">
<section class="hero">
  <div class="wrap">
    <div>
      <span class="eyebrow"><i></i>Video sharing, in preview</span>
      <h1 style="margin-top:20px">Video, made by <span class="hl">humans</span><img class="pal-inline" src="/brand/mark.svg" alt="" width="80" height="80"></h1>
      <p class="lede">HumanSocial is where you share the little moments you'd actually send a friend. Point, shoot, post. Real people, real clips, no polish required.</p>
      <div class="cta-row">
        <a class="btn btn-peri" href="/watch/">{I["play"]} Watch clips</a>
        <a class="btn btn-ghost" href="/upload/">{I["up"]} Share a clip</a>
      </div>
      <div class="hero-meta">
        <div><b>Vertical</b>full-screen clips</div>
        <div><b>One tap</b>to share with friends</div>
        <div><b>Zero</b>ads in the preview</div>
      </div>
    </div>
    <div class="hero-stage">
      <div class="phone">
        <div class="screen">
          <div class="notch"></div>
          <span class="sample">Sample clip</span>
          <canvas id="hero-canvas"></canvas>
          <div class="ov">
            <div class="rail"><span>{I["heart"]}<b id="hero-likes">0</b></span><span>{I["chat"]}<b id="hero-coms">0</b></span><span>{I["share"]}Share</span></div>
            <div class="who"><span class="av" id="hero-av"></span><span id="hero-who">@</span></div>
            <div class="cap" id="hero-cap"></div>
            <div class="snd">{I["note"]}<span id="hero-snd"></span></div>
            <div class="bar"><i id="hero-bar"></i></div>
          </div>
        </div>
      </div>
      <div class="float-chip chip-a"><span class="dot" style="background:rgba(255,143,128,.2)">&#10084;</span>Sam liked your clip</div>
      <div class="float-chip chip-b"><span class="dot" style="background:rgba(141,153,248,.22)">&#9654;</span>New from your circle</div>
      <div class="float-chip chip-c"><span class="dot" style="background:rgba(255,214,107,.2)">&#9733;</span>Maya shared a moment</div>
    </div>
  </div>
</section>

<div class="marquee" aria-hidden="true"><div class="track">{marquee}</div></div>

<section class="sec">
  <div class="wrap">
    <div class="sec-head reveal">
      <div><span class="eyebrow"><i></i>Why HumanSocial</span><h2 style="margin-top:16px">Less feed.<br>More <span class="hl-coral">friends</span>.</h2></div>
      <p class="lede">A video app built around the people you know, not an endless stream of strangers performing for an algorithm.</p>
    </div>
    <div class="cards">
      <article class="card reveal"><div class="ic ic-peri">{I["people"]}</div><h3>Real people first</h3><p>Clips come from people, not content farms. Follow friends, family and the creators you genuinely enjoy.</p></article>
      <article class="card reveal"><div class="ic ic-coral">{I["cam"]}</div><h3>One take is enough</h3><p>Shoot it, trim it, post it. No studio, no ring light. The best moments are usually the unplanned ones.</p></article>
      <article class="card reveal"><div class="ic ic-butter">{I["circle"]}</div><h3>Your circle, your call</h3><p>Share a clip with everyone or just your close crew. You decide who sees each moment.</p></article>
    </div>
  </div>
</section>

<section class="sec" id="how" style="padding-top:0">
  <div class="wrap">
    <div class="sec-head reveal">
      <div><span class="eyebrow"><i></i>How it works</span><h2 style="margin-top:16px">Three taps to share.</h2></div>
      <p class="lede">From your camera roll to your friends' screens in seconds.</p>
    </div>
    <div class="steps">
      <div class="step reveal"><span class="n"></span><h3>Record a moment</h3><p>Film something new or pick a clip you already have. Vertical works best.</p><div class="viz"><canvas data-scene="sunset" data-auto style="position:absolute;inset:0;width:100%;height:100%"></canvas></div></div>
      <div class="step reveal"><span class="n"></span><h3>Add a caption</h3><p>Say what's happening in a line or two. Keep it human.</p><div class="viz" style="display:grid;place-items:center;padding:18px"><div style="width:100%;padding:14px 16px;border-radius:14px;background:var(--ink-3);border:1px solid var(--line-2);font-size:14px;color:#dcdcf0">Finally finished the mural<span class="caret"></span></div></div></div>
      <div class="step reveal"><span class="n"></span><h3>Share it</h3><p>Post to your circle, or send the link anywhere. Friends watch, react and reply.</p><div class="viz" style="display:flex;align-items:center;justify-content:center;padding-left:10px">{dots}<span style="margin-left:12px;font-weight:700;color:var(--mute)">+ your circle</span></div></div>
    </div>
  </div>
</section>

<section class="sec" style="padding-top:0">
  <div class="wrap">
    <div class="sec-head reveal">
      <div><span class="eyebrow"><i></i>On the feed</span><h2 style="margin-top:16px">Moments worth a replay.</h2></div>
      <a class="btn btn-ghost" href="/watch/">{I["play"]} Open the full feed</a>
    </div>
    <div class="grid">
      {tile(0,"sunset","maya.outside","Golden hour from the pier","2.8K")}
      {tile(1,"confetti","theo.and.friends","Six weekends, one mural","9.3K")}
      {tile(2,"lava","jun.makes.things","Homemade lava lamp, try 4","1.6K")}
      {tile(3,"city","priya.nights","Walking home tonight","4.1K")}
      {tile(4,"rain","sam.on.the.porch","Rain, recorded live","6K")}
      {tile(5,"aurora","ola.north","Stayed up till 2am for this","12.8K")}
    </div>
    <p style="color:var(--mute-2);font-size:13px;margin-top:16px">Sample clips for the preview. Hover or tap to play.</p>
  </div>
</section>

<section class="sec" style="padding-top:0">
  <div class="wrap">
    <div class="pal reveal">
      <div class="pal-art">{PALSVG}</div>
      <div>
        <span class="eyebrow"><i></i>Say hi to Pal</span>
        <h2 style="margin-top:16px">The friendliest face on your feed.</h2>
        <p class="lede" style="margin-top:16px">Pal is the HumanSocial mascot: soft, a little shy and always waving hello. You'll spot Pal on the app icon, on loading screens and whenever something good happens.</p>
        <div class="swatches">
          <span class="sw"><i style="background:#8d99f8"></i>Pal Periwinkle</span>
          <span class="sw"><i style="background:#ff8f80"></i>Blush</span>
          <span class="sw"><i style="background:#ffd66b"></i>Butter</span>
          <span class="sw"><i style="background:#7fe3c4"></i>Mint</span>
          <span class="sw"><i style="background:#101019;border:1px solid #333"></i>Midnight</span>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="sec" id="tokens" style="padding-top:0">
  <div class="wrap">
    <div class="sec-head reveal">
      <div><span class="eyebrow"><i></i>On Solana</span><h2 style="margin-top:16px">The tokens.</h2></div>
      <p class="lede">$humanso is the HumanSocial token. $jellyjelly is the ecosystem HumanSocial is part of.</p>
    </div>
    <div class="tokens">
      <article class="token reveal" id="humanso">
        <img src="/brand/mark.svg" alt="" class="tk-art" width="56" height="56">
        <h3>$humanso</h3>
        <p>The HumanSocial token, on pump.fun.</p>
        <dl class="stats" data-stats="{HS_CA}" data-pump="{HS_PUMP}"><div><dt>Price</dt><dd>&ndash;</dd></div><div><dt>Market cap</dt><dd>&ndash;</dd></div><div><dt>24h</dt><dd>&ndash;</dd></div></dl>
        {HS_BODY}
      </article>
      <article class="token reveal" id="jellyjelly">
        <span class="tk-art tk-jj" aria-hidden="true">JJ</span>
        <h3>$jellyjelly</h3>
        <p>The ecosystem token, on pump.fun.</p>
        <dl class="stats" data-stats="{JJ_CA}" data-pump="{JJ_PUMP}"><div><dt>Price</dt><dd>&ndash;</dd></div><div><dt>Market cap</dt><dd>&ndash;</dd></div><div><dt>24h</dt><dd>&ndash;</dd></div></dl>
        <div class="ca-box"><span class="ca-label">Contract address</span><code>{JJ_CA}</code><button type="button" class="btn btn-ghost btn-sm" data-copy="{JJ_CA}">Copy address</button></div>
        <div class="cta-row"><a class="btn btn-peri btn-sm" href="{JJ_PUMP}" target="_blank" rel="noopener noreferrer">Buy on pump.fun &#8599;</a><a class="btn btn-ghost btn-sm" href="{JJ_CHART}" target="_blank" rel="noopener noreferrer">Chart &#8599;</a></div>
      </article>
    </div>
    <p class="risk"><span id="stats-note">Live market data from DexScreener, refreshed every minute.</span> Always check the contract address before you trade. Tokens are volatile and you can lose what you put in. Nothing here is financial advice.</p>
  </div>
</section>

<section class="sec" style="padding-top:0;padding-bottom:0">
  <div class="wrap">
    <div class="app reveal">
      <span class="bubble" style="width:220px;height:220px;left:-60px;top:-60px"></span>
      <span class="bubble" style="width:140px;height:140px;right:8%;bottom:-40px"></span>
      <span class="eyebrow"><i></i>Coming to iOS and Android</span>
      <h2>Your friends are about to get a lot more interesting.</h2>
      <p>The HumanSocial app is in the works. Until then, explore the preview feed right here in your browser and follow along on X for launch news.</p>
      <div class="soon"><a class="btn btn-ink" href="/watch/">{I["play"]} Watch the preview</a><a class="btn btn-line" href="/upload/">Try sharing a clip</a><a class="btn btn-line" href="{X_URL}" target="_blank" rel="noopener noreferrer">{X_ICON} Follow on X</a></div>
    </div>
  </div>
</section>
</main>
{FOOT}
{SCRIPTS}
<script src="/assets/tokens.js?v={V}"></script>
</body>
</html>'''

watch = HEAD("Watch · HumanSocial","Swipe through sample clips on the HumanSocial preview feed.","/watch/","watch-body") + f'''
{NAV("/watch/")}
<main class="watch" id="main">
  <aside class="watch-side left">
    <span class="eyebrow"><i></i>Preview feed</span>
    <h1 style="margin-top:14px">Swipe through<br>the <span class="hl">moments</span>.</h1>
    <p>These are sample clips made for the preview, so you can feel how HumanSocial works before the app lands.</p>
    <div class="keys">
      <div><kbd>&uarr;</kbd><kbd>&darr;</kbd>Next and previous clip</div>
      <div><kbd>Space</kbd>Pause and play</div>
      <div><kbd>L</kbd>Like</div>
      <div>Double-tap a clip to like it</div>
    </div>
    <div class="ca-strip in-side"><span class="ca-tag">$humanso CA</span><code>{HS_CA}</code><button type="button" class="btn btn-ghost btn-sm" data-copy="{HS_CA}">Copy</button><a class="btn btn-peri btn-sm" href="{HS_PUMP}" target="_blank" rel="noopener noreferrer">Buy &#8599;</a></div>
  </aside>
  <div class="feed" id="feed" tabindex="0" aria-label="Clip feed"></div>
  <div class="ca-strip watch-ca"><span class="ca-tag">$humanso CA</span><code>{HS_CA}</code><button type="button" class="btn btn-ghost btn-sm" data-copy="{HS_CA}">Copy</button><a class="btn btn-peri btn-sm" href="{HS_PUMP}" target="_blank" rel="noopener noreferrer">Buy &#8599;</a></div>
  <aside class="watch-side right">
    <div class="card" style="padding:24px">
      <h2 class="h3">Got a moment to share?</h2>
      <p>See how your own clip would look on the feed.</p>
      <a class="btn btn-peri btn-sm" href="/upload/" style="margin-top:16px">{I["up"]} Share a clip</a>
    </div>
  </aside>
</main>
<footer class="mini-foot"><span>&copy; <span data-year>2026</span> HumanSocial</span><a href="/about/">About</a><a href="/about/#privacy">Privacy</a><a href="{X_URL}" target="_blank" rel="noopener noreferrer">X &#8599;</a><a href="https://jellyjelly.com/" target="_blank" rel="noopener noreferrer">jellyjelly.com &#8599;</a></footer>
<template id="clip-tpl">
  <section class="clip">
    <canvas></canvas>
    <span class="sample">Sample clip</span>
    <div class="tap"></div>
    <div class="paused"><span><svg viewBox="0 0 24 24" width="36" height="36" fill="#fff"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10.4-6.5a1 1 0 0 0 0-1.8L9.5 4.6A1 1 0 0 0 8 5.5z"/></svg></span></div>
    <div class="ov">
      <div class="rail">
        <button type="button" class="like" aria-pressed="false"><span class="sr">Like</span>{I["heart"].replace('fill="#fff"','fill="currentColor" style="color:#fff"')}<b></b></button>
        <button type="button" class="com"><span class="sr">Comments</span>{I["chat"]}<b></b></button>
        <button type="button" class="shr">{I["share"]}<b>Share</b></button>
      </div>
      <div class="who"><span class="av"></span><span class="h"></span></div>
      <div class="cap"></div>
      <div class="snd">{I["note"]}<span class="s"></span></div>
      <div class="bar"><i></i></div>
    </div>
  </section>
</template>
<script src="/assets/clips.js?v={V}"></script>
<script src="/assets/site.js?v={V}"></script>
<script src="/assets/localclips.js?v={V}"></script>
<script src="/assets/watch.js?v={V}"></script>
</body>
</html>'''

upload = HEAD("Share a clip · HumanSocial","Record or pick a clip and see it in the HumanSocial player. Your video stays on your device.","/upload/") + f'''
{NAV("/upload/")}
<main class="wrap" id="main">
  <div class="up">
    <div>
      <span class="eyebrow"><i></i>Share a clip</span>
      <h1 style="margin-top:16px;font-size:clamp(40px,6vw,68px)">See it on<br>the <span class="hl">feed</span>.</h1>
      <p class="lede" style="margin-top:18px">Record a clip with your camera or pick one from your device, add a caption and watch it play in the HumanSocial player.</p>
      <div class="cta-row" style="margin:24px 0 18px"><button type="button" class="btn btn-peri" id="rec">{I["cam"]} Record with camera</button><span class="rec-ui" id="rec-ui" hidden><i></i><span id="rec-time">0:00</span> / 1:00</span></div>
      <label class="drop" id="drop" tabindex="0">
        {I["up"]}
        <strong>Or drop a video here, or tap to choose one</strong>
        <small>MP4, MOV or WebM. Vertical looks best.</small>
        <input type="file" id="file" accept="video/*" class="sr">
      </label>
      <div class="field">
        <label for="caption">Caption</label>
        <textarea id="caption" rows="3" maxlength="150" placeholder="What's happening?"></textarea>
        <span class="count"><span id="cc">0</span>/150</span>
      </div>
      <div class="field">
        <span class="lbl" id="look-l">Look</span>
        <div class="looks" role="group" aria-labelledby="look-l"><button type="button" class="look on" data-look="none" aria-pressed="true"><i class="sw-none"></i>Natural</button><button type="button" class="look" data-look="warm" aria-pressed="false"><i class="sw-warm"></i>Warm</button><button type="button" class="look" data-look="cool" aria-pressed="false"><i class="sw-cool"></i>Cool</button><button type="button" class="look" data-look="vivid" aria-pressed="false"><i class="sw-vivid"></i>Vivid</button><button type="button" class="look" data-look="dream" aria-pressed="false"><i class="sw-dream"></i>Dream</button><button type="button" class="look" data-look="mono" aria-pressed="false"><i class="sw-mono"></i>Mono</button><button type="button" class="look" data-look="retro" aria-pressed="false"><i class="sw-retro"></i>Retro</button></div>
        <label class="toggle"><input type="checkbox" id="sticker"> <span>Add a waving Pal sticker</span></label>
      </div>
      <div class="field">
        <label for="handle">Your name on the clip</label>
        <input id="handle" maxlength="24" placeholder="yourname" autocomplete="off">
      </div>
      <div class="note"><strong>{I["lock"].replace('<svg ','<svg width="16" height="16" style="display:inline;vertical-align:-3px;margin-right:6px" ')}Your video stays on your device.</strong> Nothing is uploaded. "Save to my feed" keeps the clip in this browser so it shows up first on your <a href="/watch/" style="text-decoration:underline">Watch</a> feed. Public posting opens with the HumanSocial app.</div>
      <p class="saved" id="saved" hidden>Saved. <a href="/watch/">See it on your feed &#8594;</a></p>
    </div>
    <div class="preview-phone">
      <div class="phone">
        <div class="screen">
          <div class="notch"></div>
          <video id="vid" playsinline loop muted></video>
          <video id="live" class="live" playsinline muted autoplay></video>
          <img src="/brand/mark.svg" alt="" width="84" height="84" class="pv-sticker" id="pv-sticker" hidden>
          <div class="bake" id="bake" hidden><div><strong>Applying your look</strong><span id="bake-p">0%</span><div class="bake-bar"><i id="bake-bar"></i></div></div></div>
          <div class="empty" id="empty"><div><img src="/brand/mark.svg" alt="" width="84" height="84">Your clip will appear here</div></div>
          <div class="ov">
            <div class="rail"><span>{I["heart"]}<b>0</b></span><span>{I["chat"]}<b>0</b></span><span>{I["share"]}Share</span></div>
            <div class="who"><span class="av" style="background:#8d99f8"></span><span id="pv-h">@yourname</span></div>
            <div class="cap" id="pv-c">What's happening?</div>
            <div class="snd">{I["note"]}<span>original sound</span></div>
            <div class="bar"><i id="pv-bar"></i></div>
          </div>
        </div>
      </div>
      <div class="cta-row" style="justify-content:center;margin-top:20px">
        <button type="button" class="btn btn-ghost btn-sm" id="snd" disabled>Sound off</button>
        <button type="button" class="btn btn-ghost btn-sm" id="dl" disabled>Download</button>
        <button type="button" class="btn btn-peri btn-sm" id="post" disabled>Save to my feed</button>
      </div>
    </div>
  </div>
</main>
{FOOT}
<script src="/assets/site.js?v={V}"></script>
<script src="/assets/localclips.js?v={V}"></script>
<script src="/assets/upload.js?v={V}"></script>
</body>
</html>'''

about = HEAD("About · HumanSocial","What HumanSocial is, what we're building and how this preview handles your data.","/about/") + f'''
{NAV("/about/")}
<main class="wrap" id="main" style="padding-top:64px">
  <div class="prose">
    <span class="eyebrow"><i></i>About</span>
    <h1 style="margin-top:16px;font-size:clamp(42px,6vw,72px)">Social video, <span class="hl">human</span> again.</h1>
    <p class="lede" style="margin-top:20px">Short video got big and loud. HumanSocial is for the quieter, better stuff: your friend's terrible first pancake, the sunset you stopped the car for, the song your kid made up in the bath.</p>

    <h2>What we're building</h2>
    <ul>
      <li><strong>A vertical feed of clips</strong> from the people you follow, front and center.</li>
      <li><strong>Simple capture.</strong> Record, caption and post in a few taps. You can already record and save clips to a feed on your own device in this preview.</li>
      <li><strong>Circles.</strong> Share a moment with everyone or only with the people you pick.</li>
      <li><strong>Real reactions.</strong> Likes, replies and video responses from people you know.</li>
    </ul>
    <p>Follow <a href="{X_URL}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline">@humansocialsy on X</a> for updates and launch news.</p>
    <div class="pill-row"><span class="pill">Vertical video</span><span class="pill">Circles</span><span class="pill">Replies</span><span class="pill">iOS and Android, coming</span></div>

    <h2 id="privacy">Privacy in the preview</h2>
    <p>This website is a preview. It has no accounts, no sign-up and no analytics. The clips in the feed are sample animations drawn in your browser. When you record or pick a video on the share page, it is played locally and never leaves your device. If you tap \"Save to my feed\", the clip is stored in this browser only (you can delete it from the Watch feed at any time). Likes you tap are kept only in your browser's memory and vanish when you close the tab.</p>
    <p>The site loads fonts from Google Fonts. Apart from that, it makes no third-party requests.</p>

    <h2 id="faq">Questions</h2>
    <div class="faqs"><details class="faq"><summary>What is HumanSocial?</summary><p>HumanSocial is a short-video app for real people. You share the small moments you'd actually send a friend, with your circle or with everyone.</p></details><details class="faq"><summary>Is the app out yet?</summary><p>Not yet. This website is a preview. You can watch sample clips, record your own clip and save it to a feed on your device. The iOS and Android apps are coming.</p></details><details class="faq"><summary>Does anything I record get uploaded?</summary><p>No. Clips you record or pick stay on your device. If you save one to your feed, it is stored in your browser only, and you can delete it from the Watch page.</p></details><details class="faq"><summary>What is $humanso?</summary><p>$humanso is the HumanSocial token on Solana, launched on pump.fun. You can find the contract address, live price and chart on the $humanso page.</p></details><details class="faq"><summary>How do I make sure I'm buying the right token?</summary><p>Only use the Buy buttons on this site, and check that the contract address in your wallet matches 7bRLMFnPFr6knHUbq9PhUMrXGtbf2nap97h1GUeQpump exactly. Lookalike tokens are common.</p></details><details class="faq"><summary>Where can I follow updates?</summary><p>Follow @humansocialsy on X for news and launch updates.</p></details></div>
    <script type="application/ld+json">{{"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{{"@type": "Question", "name": "What is HumanSocial?", "acceptedAnswer": {{"@type": "Answer", "text": "HumanSocial is a short-video app for real people. You share the small moments you'd actually send a friend, with your circle or with everyone."}}}}, {{"@type": "Question", "name": "Is the app out yet?", "acceptedAnswer": {{"@type": "Answer", "text": "Not yet. This website is a preview. You can watch sample clips, record your own clip and save it to a feed on your device. The iOS and Android apps are coming."}}}}, {{"@type": "Question", "name": "Does anything I record get uploaded?", "acceptedAnswer": {{"@type": "Answer", "text": "No. Clips you record or pick stay on your device. If you save one to your feed, it is stored in your browser only, and you can delete it from the Watch page."}}}}, {{"@type": "Question", "name": "What is $humanso?", "acceptedAnswer": {{"@type": "Answer", "text": "$humanso is the HumanSocial token on Solana, launched on pump.fun. You can find the contract address, live price and chart on the $humanso page."}}}}, {{"@type": "Question", "name": "How do I make sure I'm buying the right token?", "acceptedAnswer": {{"@type": "Answer", "text": "Only use the Buy buttons on this site, and check that the contract address in your wallet matches 7bRLMFnPFr6knHUbq9PhUMrXGtbf2nap97h1GUeQpump exactly. Lookalike tokens are common."}}}}, {{"@type": "Question", "name": "Where can I follow updates?", "acceptedAnswer": {{"@type": "Answer", "text": "Follow @humansocialsy on X for news and launch updates."}}}}]}}</script>

    <h2 id="brand">Brand</h2>
    <p>Meet Pal, our mascot. Use these files when you write about HumanSocial.</p>
    <div class="cards" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));margin-top:24px">
      <a class="card" href="/brand/mark.svg" download style="text-align:center"><img src="/brand/mark.svg" alt="Pal mark" width="120" height="120" style="margin:0 auto 14px"><strong>Pal mark</strong><p style="margin-top:4px">SVG</p></a>
      <a class="card" href="/brand/icon-512.png" download style="text-align:center"><img src="/brand/icon-192.png" alt="App icon" width="120" height="120" loading="lazy" style="margin:0 auto 14px;border-radius:28px"><strong>App icon</strong><p style="margin-top:4px">PNG, 512px</p></a>
      <a class="card" href="/brand/mark-1024.png" download style="text-align:center"><img src="/brand/mark.svg" alt="Pal mark large" width="120" height="120" loading="lazy" style="margin:0 auto 14px"><strong>Pal, large</strong><p style="margin-top:4px">PNG, 1024px</p></a>
    </div>
  </div>
</main>
{FOOT}
<script src="/assets/site.js?v={V}"></script>
</body>
</html>'''

humanso_page = HEAD("$humanso · HumanSocial","$humanso is the HumanSocial token on Solana. Live price, chart, contract address and how to buy.","/humanso/") + f'''
{NAV("/humanso/")}
<main class="wrap" id="main">
  <section class="tk-hero">
    <div>
      <span class="eyebrow"><i></i>The HumanSocial token</span>
      <h1 style="margin-top:16px;font-size:clamp(48px,8vw,96px)">$humanso</h1>
      <p class="lede" style="margin-top:18px">The token of HumanSocial, the video app for real people. Launched on pump.fun, on Solana.</p>
      <div class="cta-row" style="margin-top:26px">
        <a class="btn btn-peri" href="{HS_PUMP}" target="_blank" rel="noopener noreferrer">Buy on pump.fun &#8599;</a>
        <a class="btn btn-ghost" href="https://dexscreener.com/solana/{HS_CA}" target="_blank" rel="noopener noreferrer">DexScreener &#8599;</a>
        <a class="btn btn-ghost" href="https://solscan.io/token/{HS_CA}" target="_blank" rel="noopener noreferrer">Solscan &#8599;</a>
      </div>
    </div>
    <img src="/brand/mark.svg" alt="" width="320" height="320" class="tk-pal">
  </section>

  <dl class="stats big" data-stats="{HS_CA}" data-pump="{HS_PUMP}" data-more="1">
    <div><dt>Price</dt><dd>&ndash;</dd></div><div><dt>Market cap</dt><dd>&ndash;</dd></div><div><dt>24h</dt><dd>&ndash;</dd></div>
    <div><dt>Liquidity</dt><dd>&ndash;</dd></div><div><dt>24h volume</dt><dd>&ndash;</dd></div><div><dt>24h trades</dt><dd>&ndash;</dd></div>
  </dl>

  <div class="ca-box tk-ca"><span class="ca-label">Contract address</span><code>{HS_CA}</code><div class="cta-row"><button type="button" class="btn btn-ghost btn-sm" data-copy="{HS_CA}">Copy address</button><a class="btn btn-ghost btn-sm" href="https://solscan.io/token/{HS_CA}" target="_blank" rel="noopener noreferrer">Verify on Solscan &#8599;</a></div></div>

  <section class="sec" style="padding:64px 0 0">
    <div class="sec-head"><div><span class="eyebrow"><i></i>Live chart</span><h2 style="margin-top:14px">Price chart</h2></div></div>
    <div class="chart"><iframe title="$humanso chart on DexScreener" loading="lazy" src="https://dexscreener.com/solana/{HS_CA}?embed=1&amp;loadChartSettings=0&amp;trades=0&amp;tabs=0&amp;info=0&amp;chartLeftToolbar=0&amp;chartTheme=dark&amp;theme=dark&amp;chartStyle=1&amp;chartType=usd&amp;interval=15" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>
  </section>

  <section class="sec" style="padding:72px 0 0">
    <div class="sec-head"><div><span class="eyebrow"><i></i>How to buy</span><h2 style="margin-top:14px">Four steps.</h2></div></div>
    <div class="steps four">
      <div class="step"><span class="n"></span><h3>Get a Solana wallet</h3><p>Install a wallet such as Phantom or Solflare from its official site or app store. Write your recovery phrase down and never share it.</p></div>
      <div class="step"><span class="n"></span><h3>Add some SOL</h3><p>Buy SOL in the wallet or on an exchange and send it to your wallet address. Keep a little extra for network fees.</p></div>
      <div class="step"><span class="n"></span><h3>Open pump.fun</h3><p>Use the Buy button on this page so you land on the right token. Connect your wallet there.</p></div>
      <div class="step"><span class="n"></span><h3>Check, then swap</h3><p>Make sure the contract address matches the one above, choose an amount and confirm in your wallet.</p></div>
    </div>
    <p class="risk" style="margin-top:22px">$humanso is a memecoin. Its price can move fast in either direction and you can lose everything you put in. Only use money you can afford to lose. Nothing on this site is financial advice.</p>
  </section>

  <section class="sec" style="padding:72px 0 0">
    <div class="tokens">
      <article class="token"><h3>Token details</h3>
        <table class="facts"><tr><th>Name</th><td>human social</td></tr><tr><th>Ticker</th><td>$humanso</td></tr><tr><th>Chain</th><td>Solana</td></tr><tr><th>Standard</th><td>Token-2022</td></tr><tr><th>Supply</th><td>1,000,000,000</td></tr><tr><th>Decimals</th><td>6</td></tr><tr><th>Mint authority</th><td>Revoked</td></tr><tr><th>Freeze authority</th><td>Revoked</td></tr></table>
        <p style="font-size:13px">Checked on-chain on 23 Dec 2026.</p>
      </article>
      <article class="token"><h3>Also in the ecosystem</h3><p>$jellyjelly, the ecosystem token.</p>
        <dl class="stats" data-stats="{JJ_CA}" data-pump="{JJ_PUMP}"><div><dt>Price</dt><dd>&ndash;</dd></div><div><dt>Market cap</dt><dd>&ndash;</dd></div><div><dt>24h</dt><dd>&ndash;</dd></div></dl>
        <div class="cta-row"><a class="btn btn-ghost btn-sm" href="{JJ_PUMP}" target="_blank" rel="noopener noreferrer">$jellyjelly on pump.fun &#8599;</a><a class="btn btn-ghost btn-sm" href="https://jellyjelly.com/" target="_blank" rel="noopener noreferrer">jellyjelly.com &#8599;</a></div>
      </article>
    </div>
  </section>
</main>
{FOOT}
<script src="/assets/site.js?v={V}"></script>
<script src="/assets/tokens.js?v={V}"></script>
</body>
</html>'''

stake_page = HEAD("Stake $humanso · HumanSocial","Stake $humanso and earn $jellyjelly. Connect your Solana wallet, pick a lock, and track and claim your rewards on your staking dashboard.","/stake/") + f'''
{NAV("/stake/")}
<main class="wrap" id="main">
 <div id="stake" data-hs="{HS_CA}" data-jj="{JJ_CA}" data-funder="{FUNDER}" data-funder-jj="{FUNDER_JJ}" data-stake-program="{SF_STAKE_PROGRAM}" data-reward-program="{SF_REWARD_PROGRAM}">
  <section class="tk-hero">
    <div>
      <span class="eyebrow"><i></i>Staking</span>
      <h1 style="margin-top:16px;font-size:clamp(44px,7.5vw,88px)">Stake $humanso.<br>Earn $jellyjelly.</h1>
      <p class="lede" style="margin-top:18px">Lock your $humanso for a set time and collect $jellyjelly while it's staked. Lock longer to earn more. Track and claim everything from your dashboard below.</p>
      <div class="cta-row" style="margin-top:26px"><button type="button" class="btn btn-peri" data-act="connect">Connect wallet</button><a class="btn btn-ghost" href="/humanso/">Get $humanso</a></div>
      <p class="pool-state" data-pool-state>Loading the pool from Solana…</p>
    </div>
    <img src="/brand/mark.svg" alt="" width="320" height="320" class="tk-pal">
  </section>

  <dl class="stats big stake-stats">
    <div><dt>$humanso staked</dt><dd data-k="staked">&ndash;</dd></div>
    <div><dt>Reward rate</dt><dd data-k="rate">&ndash;</dd></div>
    <div><dt>Est. APR</dt><dd data-k="apr">&ndash;</dd></div>
    <div><dt>Lock period</dt><dd data-k="lock">&ndash;</dd></div>
    <div><dt>Rewards left in pool</dt><dd data-k="left">&ndash;</dd></div>
    <div><dt>Rewards wallet</dt><dd data-k="reserve">&ndash;</dd></div>
  </dl>

  <p class="stk-msg" data-msg role="status" aria-live="polite"></p>

  <section class="sec" style="padding:40px 0 0" id="stake-now">
    <div class="sec-head"><div><span class="eyebrow"><i></i>Stake</span><h2 style="margin-top:14px">Stake and see what you'd earn.</h2></div></div>
    <form class="calc">
      <label class="field"><span>$humanso to stake <em data-out="bal"></em></span><span class="amt-row"><input type="number" inputmode="decimal" min="0" step="any" value="1000000" data-in="amt"><button type="button" class="btn btn-ghost btn-sm" data-act="max" hidden>Max</button></span></label>
      <label class="field"><span>Lock for <b data-out="days">&ndash;</b> days</span><input type="range" min="1" max="30" value="30" step="1" data-in="days"></label>
      <div class="calc-out">
        <div><span>Reward weight</span><b data-out="weight">&ndash;</b></div>
        <div><span>$jellyjelly per period</span><b data-out="per">&ndash;</b></div>
        <div><span>$jellyjelly over the lock</span><b data-out="total">&ndash;</b></div>
        <div><span>Value at today's price</span><b data-out="usd">&ndash;</b></div>
      </div>
      <p class="risk" data-out="note">Estimates use the live pool settings and today's prices.</p>
      <button type="button" class="btn btn-peri stake-go" data-act="stake">Stake $humanso</button>
    </form>
  </section>

  <section class="sec dash" style="padding:56px 0 0" data-dash hidden>
    <div class="sec-head"><div><span class="eyebrow"><i></i>Your dashboard</span><h2 style="margin-top:14px">What you're earning.</h2></div><div class="cta-row"><button type="button" class="btn btn-peri btn-sm" data-act="claim-all">Claim all</button><button type="button" class="btn btn-ghost btn-sm" data-act="refresh">Refresh</button></div></div>
    <dl class="stats dash-sum">
      <div><dt>You have staked</dt><dd data-out="my-staked">&ndash;</dd></div>
      <div><dt>Ready to claim</dt><dd data-out="my-claim">&ndash;</dd></div>
      <div><dt>Claimed so far</dt><dd data-out="my-claimed">&ndash;</dd></div>
      <div><dt>$jellyjelly in wallet</dt><dd data-out="my-wallet">&ndash;</dd></div>
    </dl>
    <div class="positions" data-entries></div>
  </section>

  <section class="sec owner" style="padding:56px 0 0" data-owner hidden>
    <div class="sec-head"><div><span class="eyebrow"><i></i>Rewards wallet</span><h2 style="margin-top:14px">Pool controls.</h2></div></div>
    <p class="lede" style="max-width:none"><span data-out="owner-pool"></span> <span data-out="owner-bal"></span></p>
    <form class="calc" data-owner-create hidden>
      <label class="field"><span>Shortest lock (days)</span><input type="number" min="1" step="1" value="7" data-in="o-min"></label>
      <label class="field"><span>Longest lock (days)</span><input type="number" min="1" step="1" value="90" data-in="o-max"></label>
      <label class="field"><span>Reward weight for the longest lock (x)</span><input type="number" min="1" max="10" step="0.1" value="2" data-in="o-weight"></label>
      <label class="field"><span>Reward period (days)</span><input type="number" min="1" step="1" value="1" data-in="o-period"></label>
      <label class="field" style="grid-column:1/-1"><span>$jellyjelly paid per 1,000,000 $humanso staked, per day (at 1x)</span><input type="number" min="0" step="any" placeholder="e.g. 500" data-in="o-rate"></label>
      <p class="risk" data-out="o-apr"></p>
      <p class="risk">This sends two transactions from this wallet: one creates the stake pool, one creates the $jellyjelly reward pool. The lock range and weight can't be changed later.</p>
      <button type="button" class="btn btn-peri stake-go" data-act="create">Create the pool</button>
    </form>
    <form class="calc" data-owner-fund hidden>
      <label class="field" style="grid-column:1/-1"><span>$jellyjelly to add to the reward pool</span><input type="number" min="0" step="any" placeholder="Amount" data-in="o-fund"></label>
      <p class="risk" data-out="o-runway"></p>
      <button type="button" class="btn btn-peri stake-go" data-act="fund">Fund the reward pool</button>
    </form>
  </section>

  <div class="wdialog" data-wallet-dialog hidden role="dialog" aria-modal="true" aria-labelledby="wd-h">
    <div class="wcard"><div class="wcard-top"><h2 id="wd-h">Connect a wallet</h2><button type="button" class="btn btn-ghost btn-sm" data-act="close-wallets">Close</button></div><div class="wlist" data-wallets></div><p class="risk">HumanSocial only asks your wallet to sign the stake, claim and unstake transactions you click. Check every request in your wallet before you approve it.</p></div>
  </div>
 </div>

  <section class="sec" style="padding:72px 0 0">
    <div class="sec-head"><div><span class="eyebrow"><i></i>How it works</span><h2 style="margin-top:14px">Four steps.</h2></div></div>
    <div class="steps four">
      <div class="step"><span class="n"></span><h3>Hold $humanso</h3><p>Get $humanso in a Solana wallet such as Phantom or Solflare. Keep a little SOL for network fees.</p></div>
      <div class="step"><span class="n"></span><h3>Connect</h3><p>Tap Connect wallet. On a phone, open this page in your wallet app's browser.</p></div>
      <div class="step"><span class="n"></span><h3>Pick amount and lock</h3><p>Choose how much to stake and for how long. A longer lock gets a higher reward weight. Approve the transaction in your wallet.</p></div>
      <div class="step"><span class="n"></span><h3>Claim $jellyjelly</h3><p>Your dashboard shows what you've earned. Claim any time, and unstake when your lock ends.</p></div>
    </div>
  </section>

  <section class="sec" style="padding:72px 0 0">
    <div class="tokens">
      <article class="token"><h3>Pool details</h3>
        <table class="facts">
          <tr><th>Stake</th><td>$humanso</td></tr>
          <tr><th>Earn</th><td>$jellyjelly</td></tr>
          <tr><th>Runs on</th><td>Streamflow staking programs (Solana)</td></tr>
          <tr><th>Custody</th><td>Non-custodial. HumanSocial never holds your tokens.</td></tr>
          <tr><th>Stake pool</th><td><a data-pool-link href="https://solscan.io/account/{SF_STAKE_PROGRAM}" target="_blank" rel="noopener noreferrer"><code>&ndash;</code></a></td></tr>
          <tr><th>Rewards wallet</th><td><a href="https://solscan.io/account/{FUNDER}" target="_blank" rel="noopener noreferrer"><code>{FUNDER}</code></a></td></tr>
        </table>
        <p style="font-size:13px">The stake pool belongs to the rewards wallet above. You can also see and manage your stake on app.streamflow.finance.</p>
      </article>
      <article class="token"><h3>Programs</h3><p>Staking and rewards run on Streamflow's on-chain programs. You can look them up yourself.</p>
        <div class="ca-box"><span class="ca-label">Stake pool program</span><code>{SF_STAKE_PROGRAM}</code><button type="button" class="btn btn-ghost btn-sm" data-copy="{SF_STAKE_PROGRAM}">Copy</button></div>
        <div class="ca-box"><span class="ca-label">Reward pool program</span><code>{SF_REWARD_PROGRAM}</code><button type="button" class="btn btn-ghost btn-sm" data-copy="{SF_REWARD_PROGRAM}">Copy</button></div>
      </article>
    </div>
  </section>

  <section class="sec" style="padding:72px 0 0">
    <h2 id="stake-faq">Staking questions</h2>
    <div class="faqs">
      <details class="faq"><summary>Who holds my $humanso while it's staked?</summary><p>The Streamflow stake pool program on Solana. Your tokens go into the pool's on-chain vault and only your wallet can unstake them. HumanSocial can't move them.</p></details>
      <details class="faq"><summary>How do I see what I'm earning?</summary><p>Connect your wallet on this page. Your dashboard lists every stake with its lock date, what you've earned and are ready to claim, and what you've claimed so far.</p></details>
      <details class="faq"><summary>Where do the $jellyjelly rewards come from?</summary><p>From the HumanSocial rewards wallet listed above, which funds the reward pool. The amount left in the pool is shown live on this page. If it runs low, rewards pause until it's topped up.</p></details>
      <details class="faq"><summary>Can I unstake early?</summary><p>No. Your $humanso is locked for the period you choose when you stake. Pick a lock you're comfortable with. You can claim rewards while it's locked.</p></details>
      <details class="faq"><summary>Why does a longer lock earn more?</summary><p>The pool gives longer locks a higher reward weight, up to the pool's maximum. The stake panel shows the weight for the lock you pick.</p></details>
      <details class="faq"><summary>Are there fees?</summary><p>You pay normal Solana network fees and a small refundable deposit for the on-chain record of your stake. HumanSocial doesn't take a cut.</p></details>
      <details class="faq"><summary>Is $jellyjelly run by HumanSocial?</summary><p>No. $jellyjelly is the ecosystem token. The $jellyjelly paid out here comes from the HumanSocial rewards wallet.</p></details>
    </div>
    <p class="risk" style="margin-top:22px">Staking locks your tokens for the period you choose, and token prices can fall while they're locked. Reward rates and APR are estimates, depend on token prices and on the pool still having rewards, and are not guaranteed. Staking runs on a third-party smart contract, and smart contracts can have bugs. Nothing on this site is financial advice.</p>
  </section>
</main>
{FOOT}
<script src="/assets/site.js?v={V}"></script>
<script src="/assets/stake-app.js?v={V}" defer></script>
</body>
</html>'''

notfound = HEAD("Not found · HumanSocial","This page wandered off.","/404.html") + f'''
{NAV("")}
<main class="wrap" id="main" style="min-height:60vh;display:grid;place-items:center;text-align:center;padding:80px 0">
  <div><img src="/brand/mark.svg" alt="" width="160" height="160" style="margin:0 auto 24px"><h1 style="font-size:clamp(40px,7vw,72px)">Pal can't find that.</h1><p class="lede" style="margin:16px auto 28px">This page wandered off. Let's get you back to the good stuff.</p><a class="btn btn-peri" href="/">Back home</a></div>
</main>
{FOOT}
<script src="/assets/site.js?v={V}"></script>
</body>
</html>'''

for path, html in [("index.html",index),("watch/index.html",watch),("upload/index.html",upload),("about/index.html",about),("humanso/index.html",humanso_page),("stake/index.html",stake_page),("404.html",notfound)]:
    p=os.path.join(OUT,path); os.makedirs(os.path.dirname(p),exist_ok=True); open(p,"w").write(html)
sw=open(os.path.join(OUT,"tools","sw.template.js")).read().replace("__V__",V)
open(os.path.join(OUT,"sw.js"),"w").write(sw)
print("built")
