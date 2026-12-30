const SHEET_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRYEU8Khk3R5I879v3FcXPqhq0aCXa2ZWM1BwwJOyUitx2Boak_AFTOkwvB8qQrKIeU55NM4htFjHbI/pub?gid=0&single=true&output=csv";
function esc(s){return(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function splitCSV(line){var r=[],c="",q=false;for(var i=0;i<line.length;i++){var ch=line[i];if(ch==='"')q=!q;else if(ch===","&&!q){r.push(c.trim());c="";}else c+=ch;}r.push(c.trim());return r;}

export default async function handler(req,res){
  try{
    var response=await fetch(SHEET_URL);var text=await response.text();
    var lines=text.split("\n").filter(function(l){return l.trim();});
    var h=splitCSV(lines[0]).map(function(x){return x.trim().toLowerCase();});
    var ni=h.indexOf("name"),si=h.indexOf("suburb"),ci=h.indexOf("city"),sci=h.indexOf("score"),ri=h.indexOf("roaster"),pi=h.indexOf("price");

    var roasters={};var totalCafes=0;var cafesWithRoaster=0;
    for(var i=1;i<lines.length;i++){try{var p=splitCSV(lines[i]);var n=(p[ni]||"").trim();if(!n)continue;var sc=parseFloat(p[sci])||0;if(sc<=0)continue;var city=(p[ci]||"").trim().toLowerCase();var cntry=(p[h.indexOf("country")]||"").trim();if(cntry&&cntry.toLowerCase()!=="australia")continue;totalCafes++;
    var roaster=(ri!==-1?(p[ri]||""):"").trim();if(!roaster)continue;cafesWithRoaster++;
    var sub=(p[si]||"").trim();var priceRaw=(p[pi]||"").trim();var price=(priceRaw.match(/\$/g)||[]).length||0;
    // Normalise roaster name
    var rKey=roaster.toLowerCase().replace(/coffee\s*(roasters|roastery|co|company)\.?$/i,"").trim();
    if(!roasters[rKey])roasters[rKey]={name:roaster,count:0,totalScore:0,scores:[],topScore:0,topName:"",topSub:"",suburbs:{},totalPrice:0,priceCount:0,mustVisit:0};
    var d=roasters[rKey];d.count++;d.totalScore+=sc;d.scores.push(sc);if(sc>=7.5)d.mustVisit++;if(sc>d.topScore){d.topScore=sc;d.topName=n;d.topSub=sub;}d.suburbs[sub]=true;if(price>0){d.totalPrice+=price;d.priceCount++;}
    // Keep the most common capitalisation
    if(d.count===1)d.name=roaster;
    }catch(e){}}

    var roasterList=Object.keys(roasters).map(function(k){var d=roasters[k];var avg=d.totalScore/d.count;return{name:d.name,key:k,count:d.count,avg:avg,avgStr:avg.toFixed(1),topScore:d.topScore,topName:d.topName,topSub:d.topSub,suburbCount:Object.keys(d.suburbs).length,mustVisit:d.mustVisit,mvPct:Math.round(d.mustVisit/d.count*100),avgPrice:d.priceCount>0?(d.totalPrice/d.priceCount).toFixed(1):"?",consistency:d.scores.length>1?(Math.max.apply(null,d.scores)-Math.min.apply(null,d.scores)).toFixed(1):"0"};});

    // Main ranking: min 3 cafes
    var ranked=roasterList.filter(function(r){return r.count>=3;}).sort(function(a,b){return b.avg-a.avg;});
    // Rising: 2 cafes, high avg
    var rising=roasterList.filter(function(r){return r.count===2&&r.avg>=7.5;}).sort(function(a,b){return b.avg-a.avg;}).slice(0,8);
    // Most consistent
    var consistent=roasterList.filter(function(r){return r.count>=3;}).sort(function(a,b){return parseFloat(a.consistency)-parseFloat(b.consistency);}).slice(0,5);
    // Widest reach
    var widespread=roasterList.filter(function(r){return r.count>=3;}).sort(function(a,b){return b.suburbCount-a.suburbCount||(b.count-a.count);}).slice(0,5);
    // Highest must-visit rate
    var mvLeaders=roasterList.filter(function(r){return r.count>=3;}).sort(function(a,b){return b.mvPct-a.mvPct||(b.mustVisit-a.mustVisit);}).slice(0,5);

    var top=ranked[0]||{name:"?",avgStr:"?",count:0};
    var totalRoasters=ranked.length;
    var coveragePct=totalCafes>0?Math.round(cafesWithRoaster/totalCafes*100):0;

    function gc(s){s=parseFloat(s);if(s>=9.1)return"#ffffff";if(s>=8.1)return"#4ade80";if(s>=7.5)return"#2dd4bf";if(s>=6.5)return"#facc15";if(s>=5.5)return"#fb923c";return"#f87171";}

    var title="Roaster Performance Rankings 2026 | Koffee Review Intelligence";
    var desc="Which coffee roasters produce the highest-scoring cafes? "+totalRoasters+" roasters ranked from "+cafesWithRoaster+" cafes with roaster data. #1: "+esc(top.name)+" ("+top.avgStr+"/10 avg across "+top.count+" cafes).";

    res.setHeader("Content-Type","text/html; charset=utf-8");
    res.setHeader("Cache-Control","s-maxage=3600, stale-while-revalidate=600");
    res.status(200).send(`<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="https://koffeereview.com.au/roaster-rankings">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="https://koffeereview.com.au/roaster-rankings">
<link rel="icon" href="/logo.webp">
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"Article","headline":"Roaster Performance Rankings 2026","description":desc,"author":{"@type":"Organization","name":"Koffee Review"},"publisher":{"@type":"Organization","name":"Koffee Review"},"dateModified":new Date().toISOString().split("T")[0],"mainEntityOfPage":"https://koffeereview.com.au/roaster-rankings"})}<\/script>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#0a0a0c;color:#f0f0f0;font-family:'DM Sans',sans-serif;-webkit-font-smoothing:antialiased;min-height:100vh}
.hero-wrap{position:relative;overflow:hidden;border-bottom:1px solid rgba(212,175,96,0.1)}
.hero-bg{position:absolute;inset:0;background:radial-gradient(ellipse 80% 60% at 50% 0%,rgba(45,212,191,0.06),transparent 70%),radial-gradient(ellipse 50% 80% at 80% 20%,rgba(212,175,96,0.05),transparent 60%)}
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
.ks{text-align:center;padding:22px 6px;background:#0a0a0c}
.ks-n{font-family:'Bebas Neue',sans-serif;font-size:28px;color:#d4af60;line-height:1}
.ks-l{font-size:8px;letter-spacing:2px;color:rgba(255,255,255,0.35);margin-top:6px;font-weight:500}
h2{font-family:'Bebas Neue',sans-serif;font-size:22px;letter-spacing:2px;color:#fff;margin:36px 0 12px}
.h2-sub{font-size:13px;color:rgba(255,255,255,0.35);margin-bottom:16px}
.rank-card{display:flex;align-items:center;gap:14px;background:linear-gradient(145deg,rgba(255,255,255,0.04),rgba(255,255,255,0.01));border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:14px 16px;margin-bottom:8px;transition:all 0.2s;text-decoration:none;color:inherit}
.rank-card:hover{border-color:rgba(212,175,96,0.25);background:rgba(255,255,255,0.05)}
.rank-pos{font-family:'Bebas Neue',sans-serif;font-size:22px;color:rgba(255,255,255,0.15);width:28px;text-align:center;flex-shrink:0}
.rank-card:nth-child(-n+3) .rank-pos{color:rgba(212,175,96,0.5)}
.rank-score{font-family:'Bebas Neue',sans-serif;font-size:20px;width:44px;text-align:center;flex-shrink:0}
.rank-info{flex:1;min-width:0}
.rank-name{font-size:14px;font-weight:700;color:#fff}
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
.related{background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:14px;padding:18px;margin-top:28px}
.related-label{font-size:10px;letter-spacing:3px;color:rgba(212,175,96,0.4);font-weight:600;margin-bottom:12px}
.related a{display:block;font-size:13px;color:rgba(255,255,255,0.5);text-decoration:none;padding:6px 0;border-bottom:1px solid rgba(255,255,255,0.04)}
.related a:last-child{border-bottom:none}
.related a:hover{color:#d4af60}
.related a span{color:rgba(255,255,255,0.2);margin-right:8px}
.method{background:linear-gradient(145deg,rgba(255,255,255,0.03),rgba(255,255,255,0.01));border:1px solid rgba(255,255,255,0.06);border-radius:20px;padding:28px;margin-top:28px}
.method h3{font-family:'Bebas Neue',sans-serif;font-size:16px;letter-spacing:2px;color:#fff;margin-bottom:10px}
.method p{font-size:12px;color:rgba(255,255,255,0.35);line-height:1.7}
.cite{background:rgba(212,175,96,0.04);border:1px solid rgba(212,175,96,0.12);border-radius:14px;padding:18px;margin-top:20px}
.cite-label{font-size:9px;letter-spacing:3px;color:rgba(212,175,96,0.5);font-weight:600;margin-bottom:6px}
.cite-text{font-size:11px;color:rgba(255,255,255,0.4);line-height:1.6;font-family:monospace;word-break:break-all}
.ft{margin-top:40px;padding:20px 0;border-top:1px solid rgba(255,255,255,0.04);text-align:center;font-size:11px;color:rgba(255,255,255,0.25)}
.ft a{color:rgba(255,255,255,0.4);text-decoration:none;margin:0 10px}
@media(max-width:420px){.key-stat{grid-template-columns:repeat(2,1fr)}}
</style></head><body>
<div class="hero-wrap">
<div class="hero-bg"></div>
<div class="hero-grid"></div>
<div class="c">
<nav class="nav"><a href="/" class="nav-logo"><img src="/logo.webp" alt="KR"><span>KOFFEE REVIEW</span></a><div class="nav-links"><a href="/intelligence">Intelligence</a><a href="/explore">Explore</a></div></nav>
<div class="bread"><a href="/intelligence">Intelligence</a> › Roaster Rankings</div>
<div class="hero">
<img src="/logo.webp" alt="Koffee Review" class="hero-logo">
<div class="hero-eyebrow">ANALYSIS · LIVE DATA</div>
<h1>ROASTER PERFORMANCE RANKINGS</h1>
<p class="hero-sub">Which coffee roasters produce the highest-scoring cafes? ${totalRoasters} roasters ranked by the average score of cafes using their beans.</p>
<div class="hero-line"></div>
</div>
</div>
</div>
<div class="c">
<div class="key-stat">
<div class="ks"><div class="ks-n">${totalRoasters}</div><div class="ks-l">ROASTERS RANKED</div></div>
<div class="ks"><div class="ks-n">${cafesWithRoaster}</div><div class="ks-l">CAFES WITH DATA</div></div>
<div class="ks"><div class="ks-n">${coveragePct}%</div><div class="ks-l">COVERAGE</div></div>
<div class="ks"><div class="ks-n">${esc(top.name.split(" ")[0])}</div><div class="ks-l">#1 ROASTER</div></div>
</div>

<div class="finding">
<div class="finding-label">KEY FINDING</div>
<div class="finding-text">${esc(top.name)} leads with ${top.avgStr}/10 average across ${top.count} cafes.</div>
<div class="finding-sub">${top.mustVisit||0} of ${top.count} cafes using ${esc(top.name)} beans score Must Visit (7.5+). Their highest-scoring outlet is ${esc(top.topName)} in ${esc(top.topSub)} at ${top.topScore.toFixed(1)}/10.</div>
</div>

<h2>FULL ROASTER RANKINGS</h2>
<p class="h2-sub">Roasters supplying 3+ reviewed cafes, ranked by average cafe score.</p>
${ranked.map(function(r,i){var barW=Math.round((r.avg/10)*100);return'<div class="rank-card"><div class="rank-pos">'+(i+1)+'</div><div class="rank-score" style="color:'+gc(r.avgStr)+'">'+r.avgStr+'</div><div class="rank-info"><div class="rank-name">'+esc(r.name)+'</div><div class="rank-meta">'+r.count+' cafes · '+r.suburbCount+' suburbs · '+r.mvPct+'% must visit · Top: '+esc(r.topName)+' ('+r.topScore.toFixed(1)+')</div></div><div class="rank-bar"><div class="rank-bar-fill" style="width:'+barW+'%"></div></div></div>';}).join("")}

${rising.length>0?'<h2>RISING ROASTERS</h2><p class="h2-sub">Only 2 cafes reviewed but showing high scores. Watch these roasters.</p><table class="sub-table"><thead><tr><th>ROASTER</th><th>CAFES</th><th>AVG SCORE</th><th>TOP CAFE</th></tr></thead><tbody>'+rising.map(function(r){return'<tr><td>'+esc(r.name)+'</td><td>'+r.count+'</td><td style="color:'+gc(r.avgStr)+'">'+r.avgStr+'</td><td>'+esc(r.topName)+' ('+r.topScore.toFixed(1)+')</td></tr>';}).join("")+'</tbody></table>':''}

<h2>MOST CONSISTENT ROASTERS</h2>
<p class="h2-sub">Smallest gap between highest and lowest cafe scores. Reliable quality everywhere.</p>
<table class="sub-table">
<thead><tr><th>ROASTER</th><th>CAFES</th><th>AVG SCORE</th><th>SCORE RANGE</th></tr></thead>
<tbody>${consistent.map(function(r){return'<tr><td>'+esc(r.name)+'</td><td>'+r.count+'</td><td style="color:'+gc(r.avgStr)+'">'+r.avgStr+'</td><td>±'+r.consistency+'</td></tr>';}).join("")}</tbody>
</table>

<h2>HIGHEST MUST-VISIT RATE</h2>
<p class="h2-sub">Roasters where the highest percentage of their cafes score 7.5+.</p>
<table class="sub-table">
<thead><tr><th>ROASTER</th><th>MUST VISIT</th><th>TOTAL</th><th>RATE</th></tr></thead>
<tbody>${mvLeaders.map(function(r){return'<tr><td>'+esc(r.name)+'</td><td style="color:#4ade80">'+r.mustVisit+'</td><td>'+r.count+'</td><td style="color:#d4af60">'+r.mvPct+'%</td></tr>';}).join("")}</tbody>
</table>

<h2>WIDEST REACH</h2>
<p class="h2-sub">Roasters found across the most suburbs.</p>
<table class="sub-table">
<thead><tr><th>ROASTER</th><th>SUBURBS</th><th>CAFES</th><th>AVG SCORE</th></tr></thead>
<tbody>${widespread.map(function(r){return'<tr><td>'+esc(r.name)+'</td><td style="color:#d4af60">'+r.suburbCount+'</td><td>'+r.count+'</td><td style="color:'+gc(r.avgStr)+'">'+r.avgStr+'</td></tr>';}).join("")}</tbody>
</table>

<div class="related">
<div class="related-label">RELATED READING</div>
<a href="/blog/roaster-rankings-best-cafes"><span>›</span> Blog: Roaster Rankings — Best Cafes by Roaster</a>
<a href="/blog/own-roast-cafes-queensland"><span>›</span> Blog: Own-Roast Cafes in Queensland</a>
<a href="/blog/coffee-bean-origins-guide"><span>›</span> Blog: Coffee Bean Origins Guide</a>
<a href="/roaster"><span>›</span> Browse All Roasters</a>
</div>

<div class="method">
<h3>METHODOLOGY</h3>
<p>Roasters are ranked by the arithmetic mean of all cafe scores where that roaster is listed as the primary bean supplier. ${coveragePct}% of reviewed cafes (${cafesWithRoaster} of ${totalCafes}) have roaster data recorded. Only roasters supplying 3+ reviewed cafes qualify for the main ranking. Rising roasters (2 cafes) are listed separately. Roaster names are normalised to group minor variations. All data updates live as new reviews are published.</p>
</div>
<div class="cite">
<div class="cite-label">CITE THIS REPORT</div>
<div class="cite-text">Koffee Review (2026). Roaster Performance Rankings. koffeereview.com.au/roaster-rankings. Based on ${cafesWithRoaster} cafes with roaster data from ${totalCafes} total reviews.</div>
</div>
<footer class="ft"><a href="/intelligence">Intelligence</a><a href="/explore">Explore</a><a href="/leaderboard">Leaderboard</a></footer>
</div></body></html>`);
  }catch(e){res.status(500).send("Error: "+(e.message||"unknown"));}
}
