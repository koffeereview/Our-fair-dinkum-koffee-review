const SHEET_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRYEU8Khk3R5I879v3FcXPqhq0aCXa2ZWM1BwwJOyUitx2Boak_AFTOkwvB8qQrKIeU55NM4htFjHbI/pub?gid=0&single=true&output=csv";
function esc(s){return(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function splitCSV(line){var r=[],c="",q=false;for(var i=0;i<line.length;i++){var ch=line[i];if(ch==='"')q=!q;else if(ch===","&&!q){r.push(c.trim());c="";}else c+=ch;}r.push(c.trim());return r;}

export default async function handler(req,res){
  try{
    var response=await fetch(SHEET_URL);var text=await response.text();
    var lines=text.split("\n").filter(function(l){return l.trim();});
    var h=splitCSV(lines[0]).map(function(x){return x.trim().toLowerCase();});
    var ni=h.indexOf("name"),si=h.indexOf("suburb"),ci=h.indexOf("city"),sci=h.indexOf("score"),vi=h.indexOf("verdict");

    var total=0,totalScore=0,suburbs={},cities={},mustVisit=0,elite=0;
    var scores=[];
    for(var i=1;i<lines.length;i++){try{var p=splitCSV(lines[i]);var n=(p[ni]||"").trim();if(!n)continue;var sc=parseFloat(p[sci])||0;if(sc<=0)continue;var city=(p[ci]||"").trim().toLowerCase();var cntry=(p[h.indexOf("country")]||"").trim();if(cntry&&cntry.toLowerCase()!=="australia")continue;total++;totalScore+=sc;scores.push(sc);var sub=(p[si]||"").trim();if(sub)suburbs[sub]=true;if(city)cities[city]=true;if(sc>=7.5)mustVisit++;if(sc>=9.0)elite++;}catch(e){}}

    var suburbCount=Object.keys(suburbs).length;
    var cityCount=Object.keys(cities).length;
    var avgScore=(total>0?(totalScore/total):0).toFixed(1);
    var mvPct=total>0?Math.round(mustVisit/total*100):0;

    var title="Media & Press | Koffee Review";
    var desc="Media resource centre for Koffee Review — Australia's independent, data-driven coffee review platform. "+total+" cafes reviewed across "+suburbCount+" suburbs. Press enquiries, research reports, and brand assets.";

    res.setHeader("Content-Type","text/html; charset=utf-8");
    res.setHeader("Cache-Control","s-maxage=3600, stale-while-revalidate=600");
    res.status(200).send(`<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="robots" content="index, follow">
<link rel="canonical" href="https://koffeereview.com.au/media">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="https://koffeereview.com.au/media">
<link rel="icon" href="/logo.webp">
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"Organization","name":"Koffee Review","url":"https://koffeereview.com.au","description":"Australia's independent, data-driven coffee review platform","sameAs":["https://www.instagram.com/koffeereview/","https://www.tiktok.com/@koffeereview"]})}<\/script>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#0a0a0c;color:#f0f0f0;font-family:'DM Sans',sans-serif;-webkit-font-smoothing:antialiased;min-height:100vh}
.hero-wrap{position:relative;overflow:hidden;border-bottom:1px solid rgba(212,175,96,0.1)}
.hero-bg{position:absolute;inset:0;background:radial-gradient(ellipse 80% 60% at 50% 0%,rgba(212,175,96,0.1),transparent 70%),radial-gradient(ellipse 60% 80% at 20% 30%,rgba(184,146,46,0.06),transparent 60%),radial-gradient(ellipse 40% 50% at 80% 60%,rgba(212,175,96,0.04),transparent 50%)}
.hero-grid{position:absolute;inset:0;background-image:linear-gradient(rgba(212,175,96,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(212,175,96,0.03) 1px,transparent 1px);background-size:48px 48px;mask-image:radial-gradient(ellipse 70% 70% at 50% 40%,black 20%,transparent 80%)}
.c{max-width:760px;margin:0 auto;padding:0 20px 60px;position:relative}
.nav{display:flex;align-items:center;justify-content:space-between;padding:16px 0}
.nav-logo{display:flex;align-items:center;gap:10px;text-decoration:none}
.nav-logo img{width:34px;height:34px;border-radius:50%;border:1px solid rgba(230,192,115,0.2)}
.nav-logo span{font-family:'Bebas Neue',sans-serif;font-size:16px;letter-spacing:4px;color:#d4af60}
.nav-links a{font-size:12px;color:rgba(255,255,255,0.45);text-decoration:none;margin-left:16px}
.hero{text-align:center;padding:40px 0 48px;position:relative}
.hero-logo{width:96px;height:96px;border-radius:50%;border:2px solid rgba(212,175,96,0.3);margin:0 auto 22px;box-shadow:0 0 50px rgba(212,175,96,0.12),0 0 100px rgba(212,175,96,0.06)}
.hero-eyebrow{font-size:11px;letter-spacing:6px;color:rgba(212,175,96,0.6);margin-bottom:14px;font-weight:600}
.hero h1{font-family:'Bebas Neue',sans-serif;font-size:clamp(44px,10vw,68px);letter-spacing:5px;color:#fff;margin-bottom:10px;line-height:1}
.hero-sub{font-size:16px;color:rgba(255,255,255,0.45);max-width:520px;margin:0 auto;line-height:1.7}
.hero-line{width:60px;height:2px;background:linear-gradient(90deg,transparent,#d4af60,transparent);margin:22px auto 0}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:1px;margin:0 0 44px;border-radius:16px;overflow:hidden;background:rgba(212,175,96,0.08);border:1px solid rgba(212,175,96,0.12)}
.stat{text-align:center;padding:24px 10px;background:#0a0a0c}
.stat-n{font-family:'Bebas Neue',sans-serif;font-size:34px;color:#d4af60;line-height:1}
.stat-l{font-size:9px;letter-spacing:2.5px;color:rgba(255,255,255,0.35);margin-top:6px;font-weight:500}
@media(max-width:500px){.stats{grid-template-columns:repeat(2,1fr)}}
.section-label{font-size:11px;letter-spacing:5px;color:rgba(212,175,96,0.5);font-weight:600;margin-bottom:20px}
.divider{height:1px;background:linear-gradient(90deg,transparent,rgba(255,255,255,0.06),transparent);margin:40px 0}
.story{position:relative}
.story h2{font-family:'Bebas Neue',sans-serif;font-size:28px;letter-spacing:3px;color:#fff;margin-bottom:16px}
.story-text{font-size:15px;color:rgba(255,255,255,0.5);line-height:1.9;margin-bottom:16px}
.story-text strong{color:rgba(255,255,255,0.8);font-weight:600}
.story-pull{font-family:'Bebas Neue',sans-serif;font-size:clamp(22px,5vw,32px);letter-spacing:2px;color:#fff;line-height:1.3;padding:28px 0;border-top:1px solid rgba(212,175,96,0.12);border-bottom:1px solid rgba(212,175,96,0.12);margin:28px 0;text-align:center}
.story-pull em{color:#d4af60;font-style:normal}
.psy-card{background:linear-gradient(145deg,rgba(255,255,255,0.04),rgba(255,255,255,0.01));border:1px solid rgba(255,255,255,0.08);border-radius:20px;padding:32px 28px;margin-bottom:16px;position:relative;overflow:hidden}
.psy-card::before{content:"";position:absolute;top:-1px;left:28px;right:28px;height:1px;background:linear-gradient(90deg,transparent,rgba(212,175,96,0.2),transparent)}
.psy-card-head{display:flex;align-items:center;gap:14px;margin-bottom:14px}
.psy-icon{width:44px;height:44px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0}
.psy-title{font-family:'Bebas Neue',sans-serif;font-size:20px;letter-spacing:2px;color:#fff}
.psy-body{font-size:14px;color:rgba(255,255,255,0.45);line-height:1.8}
.psy-body strong{color:rgba(255,255,255,0.7);font-weight:600}
.psy-highlight{display:inline-block;color:#d4af60;font-weight:600}
.report-card{display:block;background:linear-gradient(145deg,rgba(255,255,255,0.04),rgba(255,255,255,0.01));border:1px solid rgba(255,255,255,0.08);border-radius:20px;padding:28px 24px;margin-bottom:12px;text-decoration:none;color:inherit;transition:all 0.25s;position:relative;overflow:hidden}
.report-card:hover{border-color:rgba(212,175,96,0.3);background:linear-gradient(145deg,rgba(255,255,255,0.06),rgba(255,255,255,0.02));transform:translateY(-2px);box-shadow:0 8px 30px rgba(0,0,0,0.3)}
.report-card::before{content:"";position:absolute;top:-1px;left:24px;right:24px;height:1px;background:linear-gradient(90deg,transparent,rgba(212,175,96,0.15),transparent)}
.rc-head{display:flex;align-items:center;gap:14px;margin-bottom:10px}
.rc-icon{width:40px;height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0}
.rc-title{font-family:'Bebas Neue',sans-serif;font-size:18px;letter-spacing:2px;color:#fff;flex:1}
.rc-desc{font-size:13px;color:rgba(255,255,255,0.4);line-height:1.6}
.rc-arrow{position:absolute;right:24px;top:50%;transform:translateY(-50%);font-size:18px;color:rgba(255,255,255,0.1);transition:all 0.25s}
.report-card:hover .rc-arrow{color:rgba(212,175,96,0.4);transform:translateY(-50%) translateX(3px)}
.method-block{background:linear-gradient(145deg,rgba(255,255,255,0.03),rgba(255,255,255,0.01));border:1px solid rgba(255,255,255,0.06);border-radius:20px;padding:28px;margin-bottom:16px}
.method-block h3{font-family:'Bebas Neue',sans-serif;font-size:18px;letter-spacing:2px;color:#fff;margin-bottom:12px}
.method-block p{font-size:14px;color:rgba(255,255,255,0.45);line-height:1.8}
.method-steps{list-style:none;margin-top:16px;counter-reset:step}
.method-steps li{font-size:14px;color:rgba(255,255,255,0.5);padding:10px 0 10px 36px;position:relative;border-bottom:1px solid rgba(255,255,255,0.04);counter-increment:step}
.method-steps li:last-child{border-bottom:none}
.method-steps li::before{content:counter(step);position:absolute;left:0;top:10px;width:24px;height:24px;border-radius:50%;background:rgba(212,175,96,0.1);border:1px solid rgba(212,175,96,0.2);color:#d4af60;font-family:'Bebas Neue',sans-serif;font-size:14px;display:flex;align-items:center;justify-content:center}
.method-steps li strong{color:rgba(255,255,255,0.75);font-weight:600}
.asset-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px}
.asset-card{background:linear-gradient(145deg,rgba(255,255,255,0.04),rgba(255,255,255,0.01));border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:24px;text-align:center}
.asset-card img{width:64px;height:64px;border-radius:50%;margin-bottom:12px}
.asset-label{font-family:'Bebas Neue',sans-serif;font-size:14px;letter-spacing:2px;color:#fff;margin-bottom:4px}
.asset-sub{font-size:11px;color:rgba(255,255,255,0.35)}
.contact-card{background:linear-gradient(145deg,rgba(212,175,96,0.06),rgba(212,175,96,0.02));border:1px solid rgba(212,175,96,0.15);border-radius:20px;padding:32px;text-align:center;position:relative;overflow:hidden}
.contact-card::before{content:"";position:absolute;top:-1px;left:32px;right:32px;height:1px;background:linear-gradient(90deg,transparent,rgba(212,175,96,0.3),transparent)}
.contact-card h3{font-family:'Bebas Neue',sans-serif;font-size:22px;letter-spacing:3px;color:#fff;margin-bottom:8px}
.contact-card p{font-size:14px;color:rgba(255,255,255,0.45);line-height:1.7;margin-bottom:16px}
.contact-email{display:inline-block;font-family:'Bebas Neue',sans-serif;font-size:20px;letter-spacing:2px;color:#d4af60;text-decoration:none;padding:12px 32px;border:1px solid rgba(212,175,96,0.3);border-radius:12px;transition:all 0.2s}
.contact-email:hover{background:rgba(212,175,96,0.08);border-color:rgba(212,175,96,0.5)}
.cite{background:rgba(212,175,96,0.04);border:1px solid rgba(212,175,96,0.12);border-radius:16px;padding:22px;margin-top:28px}
.cite-label{font-size:10px;letter-spacing:3px;color:rgba(212,175,96,0.5);font-weight:600;margin-bottom:8px}
.cite-text{font-size:12px;color:rgba(255,255,255,0.45);line-height:1.6;font-family:monospace;word-break:break-all}
.ft{margin-top:40px;padding:20px 0;border-top:1px solid rgba(255,255,255,0.04);text-align:center;font-size:11px;color:rgba(255,255,255,0.25)}
.ft a{color:rgba(255,255,255,0.4);text-decoration:none;margin:0 10px}
@media(max-width:500px){.asset-grid{grid-template-columns:1fr}}
</style></head><body>
<div class="hero-wrap">
<div class="hero-bg"></div>
<div class="hero-grid"></div>
<div class="c">
<nav class="nav"><a href="/" class="nav-logo"><img src="/logo.webp" alt="KR"><span>KOFFEE REVIEW</span></a><div class="nav-links"><a href="/intelligence">Intelligence</a><a href="/explore">Explore</a></div></nav>
<div class="hero">
<img src="/logo.webp" alt="Koffee Review" class="hero-logo">
<div class="hero-eyebrow">PRESS &amp; MEDIA</div>
<h1>MEDIA CENTRE</h1>
<p class="hero-sub">Everything journalists, researchers, and media professionals need to know about Australia’s independent coffee review platform.</p>
<div class="hero-line"></div>
</div>
</div>
</div>
<div class="c">

<div class="stats">
<div class="stat"><div class="stat-n">${total}</div><div class="stat-l">CAFES REVIEWED</div></div>
<div class="stat"><div class="stat-n">${suburbCount}</div><div class="stat-l">SUBURBS COVERED</div></div>
<div class="stat"><div class="stat-n">${cityCount}</div><div class="stat-l">CITIES</div></div>
<div class="stat"><div class="stat-n">${avgScore}</div><div class="stat-l">AVG SCORE /10</div></div>
</div>

<!-- THE STORY -->
<div class="story">
<div class="section-label">THE STORY</div>
<h2>WHY KOFFEE REVIEW EXISTS</h2>
<p class="story-text">Most coffee reviews in Australia are broken. <strong>Google’s 5-star system conflates parking with pour quality.</strong> Instagram influencers trade positive coverage for free meals. Food blogs pad their reviews with atmosphere and aesthetics. None of them tell you whether the espresso is worth drinking.</p>
<p class="story-text">Koffee Review was built to fix that. One latte. One double shot espresso. Same order at every single cafe. No sponsorships. No free coffees. No paid placements. <strong>Every coffee is paid for out of pocket. Every score is earned.</strong></p>
<p class="story-text">The result is the largest controlled coffee quality dataset in Australia — ${total} cafes tested under identical conditions, producing data that’s consistent, comparable, and impossible to buy.</p>

<div class="story-pull">WE DON’T REVIEW CAFES.<br><em>WE TEST THEM.</em></div>
</div>

<div class="divider"></div>

<!-- PSYCHOLOGY OF OUR METHOD -->
<div class="section-label">THE PSYCHOLOGY BEHIND THE SYSTEM</div>

<div class="psy-card">
<div class="psy-card-head">
<div class="psy-icon" style="background:rgba(248,113,113,0.08);border:1px solid rgba(248,113,113,0.15)">🧠</div>
<div class="psy-title">ELIMINATING ANCHORING BIAS</div>
</div>
<p class="psy-body">In psychology, <strong>anchoring bias</strong> means the first piece of information you see disproportionately influences your judgment. Google reviews exploit this — you see 4.8 stars before you walk in, and your brain is already primed to agree. Our reviewers arrive with no prior exposure to a cafe’s public ratings. The score comes from what’s in the cup, <span class="psy-highlight">not what’s on the screen.</span></p>
</div>

<div class="psy-card">
<div class="psy-card-head">
<div class="psy-icon" style="background:rgba(74,222,128,0.08);border:1px solid rgba(74,222,128,0.15)">🔄</div>
<div class="psy-title">CONTROLLING THE HALO EFFECT</div>
</div>
<p class="psy-body">The <strong>halo effect</strong> causes one positive trait (beautiful interior, friendly staff) to inflate your perception of everything else — including taste. Traditional reviews blend these into one score. We deliberately test only what matters: <span class="psy-highlight">extraction quality, milk technique, bean freshness.</span> A hole-in-the-wall with plastic chairs that pulls a perfect shot will outscore a designer cafe with bad extraction. Every time.</p>
</div>

<div class="psy-card">
<div class="psy-card-head">
<div class="psy-icon" style="background:rgba(96,165,250,0.08);border:1px solid rgba(96,165,250,0.15)">⚖️</div>
<div class="psy-title">DEFEATING RECIPROCITY BIAS</div>
</div>
<p class="psy-body"><strong>Reciprocity bias</strong> is the psychological pressure to return a favour. When a cafe gives an influencer a free coffee, the brain produces an unconscious obligation to review favourably. This is why sponsored reviews are psychologically unreliable — the reviewer’s judgment was compromised before the first sip. <span class="psy-highlight">We pay for every coffee. No gifts. No obligation. No bias.</span></p>
</div>

<div class="psy-card">
<div class="psy-card-head">
<div class="psy-icon" style="background:rgba(251,191,36,0.08);border:1px solid rgba(251,191,36,0.15)">📊</div>
<div class="psy-title">DUAL-MEASURE TESTING</div>
</div>
<p class="psy-body">In research methodology, a <strong>single-measure test</strong> is inherently less reliable than a dual-measure test. That’s why we order two drinks at every cafe: a latte tests milk technique (can the barista steam properly?) and a double-shot espresso tests the coffee itself (extraction, freshness, grind). <span class="psy-highlight">Together, they eliminate single-measure bias</span> and give a complete picture of a cafe’s actual capability.</p>
</div>

<div class="psy-card">
<div class="psy-card-head">
<div class="psy-icon" style="background:rgba(192,132,252,0.08);border:1px solid rgba(192,132,252,0.15)">🔒</div>
<div class="psy-title">LOCKED PROTOCOL = INTERNAL CONSISTENCY</div>
</div>
<p class="psy-body"><strong>Internal consistency</strong> in psychometrics means a test produces reliable results regardless of when or where it’s administered. Our protocol is locked: same order, same scoring criteria, same process at every cafe. A 7.5 in Brisbane means the same as a 7.5 in Melbourne, the same as a 7.5 in Ipswich. <span class="psy-highlight">${total} tests. One protocol. Zero variation.</span></p>
</div>

<div class="divider"></div>

<!-- RESEARCH REPORTS -->
<div class="section-label">RESEARCH PUBLICATIONS</div>

<a href="/price-index" class="report-card">
<div class="rc-head">
<div class="rc-icon" style="background:rgba(212,175,96,0.08);border:1px solid rgba(212,175,96,0.15)">💰</div>
<div class="rc-title">BRISBANE COFFEE PRICE INDEX</div>
</div>
<div class="rc-desc">Price tier distribution, quality-per-dollar analysis, and suburb-level pricing. Updated live.</div>
<div class="rc-arrow">→</div>
</a>

<a href="/suburb-rankings" class="report-card">
<div class="rc-head">
<div class="rc-icon" style="background:rgba(74,222,128,0.08);border:1px solid rgba(74,222,128,0.15)">🏙️</div>
<div class="rc-title">SUBURB QUALITY RANKINGS</div>
</div>
<div class="rc-desc">${suburbCount} suburbs ranked by average score, consistency, density, and must-visit rate.</div>
<div class="rc-arrow">→</div>
</a>

<a href="/indie-vs-chain" class="report-card">
<div class="rc-head">
<div class="rc-icon" style="background:rgba(248,113,113,0.08);border:1px solid rgba(248,113,113,0.15)">⚔️</div>
<div class="rc-title">INDEPENDENT VS CHAIN ANALYSIS</div>
</div>
<div class="rc-desc">Score comparisons, price analysis, and the data behind Australia’s indie-vs-chain debate.</div>
<div class="rc-arrow">→</div>
</a>

<a href="/roaster-rankings" class="report-card">
<div class="rc-head">
<div class="rc-icon" style="background:rgba(45,212,191,0.08);border:1px solid rgba(45,212,191,0.15)">☕</div>
<div class="rc-title">ROASTER PERFORMANCE RANKINGS</div>
</div>
<div class="rc-desc">Which roasters produce the highest-scoring cafes? Quality, consistency, and reach.</div>
<div class="rc-arrow">→</div>
</a>

<a href="/intelligence" class="report-card">
<div class="rc-head">
<div class="rc-icon" style="background:rgba(212,175,96,0.06);border:1px solid rgba(212,175,96,0.12)">📚</div>
<div class="rc-title">ALL RESEARCH → KOFFEE INTELLIGENCE HUB</div>
</div>
<div class="rc-desc">Full index of all reports, blog deep-dives, and research methodology.</div>
<div class="rc-arrow">→</div>
</a>

<div class="divider"></div>

<!-- METHODOLOGY -->
<div class="section-label">METHODOLOGY</div>

<div class="method-block">
<h3>HOW WE SCORE</h3>
<p>Every cafe receives the same controlled test. No advance notice. No special treatment. No exceptions.</p>
<ol class="method-steps">
<li><strong>Arrive anonymously.</strong> No cafe knows we are reviewing. No bookings under a brand name. We walk in like any customer.</li>
<li><strong>Order one latte and one double shot espresso.</strong> Same drinks, same size, every single time. This is locked — no substitutions, no specials, no seasonal orders.</li>
<li><strong>Pay full price.</strong> No freebies, no discounts, no sponsorships. Every coffee is paid for out of pocket.</li>
<li><strong>Score on a 10-point scale.</strong> Covers extraction quality, crema, body, milk texture, temperature, balance, and overall impression.</li>
<li><strong>Publish with full tasting notes.</strong> Every review includes specific observations about what happened in the cup — not vague adjectives.</li>
</ol>
</div>

<div class="method-block">
<h3>WHAT THE SCORES MEAN</h3>
<p>9.0+ — <strong>Elite.</strong> Destination-worthy coffee. Exceptional in every dimension.<br>
8.0–8.9 — <strong>Great.</strong> Worth going out of your way for. Consistent excellence.<br>
7.5–7.9 — <strong>Must Visit.</strong> Genuinely good coffee you’ll think about after leaving.<br>
6.5–7.4 — <strong>Solid to Decent.</strong> Reliable but unremarkable.<br>
Below 6.5 — <strong>Below standard.</strong> Better options are likely nearby.</p>
<p style="margin-top:14px">Currently, <strong>${mvPct}% of cafes</strong> score 7.5+ (Must Visit) and <strong>${elite} cafes</strong> have reached Elite status (9.0+).</p>
</div>

<div class="divider"></div>

<!-- BRAND ASSETS -->
<div class="section-label">BRAND ASSETS</div>

<div class="asset-grid">
<div class="asset-card">
<img src="/logo.webp" alt="Koffee Review Logo — Dark Background" style="border:2px solid rgba(212,175,96,0.2)">
<div class="asset-label">LOGO — DARK</div>
<div class="asset-sub">For use on dark backgrounds</div>
</div>
<div class="asset-card" style="background:#f5f5f5;border-color:rgba(0,0,0,0.08)">
<img src="/logo.webp" alt="Koffee Review Logo — Light Background" style="border:2px solid rgba(0,0,0,0.08)">
<div class="asset-label" style="color:#111">LOGO — LIGHT</div>
<div class="asset-sub" style="color:rgba(0,0,0,0.4)">For use on light backgrounds</div>
</div>
</div>

<div class="method-block">
<h3>BRAND GUIDELINES</h3>
<p><strong>Name:</strong> Koffee Review (not "Koffee Reviews" or "The Koffee Review")<br>
<strong>Full name:</strong> Our Fair Dinkum Koffee Review<br>
<strong>Tagline:</strong> One latte. One double shot. No exceptions.<br>
<strong>Primary colour:</strong> Gold #D4AF60<br>
<strong>Typeface:</strong> Bebas Neue (headings), DM Sans (body)<br>
<strong>Founded:</strong> 2024, Brisbane, Australia<br>
<strong>Coverage:</strong> ${cityCount} cities, ${suburbCount} suburbs across Australia</p>
</div>

<div class="divider"></div>

<!-- QUICK FACTS FOR JOURNALISTS -->
<div class="section-label">QUICK FACTS FOR JOURNALISTS</div>

<div class="psy-card">
<p class="psy-body" style="font-size:15px;line-height:2">
• <strong>${total} cafes</strong> reviewed under identical controlled conditions<br>
• <strong>${suburbCount} suburbs</strong> across <strong>${cityCount} cities</strong> in Australia<br>
• <strong>Zero sponsorships</strong> — every coffee paid for out of pocket<br>
• <strong>Locked protocol</strong> — same order at every cafe since day one<br>
• <strong>${mvPct}%</strong> of cafes score 7.5+ (Must Visit threshold)<br>
• <strong>${elite} cafes</strong> have reached Elite status (9.0+/10)<br>
• <strong>4–5 new cafes</strong> reviewed every week<br>
• <strong>Original research</strong> published monthly via Koffee Intelligence<br>
• Scoring methodology informed by <strong>psychometric principles</strong> — internal consistency, dual-measure testing, bias elimination
</p>
</div>

<div class="divider"></div>

<!-- MEDIA ENQUIRIES -->
<div class="section-label">MEDIA ENQUIRIES</div>

<div class="contact-card">
<h3>GET IN TOUCH</h3>
<p>For media enquiries, interview requests, data licensing, or research collaboration, contact us directly. We respond to all genuine media requests within 24 hours.</p>
<a href="mailto:koffeereview@gmail.com" class="contact-email">KOFFEEREVIEW@GMAIL.COM</a>
<p style="margin-top:16px;font-size:12px;color:rgba(255,255,255,0.3)">For general questions and cafe suggestions, visit <a href="/" style="color:rgba(212,175,96,0.5);text-decoration:none">koffeereview.com.au</a></p>
</div>

<!-- CITATION -->
<div class="cite">
<div class="cite-label">HOW TO CITE US</div>
<div class="cite-text">Koffee Review (2026). [Report or Review Title]. koffeereview.com.au/[page]. Accessed [date]. Based on ${total} independent cafe reviews across ${suburbCount} suburbs.</div>
</div>

<footer class="ft"><a href="/">Home</a><a href="/intelligence">Intelligence</a><a href="/explore">Explore</a><a href="/leaderboard">Leaderboard</a><a href="/blog">Blog</a></footer>
</div></body></html>`);
  }catch(e){res.status(500).send("Error: "+(e.message||"unknown"));}
}
