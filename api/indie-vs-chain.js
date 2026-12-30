const SHEET_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRYEU8Khk3R5I879v3FcXPqhq0aCXa2ZWM1BwwJOyUitx2Boak_AFTOkwvB8qQrKIeU55NM4htFjHbI/pub?gid=0&single=true&output=csv";
function esc(s){return(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function splitCSV(line){var r=[],c="",q=false;for(var i=0;i<line.length;i++){var ch=line[i];if(ch==='"')q=!q;else if(ch===","&&!q){r.push(c.trim());c="";}else c+=ch;}r.push(c.trim());return r;}

// Known Australian coffee chains
var CHAINS=["zarraffa's","zaffra's","zarraffa","gloria jean's","gloria jeans","gloria jean","the coffee club","coffee club","starbucks","muffin break","michel's patisserie","michels patisserie","jamaica blue","hudsons coffee","hudson's coffee","donut king","shingle inn","merlo coffee","merlo","guzman y gomez","gong cha","chatime","boost juice","mcdonald's","mcdonalds","mccafe","hungry jack's","hungry jacks","7-eleven","7 eleven","cibo espresso","cibo","degani","xpress delight","soul origin","the coffee emporium","coffee emporium","coffee guru","nine & co","nine and co","coffee hit","san churro"];

function isChain(name){
  var lower=name.toLowerCase();
  for(var i=0;i<CHAINS.length;i++){if(lower.indexOf(CHAINS[i])!==-1)return true;}
  return false;
}

export default async function handler(req,res){
  try{
    var response=await fetch(SHEET_URL);var text=await response.text();
    var lines=text.split("\n").filter(function(l){return l.trim();});
    var h=splitCSV(lines[0]).map(function(x){return x.trim().toLowerCase();});
    var ni=h.indexOf("name"),si=h.indexOf("suburb"),ci=h.indexOf("city"),sci=h.indexOf("score"),pi=h.indexOf("price"),vi=h.indexOf("verdict");

    var indie={count:0,totalScore:0,scores:[],totalPrice:0,priceCount:0,mustVisit:0,verdicts:{},topScore:0,topName:"",topSub:""};
    var chain={count:0,totalScore:0,scores:[],totalPrice:0,priceCount:0,mustVisit:0,verdicts:{},topScore:0,topName:"",topSub:""};
    var chainCafes=[];var indieCafes=[];

    for(var i=1;i<lines.length;i++){try{var p=splitCSV(lines[i]);var n=(p[ni]||"").trim();if(!n)continue;var sc=parseFloat(p[sci])||0;if(sc<=0)continue;var city=(p[ci]||"").trim().toLowerCase();var cntry=(p[h.indexOf("country")]||"").trim();if(cntry&&cntry.toLowerCase()!=="australia")continue;var sub=(p[si]||"").trim();var priceRaw=(p[pi]||"").trim();var price=(priceRaw.match(/\$/g)||[]).length||0;var verdict=(p[vi]||"").trim();var ic=isChain(n);var bucket=ic?chain:indie;
    bucket.count++;bucket.totalScore+=sc;bucket.scores.push(sc);if(sc>=7.5)bucket.mustVisit++;if(price>0){bucket.totalPrice+=price;bucket.priceCount++;}if(verdict){if(!bucket.verdicts[verdict])bucket.verdicts[verdict]=0;bucket.verdicts[verdict]++;}if(sc>bucket.topScore){bucket.topScore=sc;bucket.topName=n;bucket.topSub=sub;}
    var cafe={name:n,suburb:sub,score:sc,price:price};if(ic)chainCafes.push(cafe);else indieCafes.push(cafe);
    }catch(e){}}

    var indieAvg=indie.count>0?(indie.totalScore/indie.count):0;
    var chainAvg=chain.count>0?(chain.totalScore/chain.count):0;
    var scoreDiff=(indieAvg-chainAvg).toFixed(1);
    var indieAvgStr=indieAvg.toFixed(1);var chainAvgStr=chainAvg.toFixed(1);
    var indieMvPct=indie.count>0?Math.round(indie.mustVisit/indie.count*100):0;
    var chainMvPct=chain.count>0?Math.round(chain.mustVisit/chain.count*100):0;
    var indieAvgPrice=indie.priceCount>0?(indie.totalPrice/indie.priceCount).toFixed(1):"?";
    var chainAvgPrice=chain.priceCount>0?(chain.totalPrice/chain.priceCount).toFixed(1):"?";

    // Price tier labels
    function priceLabel(p){return p==="1"||p===1?"$":p==="2"||p===2?"$$":p==="3"||p===3?"$$$":"?";}

    // Top indie cafes
    indieCafes.sort(function(a,b){return b.score-a.score;});
    var topIndies=indieCafes.slice(0,5);
    // Top chain cafes
    chainCafes.sort(function(a,b){return b.score-a.score;});
    var topChains=chainCafes.slice(0,5);

    // Score distribution buckets
    function distro(scores){var d={"9+":0,"8-8.9":0,"7-7.9":0,"6-6.9":0,"<6":0};scores.forEach(function(s){if(s>=9)d["9+"]++;else if(s>=8)d["8-8.9"]++;else if(s>=7)d["7-7.9"]++;else if(s>=6)d["6-6.9"]++;else d["<6"]++;});return d;}
    var indieDist=distro(indie.scores);var chainDist=distro(chain.scores);

    function gc(s){s=parseFloat(s);if(s>=9.1)return"#ffffff";if(s>=8.1)return"#4ade80";if(s>=7.5)return"#2dd4bf";if(s>=6.5)return"#facc15";if(s>=5.5)return"#fb923c";return"#f87171";}

    var total=indie.count+chain.count;
    var title="Independent vs Chain Cafes 2026 | Koffee Review Intelligence";
    var desc="Do independent cafes serve better coffee than chains? Data from "+total+" reviews. Indies avg "+indieAvgStr+"/10 vs chains "+chainAvgStr+"/10 — a "+scoreDiff+"-point gap.";

    res.setHeader("Content-Type","text/html; charset=utf-8");
    res.setHeader("Cache-Control","s-maxage=3600, stale-while-revalidate=600");
    res.status(200).send(`<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="https://koffeereview.com.au/indie-vs-chain">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="https://koffeereview.com.au/indie-vs-chain">
<link rel="icon" href="/logo.webp">
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"Article","headline":"Independent vs Chain Cafes: The Data 2026","description":desc,"author":{"@type":"Organization","name":"Koffee Review"},"publisher":{"@type":"Organization","name":"Koffee Review"},"dateModified":new Date().toISOString().split("T")[0],"mainEntityOfPage":"https://koffeereview.com.au/indie-vs-chain"})}<\/script>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#0a0a0c;color:#f0f0f0;font-family:'DM Sans',sans-serif;-webkit-font-smoothing:antialiased;min-height:100vh}
.hero-wrap{position:relative;overflow:hidden;border-bottom:1px solid rgba(212,175,96,0.1)}
.hero-bg{position:absolute;inset:0;background:radial-gradient(ellipse 80% 60% at 50% 0%,rgba(248,113,113,0.06),transparent 70%),radial-gradient(ellipse 50% 80% at 20% 20%,rgba(74,222,128,0.04),transparent 60%)}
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
h2{font-family:'Bebas Neue',sans-serif;font-size:22px;letter-spacing:2px;color:#fff;margin:36px 0 12px}
.h2-sub{font-size:13px;color:rgba(255,255,255,0.35);margin-bottom:16px}
.versus{display:grid;grid-template-columns:1fr auto 1fr;gap:0;margin:28px 0;border-radius:20px;overflow:hidden;border:1px solid rgba(255,255,255,0.08)}
.vs-side{padding:24px 20px;text-align:center}
.vs-indie{background:rgba(78,173,128,0.06)}
.vs-chain{background:rgba(248,113,113,0.06)}
.vs-label{font-size:9px;letter-spacing:3px;color:rgba(255,255,255,0.4);font-weight:600;margin-bottom:12px}
.vs-score{font-family:'Bebas Neue',sans-serif;font-size:48px;line-height:1}
.vs-detail{font-size:11px;color:rgba(255,255,255,0.35);margin-top:6px}
.vs-mid{display:flex;align-items:center;justify-content:center;padding:0 12px;background:rgba(255,255,255,0.03);font-family:'Bebas Neue',sans-serif;font-size:20px;color:rgba(255,255,255,0.15)}
.stat-row{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:16px 0}
.stat-card{background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:18px;text-align:center}
.stat-card-n{font-family:'Bebas Neue',sans-serif;font-size:28px;line-height:1}
.stat-card-l{font-size:9px;letter-spacing:1.5px;color:rgba(255,255,255,0.3);margin-top:5px;font-weight:500}
.finding{background:linear-gradient(145deg,rgba(212,175,96,0.06),rgba(212,175,96,0.02));border:1px solid rgba(212,175,96,0.15);border-radius:20px;padding:28px;margin:28px 0;position:relative;overflow:hidden}
.finding::before{content:"";position:absolute;top:-1px;left:28px;right:28px;height:1px;background:linear-gradient(90deg,transparent,rgba(212,175,96,0.3),transparent)}
.finding-label{font-size:10px;letter-spacing:3px;color:rgba(212,175,96,0.5);font-weight:600;margin-bottom:10px}
.finding-text{font-size:17px;color:#fff;font-weight:700;line-height:1.5}
.finding-sub{font-size:13px;color:rgba(255,255,255,0.4);margin-top:8px;line-height:1.5}
.dist-table{width:100%;border-collapse:collapse;margin-bottom:16px}
.dist-table th{font-size:10px;letter-spacing:1.5px;color:rgba(255,255,255,0.3);font-weight:600;text-align:left;padding:10px 12px;border-bottom:1px solid rgba(255,255,255,0.08)}
.dist-table td{font-size:13px;padding:10px 12px;border-bottom:1px solid rgba(255,255,255,0.04);color:rgba(255,255,255,0.6)}
.dist-table td:first-child{color:#fff;font-weight:600}
.dist-table tr:hover td{background:rgba(255,255,255,0.02)}
.bar-wrap{display:flex;align-items:center;gap:8px}
.bar{height:8px;border-radius:4px;min-width:2px}
.bar-indie{background:linear-gradient(90deg,#2d8a5e,#4ade80)}
.bar-chain{background:linear-gradient(90deg,#c0392b,#f87171)}
.top-list{margin:12px 0 24px}
.top-item{display:flex;align-items:center;gap:14px;padding:12px 16px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);border-radius:12px;margin-bottom:6px}
.top-rank{font-family:'Bebas Neue',sans-serif;font-size:18px;color:rgba(255,255,255,0.15);width:24px;text-align:center}
.top-score{font-family:'Bebas Neue',sans-serif;font-size:20px;width:40px;text-align:center}
.top-info{flex:1}
.top-name{font-size:14px;font-weight:600;color:#fff}
.top-sub{font-size:11px;color:rgba(255,255,255,0.3)}
.method{background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:16px;padding:24px;margin-top:36px}
.method h3{font-family:'Bebas Neue',sans-serif;font-size:16px;letter-spacing:2px;color:#fff;margin-bottom:10px}
.method p{font-size:12px;color:rgba(255,255,255,0.35);line-height:1.7}
.cite{background:rgba(212,175,96,0.04);border:1px solid rgba(212,175,96,0.12);border-radius:14px;padding:18px;margin-top:20px}
.cite-label{font-size:9px;letter-spacing:3px;color:rgba(212,175,96,0.5);font-weight:600;margin-bottom:6px}
.cite-text{font-size:11px;color:rgba(255,255,255,0.4);line-height:1.6;font-family:monospace;word-break:break-all}
.ft{margin-top:40px;padding:20px 0;border-top:1px solid rgba(255,255,255,0.04);text-align:center;font-size:11px;color:rgba(255,255,255,0.25)}
.ft a{color:rgba(255,255,255,0.4);text-decoration:none;margin:0 10px}
@media(max-width:500px){.versus{grid-template-columns:1fr;}.vs-mid{padding:12px;}}
</style></head><body>
<div class="hero-wrap">
<div class="hero-bg"></div>
<div class="hero-grid"></div>
<div class="c">
<nav class="nav"><a href="/" class="nav-logo"><img src="/logo.webp" alt="KR"><span>KOFFEE REVIEW</span></a><div class="nav-links"><a href="/intelligence">Intelligence</a><a href="/explore">Explore</a></div></nav>
<div class="bread"><a href="/intelligence">Intelligence</a> › Indie vs Chain</div>
<div class="hero">
<img src="/logo.webp" alt="Koffee Review" class="hero-logo">
<div class="hero-eyebrow">ANALYSIS · LIVE DATA</div>
<h1>INDEPENDENT VS CHAIN</h1>
<p class="hero-sub">Do independent cafes actually serve better coffee than chains? We let the data speak. ${total} reviews analysed.</p>
<div class="hero-line"></div>
</div>
</div>
</div>
<div class="c">

<div class="versus">
<div class="vs-side vs-indie">
<div class="vs-label">INDEPENDENT</div>
<div class="vs-score" style="color:#4ade80">${indieAvgStr}</div>
<div class="vs-detail">${indie.count} cafes reviewed</div>
</div>
<div class="vs-mid">VS</div>
<div class="vs-side vs-chain">
<div class="vs-label">CHAIN</div>
<div class="vs-score" style="color:#f87171">${chainAvgStr}</div>
<div class="vs-detail">${chain.count} cafes reviewed</div>
</div>
</div>

<div class="finding">
<div class="finding-label">KEY FINDING</div>
<div class="finding-text">Independent cafes score ${scoreDiff} points higher on average than chains.</div>
<div class="finding-sub">${indieMvPct}% of independent cafes earn a Must Visit rating (7.5+) compared to ${chainMvPct}% of chains. The data is clear: local beats corporate on quality.</div>
</div>

<div class="stat-row">
<div class="stat-card"><div class="stat-card-n" style="color:#4ade80">${indieMvPct}%</div><div class="stat-card-l">INDIE MUST VISIT RATE</div></div>
<div class="stat-card"><div class="stat-card-n" style="color:#f87171">${chainMvPct}%</div><div class="stat-card-l">CHAIN MUST VISIT RATE</div></div>
</div>
<div class="stat-row">
<div class="stat-card"><div class="stat-card-n" style="color:#d4af60">${indieAvgPrice}</div><div class="stat-card-l">INDIE AVG PRICE TIER</div></div>
<div class="stat-card"><div class="stat-card-n" style="color:#d4af60">${chainAvgPrice}</div><div class="stat-card-l">CHAIN AVG PRICE TIER</div></div>
</div>

<h2>SCORE DISTRIBUTION</h2>
<p class="h2-sub">How scores spread across the rating scale.</p>
<table class="dist-table">
<thead><tr><th>RANGE</th><th>INDEPENDENT</th><th>CHAIN</th><th>COMPARISON</th></tr></thead>
<tbody>
${["9+","8-8.9","7-7.9","6-6.9","<6"].map(function(range){
  var iv=indieDist[range]||0;var cv=chainDist[range]||0;
  var ipct=indie.count>0?Math.round(iv/indie.count*100):0;
  var cpct=chain.count>0?Math.round(cv/chain.count*100):0;
  return'<tr><td>'+range+'</td><td>'+iv+' ('+ipct+'%)</td><td>'+cv+' ('+cpct+'%)</td><td><div class="bar-wrap"><div class="bar bar-indie" style="width:'+Math.max(ipct,2)+'px"></div><div class="bar bar-chain" style="width:'+Math.max(cpct,2)+'px"></div></div></td></tr>';
}).join("")}
</tbody></table>

<h2>TOP INDEPENDENT CAFES</h2>
<p class="h2-sub">The highest-scoring independent cafes in our database.</p>
<div class="top-list">
${topIndies.map(function(c,i){return'<div class="top-item"><div class="top-rank">'+(i+1)+'</div><div class="top-score" style="color:'+gc(c.score)+'">'+c.score.toFixed(1)+'</div><div class="top-info"><div class="top-name">'+esc(c.name)+'</div><div class="top-sub">'+esc(c.suburb)+'</div></div></div>';}).join("")}
</div>

${topChains.length>0?'<h2>TOP CHAIN CAFES</h2><p class="h2-sub">The best-performing chain outlets we\'ve reviewed.</p><div class="top-list">'+topChains.map(function(c,i){return'<div class="top-item"><div class="top-rank">'+(i+1)+'</div><div class="top-score" style="color:'+gc(c.score)+'">'+c.score.toFixed(1)+'</div><div class="top-info"><div class="top-name">'+esc(c.name)+'</div><div class="top-sub">'+esc(c.suburb)+'</div></div></div>';}).join("")+'</div>':'<h2>CHAIN CAFES</h2><p class="h2-sub">No chain cafes have been reviewed yet. Check back as our database grows.</p>'}

<div class="method">
<h3>METHODOLOGY</h3>
<p>Chain identification is based on a curated list of ${CHAINS.length} known Australian coffee chain brand names (Zarraffa\'s, Gloria Jean\'s, The Coffee Club, Starbucks, Muffin Break, etc). Any cafe whose name contains a chain brand is classified as chain; all others as independent. Single-location cafes with similar names to chains are rare edge cases. All cafes are reviewed using the same anonymous methodology regardless of classification.</p>
</div>
<div class="cite">
<div class="cite-label">CITE THIS REPORT</div>
<div class="cite-text">Koffee Review (2026). Independent vs Chain Cafe Analysis. koffeereview.com.au/indie-vs-chain. Based on ${total} independent cafe reviews (${indie.count} independent, ${chain.count} chain).</div>
</div>
<footer class="ft"><a href="/intelligence">Intelligence</a><a href="/explore">Explore</a><a href="/leaderboard">Leaderboard</a></footer>
</div></body></html>`);
  }catch(e){res.status(500).send("Error: "+(e.message||"unknown"));}
}
