const SHEET_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRYEU8Khk3R5I879v3FcXPqhq0aCXa2ZWM1BwwJOyUitx2Boak_AFTOkwvB8qQrKIeU55NM4htFjHbI/pub?gid=0&single=true&output=csv";
function esc(s){return(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function splitCSV(line){var r=[],c="",q=false;for(var i=0;i<line.length;i++){var ch=line[i];if(ch==='"')q=!q;else if(ch===","&&!q){r.push(c.trim());c="";}else c+=ch;}r.push(c.trim());return r;}

export default async function handler(req,res){
  try{
    var response=await fetch(SHEET_URL);var text=await response.text();
    var lines=text.split("\n").filter(function(l){return l.trim();});
    var h=splitCSV(lines[0]).map(function(x){return x.trim().toLowerCase();});
    var ni=h.indexOf("name"),si=h.indexOf("suburb"),ci=h.indexOf("city"),sci=h.indexOf("score"),pi=h.indexOf("price");
    var total=0,withPrice=0,totalScore=0,suburbs={};
    for(var i=1;i<lines.length;i++){try{var p=splitCSV(lines[i]);var n=(p[ni]||"").trim();if(!n)continue;var sc=parseFloat(p[sci])||0;if(sc<=0)continue;var city=(p[ci]||"").trim().toLowerCase();var cntry=(p[h.indexOf("country")]||"").trim();if(cntry&&cntry.toLowerCase()!=="australia")continue;total++;totalScore+=sc;var sub=(p[si]||"").trim();if(sub&&!suburbs[sub])suburbs[sub]=true;var priceRaw=(p[pi]||"").trim();var price=(priceRaw.match(/\$/g)||[]).length||0;if(price>0)withPrice++;}catch(e){}}
    var suburbCount=Object.keys(suburbs).length;
    var avgScore=(total>0?(totalScore/total):0).toFixed(1);

    var title="Koffee Intelligence | Original Coffee Research Australia";
    var desc="Independent coffee research powered by "+total+" cafe reviews across "+suburbCount+" suburbs. Price indices, suburb rankings, and independent-vs-chain analysis.";

    res.setHeader("Content-Type","text/html; charset=utf-8");
    res.setHeader("Cache-Control","s-maxage=3600, stale-while-revalidate=600");
    res.status(200).send(`<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="robots" content="index, follow">
<link rel="canonical" href="https://koffeereview.com.au/intelligence">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="https://koffeereview.com.au/intelligence">
<link rel="icon" href="/logo.webp">
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"ResearchOrganization","name":"Koffee Review Intelligence","url":"https://koffeereview.com.au/intelligence","description":desc,"parentOrganization":{"@type":"Organization","name":"Koffee Review","url":"https://koffeereview.com.au"}})}<\/script>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#0a0a0c;color:#f0f0f0;font-family:'DM Sans',sans-serif;-webkit-font-smoothing:antialiased;min-height:100vh}
.hero-wrap{position:relative;overflow:hidden;border-bottom:1px solid rgba(212,175,96,0.1)}
.hero-bg{position:absolute;inset:0;background:radial-gradient(ellipse 80% 60% at 50% 0%,rgba(212,175,96,0.08),transparent 70%),radial-gradient(ellipse 50% 80% at 80% 20%,rgba(184,146,46,0.05),transparent 60%)}
.hero-grid{position:absolute;inset:0;background-image:linear-gradient(rgba(212,175,96,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(212,175,96,0.03) 1px,transparent 1px);background-size:48px 48px;mask-image:radial-gradient(ellipse 70% 70% at 50% 40%,black 20%,transparent 80%)}
.c{max-width:760px;margin:0 auto;padding:0 20px 60px;position:relative}
.nav{display:flex;align-items:center;justify-content:space-between;padding:16px 0}
.nav-logo{display:flex;align-items:center;gap:10px;text-decoration:none}
.nav-logo img{width:34px;height:34px;border-radius:50%;border:1px solid rgba(230,192,115,0.2)}
.nav-logo span{font-family:'Bebas Neue',sans-serif;font-size:16px;letter-spacing:4px;color:#d4af60}
.nav-links a{font-size:12px;color:rgba(255,255,255,0.45);text-decoration:none;margin-left:16px}
.hero{text-align:center;padding:40px 0 48px;position:relative}
.hero-logo{width:80px;height:80px;border-radius:50%;border:2px solid rgba(212,175,96,0.25);margin:0 auto 20px;box-shadow:0 0 40px rgba(212,175,96,0.1),0 0 80px rgba(212,175,96,0.05)}
.hero-eyebrow{font-size:11px;letter-spacing:6px;color:rgba(212,175,96,0.6);margin-bottom:14px;font-weight:600}
.hero h1{font-family:'Bebas Neue',sans-serif;font-size:clamp(40px,10vw,64px);letter-spacing:5px;color:#fff;margin-bottom:10px;line-height:1}
.hero-sub{font-size:16px;color:rgba(255,255,255,0.45);max-width:500px;margin:0 auto;line-height:1.7}
.hero-line{width:60px;height:2px;background:linear-gradient(90deg,transparent,#d4af60,transparent);margin:20px auto 0}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:1px;margin:0 0 40px;border-radius:16px;overflow:hidden;background:rgba(212,175,96,0.08);border:1px solid rgba(212,175,96,0.12)}
.stat{text-align:center;padding:22px 12px;background:#0a0a0c}
.stat-n{font-family:'Bebas Neue',sans-serif;font-size:34px;color:#d4af60;line-height:1}
.stat-l{font-size:9px;letter-spacing:2.5px;color:rgba(255,255,255,0.35);margin-top:6px;font-weight:500}
.section-label{font-size:11px;letter-spacing:5px;color:rgba(212,175,96,0.5);font-weight:600;margin-bottom:18px}
.report-card{display:block;background:linear-gradient(145deg,rgba(255,255,255,0.04),rgba(255,255,255,0.01));border:1px solid rgba(255,255,255,0.08);border-radius:20px;padding:32px 28px;margin-bottom:16px;text-decoration:none;color:inherit;transition:all 0.25s;position:relative;overflow:hidden}
.report-card:hover{border-color:rgba(212,175,96,0.3);background:linear-gradient(145deg,rgba(255,255,255,0.06),rgba(255,255,255,0.02));transform:translateY(-3px);box-shadow:0 12px 40px rgba(0,0,0,0.3)}
.report-card::before{content:"";position:absolute;top:-1px;left:28px;right:28px;height:1px;background:linear-gradient(90deg,transparent,rgba(212,175,96,0.2),transparent)}
.rc-head{display:flex;align-items:center;gap:16px;margin-bottom:14px}
.rc-icon{width:48px;height:48px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:24px;flex-shrink:0}
.rc-titles{flex:1}
.rc-title{font-family:'Bebas Neue',sans-serif;font-size:22px;letter-spacing:2px;color:#fff;line-height:1.1}
.rc-year{font-size:10px;letter-spacing:2px;color:rgba(212,175,96,0.5);font-weight:600;margin-top:2px}
.rc-desc{font-size:13px;color:rgba(255,255,255,0.45);line-height:1.7;margin-bottom:16px}
.rc-tags{display:flex;flex-wrap:wrap;gap:6px}
.rc-tag{font-size:10px;padding:5px 12px;border-radius:20px;background:rgba(212,175,96,0.06);border:1px solid rgba(212,175,96,0.12);color:rgba(212,175,96,0.6);font-weight:500;letter-spacing:0.5px}
.rc-arrow{position:absolute;right:28px;top:50%;transform:translateY(-50%);font-size:20px;color:rgba(255,255,255,0.1);transition:all 0.25s}
.report-card:hover .rc-arrow{color:rgba(212,175,96,0.4);transform:translateY(-50%) translateX(4px)}
.divider{height:1px;background:linear-gradient(90deg,transparent,rgba(255,255,255,0.06),transparent);margin:36px 0}
.blog-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:28px}
.blog-link{display:block;padding:16px 18px;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:14px;text-decoration:none;transition:all 0.2s}
.blog-link:hover{border-color:rgba(212,175,96,0.2);background:rgba(255,255,255,0.04)}
.blog-link-t{font-size:13px;font-weight:600;color:#fff;margin-bottom:5px;line-height:1.3}
.blog-link-l{font-size:10px;letter-spacing:1px;color:rgba(212,175,96,0.4);font-weight:500}
.method{background:linear-gradient(145deg,rgba(255,255,255,0.03),rgba(255,255,255,0.01));border:1px solid rgba(255,255,255,0.06);border-radius:20px;padding:28px;margin-top:8px}
.method h2{font-family:'Bebas Neue',sans-serif;font-size:18px;letter-spacing:2px;color:#fff;margin-bottom:14px}
.method p{font-size:13px;color:rgba(255,255,255,0.4);line-height:1.8}
.method-list{list-style:none;margin-top:14px}
.method-list li{font-size:13px;color:rgba(255,255,255,0.45);padding:7px 0;padding-left:18px;position:relative}
.method-list li::before{content:"•";position:absolute;left:0;color:#d4af60}
.cite{background:rgba(212,175,96,0.04);border:1px solid rgba(212,175,96,0.12);border-radius:16px;padding:22px;margin-top:24px}
.cite-label{font-size:10px;letter-spacing:3px;color:rgba(212,175,96,0.5);font-weight:600;margin-bottom:8px}
.cite-text{font-size:12px;color:rgba(255,255,255,0.5);line-height:1.6;font-family:monospace;word-break:break-all}
.ft{margin-top:40px;padding:20px 0;border-top:1px solid rgba(255,255,255,0.04);text-align:center;font-size:11px;color:rgba(255,255,255,0.25)}
.ft a{color:rgba(255,255,255,0.4);text-decoration:none;margin:0 10px}
@media(max-width:500px){.blog-grid{grid-template-columns:1fr}.rc-head{flex-direction:column;align-items:flex-start;gap:10px}}
</style></head><body>
<div class="hero-wrap">
<div class="hero-bg"></div>
<div class="hero-grid"></div>
<div class="c">
<nav class="nav"><a href="/" class="nav-logo"><img src="/logo.webp" alt="KR"><span>KOFFEE REVIEW</span></a><div class="nav-links"><a href="/explore">Explore</a><a href="/leaderboard">Leaderboard</a></div></nav>
<div class="hero">
<img src="/logo.webp" alt="Koffee Review" class="hero-logo">
<div class="hero-eyebrow">ORIGINAL RESEARCH</div>
<h1>KOFFEE INTELLIGENCE</h1>
<p class="hero-sub">Independent, data-driven insights into Australian coffee culture. Every number backed by real reviews. No sponsorships. No ads. Just data.</p>
<div class="hero-line"></div>
</div>
</div>
</div>
<div class="c">
<div class="stats">
<div class="stat"><div class="stat-n">${total}</div><div class="stat-l">CAFES REVIEWED</div></div>
<div class="stat"><div class="stat-n">${suburbCount}</div><div class="stat-l">SUBURBS COVERED</div></div>
<div class="stat"><div class="stat-n">${avgScore}</div><div class="stat-l">AVG SCORE /10</div></div>
</div>

<div class="section-label">RESEARCH REPORTS</div>

<a href="/price-index" class="report-card">
<div class="rc-head">
<div class="rc-icon" style="background:rgba(212,175,96,0.08);border:1px solid rgba(212,175,96,0.15)">💰</div>
<div class="rc-titles"><div class="rc-title">BRISBANE COFFEE PRICE INDEX</div><div class="rc-year">2026 · LIVE DATA</div></div>
</div>
<div class="rc-desc">What does a good coffee actually cost? Price tier distribution, quality-per-dollar analysis, and suburb-level pricing across ${withPrice}+ cafes with price data.</div>
<div class="rc-tags"><span class="rc-tag">Price Analysis</span><span class="rc-tag">Value Rankings</span><span class="rc-tag">Suburb Data</span></div>
<div class="rc-arrow">→</div>
</a>

<a href="/suburb-rankings" class="report-card">
<div class="rc-head">
<div class="rc-icon" style="background:rgba(74,222,128,0.08);border:1px solid rgba(74,222,128,0.15)">🏙️</div>
<div class="rc-titles"><div class="rc-title">SUBURB QUALITY RANKINGS</div><div class="rc-year">2026 · LIVE DATA</div></div>
</div>
<div class="rc-desc">Which suburbs serve the best coffee? Average scores, cafe density, and quality rankings across ${suburbCount} suburbs. Find where the real quality clusters are.</div>
<div class="rc-tags"><span class="rc-tag">Suburb Rankings</span><span class="rc-tag">Quality Clusters</span><span class="rc-tag">Density Map</span></div>
<div class="rc-arrow">→</div>
</a>

<a href="/indie-vs-chain" class="report-card">
<div class="rc-head">
<div class="rc-icon" style="background:rgba(248,113,113,0.08);border:1px solid rgba(248,113,113,0.15)">⚔️</div>
<div class="rc-titles"><div class="rc-title">INDEPENDENT VS CHAIN</div><div class="rc-year">2026 · LIVE DATA</div></div>
</div>
<div class="rc-desc">Do independent cafes actually serve better coffee than chains? Score comparisons, price analysis, and the data behind the debate.</div>
<div class="rc-tags"><span class="rc-tag">Independent</span><span class="rc-tag">Chain Analysis</span><span class="rc-tag">Score Comparison</span></div>
<div class="rc-arrow">→</div>
</a>

<a href="/roaster-rankings" class="report-card">
<div class="rc-head">
<div class="rc-icon" style="background:rgba(45,212,191,0.08);border:1px solid rgba(45,212,191,0.15)">☕</div>
<div class="rc-titles"><div class="rc-title">ROASTER PERFORMANCE RANKINGS</div><div class="rc-year">2026 · LIVE DATA</div></div>
</div>
<div class="rc-desc">Which coffee roasters produce the highest-scoring cafes? Average scores, consistency, reach, and must-visit rates across every roaster in our database.</div>
<div class="rc-tags"><span class="rc-tag">Roaster Data</span><span class="rc-tag">Bean Quality</span><span class="rc-tag">Consistency</span></div>
<div class="rc-arrow">→</div>
</a>

<div class="divider"></div>

<div class="section-label">DEEP DIVES FROM THE BLOG</div>
<div class="blog-grid">
<a href="/blog/what-600-reviews-taught-us" class="blog-link">
<div class="blog-link-t">What 600+ Reviews Taught Us</div>
<div class="blog-link-l">DATA INSIGHTS</div>
</a>
<a href="/blog/starbucks-vs-independent-brisbane" class="blog-link">
<div class="blog-link-t">Starbucks vs Independent Brisbane</div>
<div class="blog-link-l">CHAIN ANALYSIS</div>
</a>
<a href="/blog/chain-vs-independent-coffee" class="blog-link">
<div class="blog-link-t">Chain vs Independent Coffee</div>
<div class="blog-link-l">CHAIN ANALYSIS</div>
</a>
<a href="/blog/roaster-rankings-best-cafes" class="blog-link">
<div class="blog-link-t">Roaster Rankings: Best Cafes</div>
<div class="blog-link-l">ROASTER DATA</div>
</a>
<a href="/blog/why-most-cafes-score-6" class="blog-link">
<div class="blog-link-t">Why Most Cafes Score 6</div>
<div class="blog-link-l">SCORING ANALYSIS</div>
</a>
<a href="/blog/science-behind-every-score" class="blog-link">
<div class="blog-link-t">The Science Behind Every Score</div>
<div class="blog-link-l">METHODOLOGY</div>
</a>
<a href="/blog/400-cafes-reviewed-what-the-data-says" class="blog-link">
<div class="blog-link-t">400 Cafes: What The Data Says</div>
<div class="blog-link-l">DATA INSIGHTS</div>
</a>
<a href="/blog/coffee-franchises-ranked" class="blog-link">
<div class="blog-link-t">Coffee Franchises Ranked</div>
<div class="blog-link-l">CHAIN ANALYSIS</div>
</a>
</div>

<div class="divider"></div>

<div class="method">
<h2>METHODOLOGY</h2>
<p>All Koffee Intelligence reports are generated from our live review database. Every cafe is visited anonymously, pays full price, and is scored on a consistent 10-point scale.</p>
<ul class="method-list">
<li>All visits are anonymous — no cafe knows we’re reviewing</li>
<li>We pay for every coffee — no freebies, no sponsorships</li>
<li>Scoring covers taste, presentation, service, value and atmosphere</li>
<li>Data updates live as new reviews are published</li>
<li>Price tiers: $ = $4.50–$5.50, $$ = $6–$7, $$$ = $7+ (standard double shot latte, as of 2026)</li>
</ul>
</div>
<div class="cite">
<div class="cite-label">CITE THIS RESEARCH</div>
<div class="cite-text">Koffee Review Intelligence (2026). [Report Title]. koffeereview.com.au/intelligence. Accessed [date]. Based on ${total} independent cafe reviews.</div>
</div>
<footer class="ft"><a href="/">Home</a><a href="/explore">Explore</a><a href="/leaderboard">Leaderboard</a><a href="/blog">Blog</a></footer>
</div></body></html>`);
  }catch(e){res.status(500).send("Error: "+(e.message||"unknown"));}
}
