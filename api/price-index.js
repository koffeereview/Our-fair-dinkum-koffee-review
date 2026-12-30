const SHEET_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRYEU8Khk3R5I879v3FcXPqhq0aCXa2ZWM1BwwJOyUitx2Boak_AFTOkwvB8qQrKIeU55NM4htFjHbI/pub?gid=0&single=true&output=csv";
function esc(s){return(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function splitCSV(line){var r=[],c="",q=false;for(var i=0;i<line.length;i++){var ch=line[i];if(ch==='"')q=!q;else if(ch===","&&!q){r.push(c.trim());c="";}else c+=ch;}r.push(c.trim());return r;}
function priceRange(p){if(p===1)return"$4.50–$5.50";if(p===2)return"$6–$7";return"$7+";}
function priceLabel(p){if(p===1)return"$";if(p===2)return"$$";return"$$$";}

export default async function handler(req,res){
  try{
    var response=await fetch(SHEET_URL);var text=await response.text();
    var lines=text.split("\n").filter(function(l){return l.trim();});
    var h=splitCSV(lines[0]).map(function(x){return x.trim().toLowerCase();});
    var ni=h.indexOf("name"),si=h.indexOf("suburb"),ci=h.indexOf("city"),sci=h.indexOf("score"),pi=h.indexOf("price");

    var cafes=[];
    var tiers={1:{count:0,totalScore:0,cafes:[]},2:{count:0,totalScore:0,cafes:[]},3:{count:0,totalScore:0,cafes:[]}};
    var suburbs={};
    var totalWithPrice=0;

    for(var i=1;i<lines.length;i++){try{var p=splitCSV(lines[i]);var n=(p[ni]||"").trim();if(!n)continue;var sc=parseFloat(p[sci])||0;if(sc<=0)continue;var city=(p[ci]||"").trim().toLowerCase();var cntry=(p[h.indexOf("country")]||"").trim();if(cntry&&cntry.toLowerCase()!=="australia")continue;var sub=(p[si]||"").trim();var priceRaw=(p[pi]||"").trim();var price=(priceRaw.match(/\$/g)||[]).length||0;
    if(price>=1&&price<=3){totalWithPrice++;tiers[price].count++;tiers[price].totalScore+=sc;tiers[price].cafes.push({name:n,suburb:sub,score:sc});
    if(sub){if(!suburbs[sub])suburbs[sub]={count:0,totalScore:0,totalPrice:0};suburbs[sub].count++;suburbs[sub].totalScore+=sc;suburbs[sub].totalPrice+=price;}}
    }catch(e){}}

    // Compute averages
    var tierData=[1,2,3].map(function(t){var d=tiers[t];return{tier:t,label:priceLabel(t),range:priceRange(t),count:d.count,avg:d.count>0?(d.totalScore/d.count).toFixed(1):"0",pct:totalWithPrice>0?Math.round(d.count/totalWithPrice*100):0,best:d.cafes.sort(function(a,b){return b.score-a.score;}).slice(0,3)};});

    // Suburb price analysis (min 3 cafes)
    var suburbData=Object.keys(suburbs).map(function(s){var d=suburbs[s];return{name:s,count:d.count,avgScore:(d.totalScore/d.count).toFixed(1),avgPrice:(d.totalPrice/d.count).toFixed(1),value:(d.totalScore/d.totalPrice).toFixed(2)};}).filter(function(s){return s.count>=3;}).sort(function(a,b){return parseFloat(b.avgScore)-parseFloat(a.avgScore);});

    var cheapestSubs=suburbData.filter(function(s){return parseFloat(s.avgPrice)<=1.5;}).sort(function(a,b){return parseFloat(b.avgScore)-parseFloat(a.avgScore);}).slice(0,5);
    var bestValueSubs=suburbData.slice().sort(function(a,b){return parseFloat(b.value)-parseFloat(a.value);}).slice(0,5);
    var premiumSubs=suburbData.filter(function(s){return parseFloat(s.avgPrice)>=2.5;}).sort(function(a,b){return parseFloat(b.avgScore)-parseFloat(a.avgScore);}).slice(0,5);

    // Key findings
    var budgetAvg=tierData[0].avg;
    var premiumAvg=tierData[2].avg;
    var scoreDiff=(parseFloat(premiumAvg)-parseFloat(budgetAvg)).toFixed(1);
    var budgetPct=tierData[0].pct;

    var title="Brisbane Coffee Price Index 2026 | Koffee Review Intelligence";
    var desc="What does good coffee cost in Brisbane? Data from "+totalWithPrice+" cafes shows "+budgetPct+"% are budget-friendly ($4.50-$5.50), with premium cafes scoring just "+scoreDiff+" points higher. Full price tier analysis.";

    function gc(s){s=parseFloat(s);if(s>=9.1)return"#ffffff";if(s>=8.1)return"#4ade80";if(s>=7.5)return"#2dd4bf";if(s>=6.5)return"#facc15";if(s>=5.5)return"#fb923c";return"#f87171";}

    res.setHeader("Content-Type","text/html; charset=utf-8");
    res.setHeader("Cache-Control","s-maxage=3600, stale-while-revalidate=600");
    res.status(200).send(`<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="https://koffeereview.com.au/price-index">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="https://koffeereview.com.au/price-index">
<meta property="og:type" content="article">
<link rel="icon" href="/logo.webp">
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"Article","headline":"Brisbane Coffee Price Index 2026","description":desc,"author":{"@type":"Organization","name":"Koffee Review","url":"https://koffeereview.com.au"},"publisher":{"@type":"Organization","name":"Koffee Review","url":"https://koffeereview.com.au"},"datePublished":"2026-01-01","dateModified":new Date().toISOString().split("T")[0],"mainEntityOfPage":"https://koffeereview.com.au/price-index"})}<\/script>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#0a0a0c;color:#f0f0f0;font-family:'DM Sans',sans-serif;-webkit-font-smoothing:antialiased;min-height:100vh}
.hero-wrap{position:relative;overflow:hidden;border-bottom:1px solid rgba(212,175,96,0.1)}
.hero-bg{position:absolute;inset:0;background:radial-gradient(ellipse 80% 60% at 50% 0%,rgba(212,175,96,0.08),transparent 70%),radial-gradient(ellipse 50% 80% at 80% 20%,rgba(184,146,46,0.05),transparent 60%)}
.hero-grid{position:absolute;inset:0;background-image:linear-gradient(rgba(212,175,96,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(212,175,96,0.03) 1px,transparent 1px);background-size:48px 48px;mask-image:radial-gradient(ellipse 70% 70% at 50% 40%,black 20%,transparent 80%)}
.c{max-width:720px;margin:0 auto;padding:0 20px 60px;position:relative}
.nav{display:flex;align-items:center;justify-content:space-between;padding:16px 0}
.nav-logo{display:flex;align-items:center;gap:10px;text-decoration:none}
.nav-logo img{width:34px;height:34px;border-radius:50%;border:1px solid rgba(230,192,115,0.2)}
.nav-logo span{font-family:'Bebas Neue',sans-serif;font-size:16px;letter-spacing:4px;color:#d4af60}
.nav-links a{font-size:12px;color:rgba(255,255,255,0.45);text-decoration:none;margin-left:16px}
.bread{font-size:11px;color:rgba(255,255,255,0.3);padding:8px 0 0}
.bread a{color:rgba(212,175,96,0.5);text-decoration:none}
.hero{text-align:center;padding:28px 0 40px;position:relative}
.hero-logo{width:72px;height:72px;border-radius:50%;border:2px solid rgba(212,175,96,0.25);margin:0 auto 18px;box-shadow:0 0 40px rgba(212,175,96,0.1),0 0 80px rgba(212,175,96,0.05)}
.hero-eyebrow{font-size:10px;letter-spacing:5px;color:rgba(212,175,96,0.5);margin-bottom:12px;font-weight:600}
.hero h1{font-family:'Bebas Neue',sans-serif;font-size:clamp(32px,8vw,48px);letter-spacing:3px;color:#fff;margin-bottom:10px;line-height:1.1}
.hero-sub{font-size:15px;color:rgba(255,255,255,0.45);line-height:1.7;max-width:520px;margin:0 auto}
.hero-line{width:60px;height:2px;background:linear-gradient(90deg,transparent,#d4af60,transparent);margin:18px auto 0}
.key-stat{display:grid;grid-template-columns:repeat(4,1fr);gap:1px;margin:28px 0;border-radius:16px;overflow:hidden;background:rgba(212,175,96,0.08);border:1px solid rgba(212,175,96,0.12)}
.ks{text-align:center;padding:22px 8px;background:#0a0a0c}
.ks-n{font-family:'Bebas Neue',sans-serif;font-size:30px;color:#d4af60;line-height:1}
.ks-l{font-size:9px;letter-spacing:2px;color:rgba(255,255,255,0.35);margin-top:6px;font-weight:500}
@media(max-width:480px){.key-stat{grid-template-columns:repeat(2,1fr)}}
.finding{background:linear-gradient(145deg,rgba(212,175,96,0.06),rgba(212,175,96,0.02));border:1px solid rgba(212,175,96,0.15);border-radius:20px;padding:28px;margin:28px 0;position:relative;overflow:hidden}
.finding::before{content:"";position:absolute;top:-1px;left:28px;right:28px;height:1px;background:linear-gradient(90deg,transparent,rgba(212,175,96,0.3),transparent)}
.finding-label{font-size:10px;letter-spacing:3px;color:rgba(212,175,96,0.5);font-weight:600;margin-bottom:10px}
.finding-text{font-size:18px;color:#fff;font-weight:700;line-height:1.5}
.finding-sub{font-size:13px;color:rgba(255,255,255,0.4);margin-top:8px;line-height:1.5}
h2{font-family:'Bebas Neue',sans-serif;font-size:24px;letter-spacing:2px;color:#fff;margin:36px 0 16px}
.tier-card{background:linear-gradient(145deg,rgba(255,255,255,0.04),rgba(255,255,255,0.01));border:1px solid rgba(255,255,255,0.08);border-radius:20px;padding:28px;margin-bottom:14px;transition:all 0.2s}
.tier-card:hover{border-color:rgba(212,175,96,0.2);background:linear-gradient(145deg,rgba(255,255,255,0.06),rgba(255,255,255,0.02))}
.tier-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px}
.tier-label{display:flex;align-items:center;gap:12px}
.tier-badge{font-family:'Bebas Neue',sans-serif;font-size:28px;color:#d4af60}
.tier-range{font-size:13px;color:rgba(255,255,255,0.45)}
.tier-stats{display:flex;gap:20px}
.tier-stat{text-align:right}
.tier-stat-n{font-family:'Bebas Neue',sans-serif;font-size:20px;color:#fff}
.tier-stat-l{font-size:9px;letter-spacing:1px;color:rgba(255,255,255,0.3);font-weight:500}
.tier-bar{height:8px;background:rgba(255,255,255,0.06);border-radius:4px;overflow:hidden;margin-bottom:16px}
.tier-bar-fill{height:100%;border-radius:4px;transition:width 0.5s}
.tier-top{font-size:12px;color:rgba(255,255,255,0.35);margin-top:4px}
.tier-top a{color:rgba(255,255,255,0.5);text-decoration:none}
.tier-top a:hover{color:#d4af60}
.sub-table{width:100%;border-collapse:collapse;margin-bottom:24px}
.sub-table th{font-size:10px;letter-spacing:1.5px;color:rgba(255,255,255,0.3);font-weight:600;text-align:left;padding:10px 12px;border-bottom:1px solid rgba(255,255,255,0.08)}
.sub-table th:last-child,.sub-table td:last-child{text-align:right}
.sub-table td{font-size:13px;padding:10px 12px;border-bottom:1px solid rgba(255,255,255,0.04);color:rgba(255,255,255,0.6)}
.sub-table td:first-child{color:#fff;font-weight:600}
.sub-table tr:hover td{background:rgba(255,255,255,0.02)}
.method{background:linear-gradient(145deg,rgba(255,255,255,0.03),rgba(255,255,255,0.01));border:1px solid rgba(255,255,255,0.06);border-radius:20px;padding:28px;margin-top:36px}
.method h3{font-family:'Bebas Neue',sans-serif;font-size:16px;letter-spacing:2px;color:#fff;margin-bottom:10px}
.method p{font-size:12px;color:rgba(255,255,255,0.35);line-height:1.7}
.cite{background:rgba(212,175,96,0.04);border:1px solid rgba(212,175,96,0.12);border-radius:14px;padding:18px;margin-top:20px}
.cite-label{font-size:9px;letter-spacing:3px;color:rgba(212,175,96,0.5);font-weight:600;margin-bottom:6px}
.cite-text{font-size:11px;color:rgba(255,255,255,0.4);line-height:1.6;font-family:monospace;word-break:break-all}
.ft{margin-top:40px;padding:20px 0;border-top:1px solid rgba(255,255,255,0.04);text-align:center;font-size:11px;color:rgba(255,255,255,0.25)}
.ft a{color:rgba(255,255,255,0.4);text-decoration:none;margin:0 10px}
</style></head><body>
<div class="hero-wrap">
<div class="hero-bg"></div>
<div class="hero-grid"></div>
<div class="c">
<nav class="nav"><a href="/" class="nav-logo"><img src="/logo.webp" alt="KR"><span>KOFFEE REVIEW</span></a><div class="nav-links"><a href="/intelligence">Intelligence</a><a href="/explore">Explore</a></div></nav>
<div class="bread"><a href="/intelligence">Intelligence</a> › Price Index</div>
<div class="hero">
<img src="/logo.webp" alt="Koffee Review" class="hero-logo">
<div class="hero-eyebrow">ANNUAL REPORT · LIVE DATA</div>
<h1>BRISBANE COFFEE PRICE INDEX</h1>
<p class="hero-sub">What does good coffee actually cost? A data-driven analysis of ${totalWithPrice} cafes across Brisbane and beyond, broken down by price tier, quality, and suburb.</p>
<div class="hero-line"></div>
</div>
</div>
</div>
<div class="c">
<div class="key-stat">
<div class="ks"><div class="ks-n">${totalWithPrice}</div><div class="ks-l">CAFES ANALYSED</div></div>
<div class="ks"><div class="ks-n">${budgetPct}%</div><div class="ks-l">BUDGET TIER</div></div>
<div class="ks"><div class="ks-n">${budgetAvg}</div><div class="ks-l">$ AVG SCORE</div></div>
<div class="ks"><div class="ks-n">${premiumAvg}</div><div class="ks-l">$$$ AVG SCORE</div></div>
</div>

<div class="finding">
<div class="finding-label">KEY FINDING</div>
<div class="finding-text">Premium cafes ($$$) score just ${scoreDiff} points higher than budget ($) cafes on average.</div>
<div class="finding-sub">Budget cafes average ${budgetAvg}/10. Premium cafes average ${premiumAvg}/10. Paying more does not guarantee significantly better coffee. The best value comes from knowing where to go, not how much to spend.</div>
</div>

<h2>PRICE TIER BREAKDOWN</h2>
${tierData.map(function(t){return '<div class="tier-card"><div class="tier-head"><div class="tier-label"><div class="tier-badge">'+t.label+'</div><div><div style="font-size:14px;font-weight:700;color:#fff">'+t.range+'</div><div class="tier-range">Standard double shot latte</div></div></div><div class="tier-stats"><div class="tier-stat"><div class="tier-stat-n">'+t.count+'</div><div class="tier-stat-l">CAFES</div></div><div class="tier-stat"><div class="tier-stat-n" style="color:'+gc(t.avg)+'">'+t.avg+'</div><div class="tier-stat-l">AVG SCORE</div></div></div></div><div class="tier-bar"><div class="tier-bar-fill" style="width:'+t.pct+'%;background:linear-gradient(90deg,#b8922e,#d4af60)"></div></div><div style="font-size:11px;color:rgba(255,255,255,0.3)">'+t.pct+'% of all reviewed cafes</div>'+(t.best.length>0?'<div style="margin-top:12px;font-size:11px;color:rgba(255,255,255,0.3)">Top rated: '+t.best.map(function(c){return'<a href="/review/'+esc((c.name+"-"+c.suburb).toLowerCase().replace(/[^a-z0-9\\s-]/g,"").replace(/\\s+/g,"-"))+'" style="color:rgba(212,175,96,0.6);text-decoration:none">'+esc(c.name)+' ('+c.score.toFixed(1)+')</a>';}).join(" · ")+'</div>':'')+'</div>';}).join("")}

<h2>BEST VALUE SUBURBS</h2>
<p style="font-size:13px;color:rgba(255,255,255,0.4);margin-bottom:16px">Suburbs with 3+ reviewed cafes, ranked by quality-per-dollar (score ÷ avg price tier).</p>
<table class="sub-table">
<thead><tr><th>SUBURB</th><th>CAFES</th><th>AVG SCORE</th><th>AVG TIER</th><th>VALUE</th></tr></thead>
<tbody>${bestValueSubs.map(function(s){return'<tr><td>'+esc(s.name)+'</td><td>'+s.count+'</td><td style="color:'+gc(s.avgScore)+'">'+s.avgScore+'</td><td>'+priceLabel(Math.round(parseFloat(s.avgPrice)))+'</td><td style="color:#d4af60">'+s.value+'</td></tr>';}).join("")}</tbody>
</table>

<h2>HIGHEST SCORING SUBURBS</h2>
<table class="sub-table">
<thead><tr><th>SUBURB</th><th>CAFES</th><th>AVG SCORE</th><th>AVG TIER</th></tr></thead>
<tbody>${suburbData.slice(0,10).map(function(s){return'<tr><td>'+esc(s.name)+'</td><td>'+s.count+'</td><td style="color:'+gc(s.avgScore)+'">'+s.avgScore+'</td><td>'+priceLabel(Math.round(parseFloat(s.avgPrice)))+'</td></tr>';}).join("")}</tbody>
</table>

${premiumSubs.length>0?'<h2>PREMIUM SUBURBS ($$$ DOMINANT)</h2><table class="sub-table"><thead><tr><th>SUBURB</th><th>CAFES</th><th>AVG SCORE</th><th>AVG TIER</th></tr></thead><tbody>'+premiumSubs.map(function(s){return'<tr><td>'+esc(s.name)+'</td><td>'+s.count+'</td><td style="color:'+gc(s.avgScore)+'">'+s.avgScore+'</td><td>'+priceLabel(Math.round(parseFloat(s.avgPrice)))+'</td></tr>';}).join("")+'</tbody></table>':''}

<div class="method">
<h3>METHODOLOGY</h3>
<p>Price data reflects the cost of a standard double shot latte at each cafe, categorised into three tiers: $ ($4.50–$5.50), $$ ($6–$7), $$$ ($7+). Prices as of 2026 and subject to change. All cafes are visited anonymously and scored independently. Suburb analysis requires a minimum of 3 reviewed cafes. Value score = average quality score ÷ average price tier. Data updates live as new reviews are published.</p>
</div>
<div class="cite">
<div class="cite-label">CITE THIS REPORT</div>
<div class="cite-text">Koffee Review (2026). Brisbane Coffee Price Index. koffeereview.com.au/price-index. Based on ${totalWithPrice} independent cafe reviews with price data.</div>
</div>
<footer class="ft"><a href="/intelligence">Intelligence</a><a href="/explore">Explore</a><a href="/leaderboard">Leaderboard</a></footer>
</div></body></html>`);
  }catch(e){res.status(500).send("Error: "+(e.message||"unknown"));}
}
