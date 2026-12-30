const SHEET_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRYEU8Khk3R5I879v3FcXPqhq0aCXa2ZWM1BwwJOyUitx2Boak_AFTOkwvB8qQrKIeU55NM4htFjHbI/pub?gid=0&single=true&output=csv";
function esc(s){return(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function splitCSV(line){var r=[],c="",q=false;for(var i=0;i<line.length;i++){var ch=line[i];if(ch==='"')q=!q;else if(ch===","&&!q){r.push(c.trim());c="";}else c+=ch;}r.push(c.trim());return r;}

export default async function handler(req,res){
  try{
    var response=await fetch(SHEET_URL);var text=await response.text();
    var lines=text.split("\n").filter(function(l){return l.trim();});
    var h=splitCSV(lines[0]).map(function(x){return x.trim().toLowerCase();});
    var ni=h.indexOf("name"),si=h.indexOf("suburb"),ci=h.indexOf("city"),sci=h.indexOf("score"),pi=h.indexOf("price");

    var suburbs={};var totalCafes=0;
    for(var i=1;i<lines.length;i++){try{var p=splitCSV(lines[i]);var n=(p[ni]||"").trim();if(!n)continue;var sc=parseFloat(p[sci])||0;if(sc<=0)continue;var city=(p[ci]||"").trim().toLowerCase();var cntry=(p[h.indexOf("country")]||"").trim();if(cntry&&cntry.toLowerCase()!=="australia")continue;var sub=(p[si]||"").trim();if(!sub)continue;totalCafes++;var priceRaw=(p[pi]||"").trim();var price=(priceRaw.match(/\$/g)||[]).length||0;
    if(!suburbs[sub])suburbs[sub]={count:0,totalScore:0,scores:[],topScore:0,topName:"",mustVisit:0,totalPrice:0,priceCount:0,city:(p[ci]||"").trim()};
    var d=suburbs[sub];d.count++;d.totalScore+=sc;d.scores.push(sc);if(sc>d.topScore){d.topScore=sc;d.topName=n;}if(sc>=7.5)d.mustVisit++;if(price>0){d.totalPrice+=price;d.priceCount++;}
    }catch(e){}}

    var subList=Object.keys(suburbs).map(function(s){var d=suburbs[s];var avg=d.totalScore/d.count;var sorted=d.scores.slice().sort(function(a,b){return a-b;});var median=sorted.length%2===0?(sorted[sorted.length/2-1]+sorted[sorted.length/2])/2:sorted[Math.floor(sorted.length/2)];
    return{name:s,city:d.city,count:d.count,avg:avg,avgStr:avg.toFixed(1),median:median.toFixed(1),topScore:d.topScore,topName:d.topName,mustVisit:d.mustVisit,mvPct:Math.round(d.mustVisit/d.count*100),avgPrice:d.priceCount>0?(d.totalPrice/d.priceCount).toFixed(1):"?",consistency:(Math.max.apply(null,d.scores)-Math.min.apply(null,d.scores)).toFixed(1)};});

    // Main ranking: min 3 cafes, sort by avg score
    var ranked=subList.filter(function(s){return s.count>=3;}).sort(function(a,b){return b.avg-a.avg;});
    // Emerging: 1-2 cafes, high avg
    var emerging=subList.filter(function(s){return s.count>=1&&s.count<=2&&s.avg>=7.5;}).sort(function(a,b){return b.avg-a.avg;}).slice(0,8);
    // Most consistent: smallest score range
    var consistent=subList.filter(function(s){return s.count>=3;}).sort(function(a,b){return parseFloat(a.consistency)-parseFloat(b.consistency);}).slice(0,5);
    // Most cafes
    var densest=subList.slice().sort(function(a,b){return b.count-a.count;}).slice(0,5);
    // Highest must-visit %
    var mvLeaders=subList.filter(function(s){return s.count>=3;}).sort(function(a,b){return b.mvPct-a.mvPct||(b.mustVisit-a.mustVisit);}).slice(0,5);

    var top=ranked[0]||{name:"?",avgStr:"?",count:0};
    var totalSubs=ranked.length;

    function gc(s){s=parseFloat(s);if(s>=9.1)return"#ffffff";if(s>=8.1)return"#4ade80";if(s>=7.5)return"#2dd4bf";if(s>=6.5)return"#facc15";if(s>=5.5)return"#fb923c";return"#f87171";}

    var title="Suburb Coffee Quality Rankings 2026 | Koffee Review Intelligence";
    var desc="Which suburbs serve the best coffee? "+totalSubs+" suburbs ranked by average score from "+totalCafes+" independent reviews. #1: "+top.name+" ("+top.avgStr+"/10 from "+top.count+" cafes).";

    res.setHeader("Content-Type","text/html; charset=utf-8");
    res.setHeader("Cache-Control","s-maxage=3600, stale-while-revalidate=600");
    res.status(200).send(`<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="https://koffeereview.com.au/suburb-rankings">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="https://koffeereview.com.au/suburb-rankings">
<link rel="icon" href="/logo.webp">
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"Article","headline":"Suburb Coffee Quality Rankings 2026","description":desc,"author":{"@type":"Organization","name":"Koffee Review"},"publisher":{"@type":"Organization","name":"Koffee Review"},"dateModified":new Date().toISOString().split("T")[0],"mainEntityOfPage":"https://koffeereview.com.au/suburb-rankings"})}<\/script>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#0a0a0c;color:#f0f0f0;font-family:'DM Sans',sans-serif;-webkit-font-smoothing:antialiased;min-height:100vh}
.hero-wrap{position:relative;overflow:hidden;border-bottom:1px solid rgba(212,175,96,0.1)}
.hero-bg{position:absolute;inset:0;background:radial-gradient(ellipse 80% 60% at 50% 0%,rgba(74,222,128,0.06),transparent 70%),radial-gradient(ellipse 50% 80% at 80% 20%,rgba(212,175,96,0.05),transparent 60%)}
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
.key-stat{display:grid;grid-template-columns:repeat(3,1fr);gap:1px;margin:28px 0;border-radius:16px;overflow:hidden;background:rgba(212,175,96,0.08);border:1px solid rgba(212,175,96,0.12)}
.ks{text-align:center;padding:22px 8px;background:#0a0a0c}
.ks-n{font-family:'Bebas Neue',sans-serif;font-size:30px;color:#d4af60;line-height:1}
.ks-l{font-size:9px;letter-spacing:2px;color:rgba(255,255,255,0.35);margin-top:6px;font-weight:500}
h2{font-family:'Bebas Neue',sans-serif;font-size:22px;letter-spacing:2px;color:#fff;margin:36px 0 12px}
.h2-sub{font-size:13px;color:rgba(255,255,255,0.35);margin-bottom:16px}
.rank-card{display:flex;align-items:center;gap:16px;background:linear-gradient(145deg,rgba(255,255,255,0.04),rgba(255,255,255,0.01));border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:16px 18px;margin-bottom:8px;transition:all 0.2s;text-decoration:none;color:inherit}
.rank-card:hover{border-color:rgba(212,175,96,0.25);background:rgba(255,255,255,0.05)}
.rank-pos{font-family:'Bebas Neue',sans-serif;font-size:24px;color:rgba(255,255,255,0.15);width:30px;text-align:center;flex-shrink:0}
.rank-card:nth-child(1) .rank-pos,.rank-card:nth-child(2) .rank-pos,.rank-card:nth-child(3) .rank-pos{color:rgba(212,175,96,0.5)}
.rank-score{font-family:'Bebas Neue',sans-serif;font-size:22px;width:48px;text-align:center;flex-shrink:0}
.rank-info{flex:1;min-width:0}
.rank-name{font-size:15px;font-weight:700;color:#fff}
.rank-meta{font-size:11px;color:rgba(255,255,255,0.35);margin-top:3px}
.rank-bar{width:60px;height:6px;background:rgba(255,255,255,0.06);border-radius:3px;overflow:hidden;flex-shrink:0}
.rank-bar-fill{height:100%;border-radius:3px;background:linear-gradient(90deg,#b8922e,#d4af60)}
.sub-table{width:100%;border-collapse:collapse;margin-bottom:24px}
.sub-table th{font-size:10px;letter-spacing:1.5px;color:rgba(255,255,255,0.3);font-weight:600;text-align:left;padding:10px 12px;border-bottom:1px solid rgba(255,255,255,0.08)}
.sub-table td{font-size:13px;padding:10px 12px;border-bottom:1px solid rgba(255,255,255,0.04);color:rgba(255,255,255,0.6)}
.sub-table td:first-child{color:#fff;font-weight:600}
.sub-table tr:hover td{background:rgba(255,255,255,0.02)}
.finding{background:linear-gradient(145deg,rgba(212,175,96,0.06),rgba(212,175,96,0.02));border:1px solid rgba(212,175,96,0.15);border-radius:20px;padding:28px;margin:28px 0;position:relative;overflow:hidden}
.finding::before{content:"";position:absolute;top:-1px;left:28px;right:28px;height:1px;background:linear-gradient(90deg,transparent,rgba(212,175,96,0.3),transparent)}
.finding-label{font-size:10px;letter-spacing:3px;color:rgba(212,175,96,0.5);font-weight:600;margin-bottom:10px}
.finding-text{font-size:17px;color:#fff;font-weight:700;line-height:1.5}
.finding-sub{font-size:13px;color:rgba(255,255,255,0.4);margin-top:8px;line-height:1.5}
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
<div class="bread"><a href="/intelligence">Intelligence</a> › Suburb Rankings</div>
<div class="hero">
<img src="/logo.webp" alt="Koffee Review" class="hero-logo">
<div class="hero-eyebrow">RANKINGS · LIVE DATA</div>
<h1>SUBURB QUALITY RANKINGS</h1>
<p class="hero-sub">Which suburbs serve the best coffee? ${totalSubs} suburbs ranked by average review score. Minimum 3 reviewed cafes to qualify.</p>
<div class="hero-line"></div>
</div>
</div>
</div>
<div class="c">
<div class="key-stat">
<div class="ks"><div class="ks-n">${totalSubs}</div><div class="ks-l">SUBURBS RANKED</div></div>
<div class="ks"><div class="ks-n">${totalCafes}</div><div class="ks-l">TOTAL CAFES</div></div>
<div class="ks"><div class="ks-n">${esc(top.name)}</div><div class="ks-l">#1 SUBURB</div></div>
</div>

<div class="finding">
<div class="finding-label">KEY FINDING</div>
<div class="finding-text">${esc(top.name)} leads with an average of ${top.avgStr}/10 across ${top.count} cafes.</div>
<div class="finding-sub">${top.mustVisit} of ${top.count} cafes (${top.count>0?Math.round(top.mustVisit/top.count*100):0}%) in ${esc(top.name)} are rated Must Visit (7.5+). The suburb’s top-scoring cafe is ${esc(top.topName)} at ${top.topScore.toFixed(1)}/10.</div>
</div>

<h2>FULL SUBURB RANKINGS</h2>
<p class="h2-sub">Suburbs with 3+ reviewed cafes, ranked by average score.</p>
${ranked.map(function(s,i){var barW=Math.round((s.avg/10)*100);return'<div class="rank-card"><div class="rank-pos">'+(i+1)+'</div><div class="rank-score" style="color:'+gc(s.avgStr)+'">'+s.avgStr+'</div><div class="rank-info"><div class="rank-name">'+esc(s.name)+'</div><div class="rank-meta">'+s.count+' cafes · '+s.mustVisit+' must visit · Top: '+esc(s.topName)+' ('+s.topScore.toFixed(1)+')</div></div><div class="rank-bar"><div class="rank-bar-fill" style="width:'+barW+'%"></div></div></div>';}).join("")}

${emerging.length>0?'<h2>EMERGING SUBURBS</h2><p class="h2-sub">1–2 cafes reviewed but showing high scores. Watch these areas.</p><table class="sub-table"><thead><tr><th>SUBURB</th><th>CAFES</th><th>AVG SCORE</th><th>TOP CAFE</th></tr></thead><tbody>'+emerging.map(function(s){return'<tr><td>'+esc(s.name)+'</td><td>'+s.count+'</td><td style="color:'+gc(s.avgStr)+'">'+s.avgStr+'</td><td>'+esc(s.topName)+' ('+s.topScore.toFixed(1)+')</td></tr>';}).join("")+'</tbody></table>':''}

<h2>MOST CONSISTENT SUBURBS</h2>
<p class="h2-sub">Smallest gap between highest and lowest scores. You can’t go wrong here.</p>
<table class="sub-table">
<thead><tr><th>SUBURB</th><th>CAFES</th><th>AVG SCORE</th><th>SCORE RANGE</th></tr></thead>
<tbody>${consistent.map(function(s){return'<tr><td>'+esc(s.name)+'</td><td>'+s.count+'</td><td style="color:'+gc(s.avgStr)+'">'+s.avgStr+'</td><td>±'+s.consistency+'</td></tr>';}).join("")}</tbody>
</table>

<h2>HIGHEST MUST-VISIT RATE</h2>
<p class="h2-sub">Suburbs where the highest percentage of cafes score 7.5+ (Must Visit).</p>
<table class="sub-table">
<thead><tr><th>SUBURB</th><th>MUST VISIT</th><th>TOTAL</th><th>RATE</th></tr></thead>
<tbody>${mvLeaders.map(function(s){return'<tr><td>'+esc(s.name)+'</td><td style="color:#4ade80">'+s.mustVisit+'</td><td>'+s.count+'</td><td style="color:#d4af60">'+s.mvPct+'%</td></tr>';}).join("")}</tbody>
</table>

<h2>CAFE DENSITY</h2>
<p class="h2-sub">Suburbs with the most reviewed cafes.</p>
<table class="sub-table">
<thead><tr><th>SUBURB</th><th>CAFES</th><th>AVG SCORE</th><th>MUST VISIT</th></tr></thead>
<tbody>${densest.map(function(s){return'<tr><td>'+esc(s.name)+'</td><td style="color:#d4af60">'+s.count+'</td><td style="color:'+gc(s.avgStr)+'">'+s.avgStr+'</td><td>'+s.mustVisit+'</td></tr>';}).join("")}</tbody>
</table>

<div class="method">
<h3>METHODOLOGY</h3>
<p>Suburbs are ranked by the arithmetic mean of all cafe scores within that suburb. Only suburbs with 3 or more reviewed cafes qualify for the main ranking. Emerging suburbs (1–2 cafes) are listed separately. Must Visit threshold is 7.5/10. Consistency is measured by the range between the highest and lowest scoring cafes. All data updates live.</p>
</div>
<div class="cite">
<div class="cite-label">CITE THIS REPORT</div>
<div class="cite-text">Koffee Review (2026). Suburb Quality Rankings. koffeereview.com.au/suburb-rankings. Based on ${totalCafes} independent cafe reviews across ${totalSubs} suburbs.</div>
</div>
<footer class="ft"><a href="/intelligence">Intelligence</a><a href="/explore">Explore</a><a href="/leaderboard">Leaderboard</a></footer>
</div></body></html>`);
  }catch(e){res.status(500).send("Error: "+(e.message||"unknown"));}
}
