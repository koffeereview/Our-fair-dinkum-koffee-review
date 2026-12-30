const SHEET_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRYEU8Khk3R5I879v3FcXPqhq0aCXa2ZWM1BwwJOyUitx2Boak_AFTOkwvB8qQrKIeU55NM4htFjHbI/pub?gid=0&single=true&output=csv";

function esc(s){return(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function splitCSV(line){var r=[],c="",q=false;for(var i=0;i<line.length;i++){var ch=line[i];if(ch==='"')q=!q;else if(ch===","&&!q){r.push(c.trim());c="";}else c+=ch;}r.push(c.trim());return r;}
function makeSlug(n,s){return(n+"-"+s).toLowerCase().replace(/[^a-z0-9\s-]/g,"").replace(/\s+/g,"-").replace(/-+/g,"-").trim();}
function gc(s){if(s>=9.1)return"#ffffff";if(s>=8.1)return"#4ade80";if(s>=7.5)return"#2dd4bf";if(s>=7.1)return"#2dd4bf";if(s>=6.5)return"#facc15";if(s>=6.1)return"#facc15";if(s>=5.5)return"#fb923c";if(s>=5.1)return"#fb923c";return"#f87171";}
function gv(s){if(s>=9.1)return"GOAT";if(s>=8.1)return"ELITE";if(s>=7.5)return"MUST VISIT";if(s>=7.1)return"GREAT";if(s>=6.5)return"GOOD";if(s>=6.1)return"SOLID";if(s>=5.5)return"DECENT";if(s>=5.1)return"AVERAGE";return"BELOW AVG";}

export default async function handler(req,res){
  try{
    var response=await fetch(SHEET_URL);var text=await response.text();
    var lines=text.split("\n").filter(function(l){return l.trim();});
    var h=splitCSV(lines[0]).map(function(x){return x.trim().toLowerCase();});
    var ni=h.indexOf("name"),si=h.indexOf("suburb"),ci=h.indexOf("city"),sci=h.indexOf("score"),noi=h.indexOf("notes"),lati=h.indexOf("lat"),lngi=h.indexOf("lng");
    var cafes=[];
    var suburbMap={};
    for(var i=1;i<lines.length;i++){try{var p=splitCSV(lines[i]);var n=(p[ni]||"").trim();if(!n)continue;var sc=parseFloat(p[sci])||0;if(sc<=0)continue;
    var city=(p[ci]||"").trim();var coi=h.indexOf("country");var country=(p[coi]||"").trim();if(country&&country.toLowerCase()!=="australia")continue;
    var lat=parseFloat(p[lati])||0;var lng=parseFloat(p[lngi])||0;if(!lat||!lng)continue;
    var suburb=(p[si]||"").trim();
    var notes=(p[noi]||"").trim();
    cafes.push({n:n,s:suburb,c:city,sc:sc,sl:makeSlug(n,suburb),lat:lat,lng:lng,notes:notes.substring(0,120)});
    // Build suburb centroids
    var sk=suburb.toLowerCase();
    if(!suburbMap[sk])suburbMap[sk]={name:suburb,city:city,lats:[],lngs:[],count:0};
    suburbMap[sk].lats.push(lat);suburbMap[sk].lngs.push(lng);suburbMap[sk].count++;
    }catch(e){}}

    // Calculate suburb centroids
    var suburbs=Object.keys(suburbMap).map(function(k){
      var s=suburbMap[k];
      var avgLat=s.lats.reduce(function(a,b){return a+b;},0)/s.lats.length;
      var avgLng=s.lngs.reduce(function(a,b){return a+b;},0)/s.lngs.length;
      return{name:s.name,city:s.city,lat:avgLat,lng:avgLng,count:s.count};
    }).sort(function(a,b){return a.name.localeCompare(b.name);});

    var cafesJSON=JSON.stringify(cafes);
    var suburbsJSON=JSON.stringify(suburbs);
    var year=new Date().getFullYear();

    res.setHeader("Content-Type","text/html; charset=utf-8");
    res.setHeader("Cache-Control","public, s-maxage=3600, stale-while-revalidate=86400");
    res.status(200).send(`<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Personalised Coffee Finder ${year} | Koffee Review</title>
<meta name="description" content="Tell us where you are and how far you'll drive. We'll find the highest-scored cafes near you from 600+ independent reviews.">
<link rel="canonical" href="https://koffeereview.com.au/coffee-finder">
<link rel="icon" href="/logo.webp">
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#0a0a0c;color:#e2e8f0;font-family:'DM Sans',sans-serif;-webkit-font-smoothing:antialiased;min-height:100vh}
.c{max-width:600px;margin:0 auto;padding:0 20px 60px}
.nav{display:flex;align-items:center;justify-content:space-between;padding:14px 0;border-bottom:1px solid rgba(255,255,255,0.06)}
.nav-logo{display:flex;align-items:center;gap:10px;text-decoration:none}
.nav-logo img{width:34px;height:34px;border-radius:50%}
.nav-logo span{font-family:'Bebas Neue',sans-serif;font-size:15px;letter-spacing:3px;color:#E6C073}
.nav-links{display:flex;gap:14px}
.nav-links a{font-size:12px;color:rgba(255,255,255,0.45);text-decoration:none}

/* Hero */
.hero{text-align:center;padding:36px 0 28px}
.hero-label{font-size:10px;letter-spacing:3px;color:rgba(230,192,115,0.5);margin-bottom:8px}
.hero h1{font-family:'Bebas Neue',sans-serif;font-size:clamp(30px,8vw,48px);letter-spacing:2px;color:#fff;line-height:1.1}
.hero h1 span{color:#E6C073}
.hero-sub{font-size:14px;color:rgba(255,255,255,0.4);margin-top:10px;line-height:1.6}

/* Location input */
.input-section{margin-bottom:24px}
.section-label{font-size:10px;letter-spacing:3px;color:rgba(230,192,115,0.5);margin-bottom:12px;font-weight:600}
.geo-btn{width:100%;padding:16px 20px;border-radius:16px;background:linear-gradient(135deg,rgba(230,192,115,0.12),rgba(230,192,115,0.04));border:1.5px solid rgba(230,192,115,0.25);color:#E6C073;font-size:14px;font-weight:600;cursor:pointer;font-family:'DM Sans',sans-serif;display:flex;align-items:center;justify-content:center;gap:10px;transition:all 0.2s;margin-bottom:12px}
.geo-btn:hover{background:linear-gradient(135deg,rgba(230,192,115,0.18),rgba(230,192,115,0.08));border-color:rgba(230,192,115,0.4);transform:translateY(-1px)}
.geo-btn:active{transform:translateY(0)}
.geo-btn.locating{opacity:0.7;pointer-events:none}
.geo-btn svg{width:18px;height:18px;flex-shrink:0}
.divider{display:flex;align-items:center;gap:14px;margin:14px 0;color:rgba(255,255,255,0.2);font-size:11px;letter-spacing:2px}
.divider::before,.divider::after{content:'';flex:1;height:1px;background:rgba(255,255,255,0.06)}
.search-wrap{position:relative}
.search-input{width:100%;padding:14px 18px;border-radius:14px;background:rgba(255,255,255,0.04);border:1.5px solid rgba(255,255,255,0.08);color:#fff;font-size:14px;font-family:'DM Sans',sans-serif;outline:none;transition:border 0.2s}
.search-input::placeholder{color:rgba(255,255,255,0.25)}
.search-input:focus{border-color:rgba(230,192,115,0.3)}
.dropdown{position:absolute;top:100%;left:0;right:0;background:#1a1a1f;border:1px solid rgba(255,255,255,0.1);border-radius:14px;margin-top:4px;max-height:220px;overflow-y:auto;z-index:100;display:none}
.dropdown.show{display:block}
.dd-item{padding:12px 18px;font-size:13px;color:rgba(255,255,255,0.6);cursor:pointer;border-bottom:1px solid rgba(255,255,255,0.03);transition:background 0.1s}
.dd-item:last-child{border:none}
.dd-item:hover,.dd-item.active{background:rgba(230,192,115,0.06);color:#E6C073}
.dd-item small{color:rgba(255,255,255,0.25);margin-left:6px}
.dropdown::-webkit-scrollbar{width:4px}
.dropdown::-webkit-scrollbar-track{background:transparent}
.dropdown::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.08);border-radius:4px}

/* Radius pills */
.radius-row{display:flex;gap:8px;flex-wrap:wrap}
.r-pill{flex:1;min-width:0;padding:14px 8px;border-radius:14px;background:rgba(255,255,255,0.03);border:1.5px solid rgba(255,255,255,0.06);color:rgba(255,255,255,0.45);font-size:13px;text-align:center;cursor:pointer;font-family:'DM Sans',sans-serif;transition:all 0.15s}
.r-pill:hover{border-color:rgba(255,255,255,0.15)}
.r-pill.selected{border-color:#E6C073;color:#E6C073;background:rgba(230,192,115,0.08)}
.r-pill .r-num{font-family:'Bebas Neue',sans-serif;font-size:24px;display:block;line-height:1;margin-bottom:2px}
.r-pill .r-unit{font-size:9px;letter-spacing:2px;text-transform:uppercase}

/* CTA */
.find-btn{width:100%;padding:18px;border-radius:16px;background:#E6C073;border:none;color:#0a0a0c;font-size:15px;font-weight:700;cursor:pointer;font-family:'DM Sans',sans-serif;margin-top:24px;transition:all 0.2s;letter-spacing:0.5px}
.find-btn:hover{background:#d4ad60;transform:translateY(-1px);box-shadow:0 8px 24px rgba(230,192,115,0.2)}
.find-btn:active{transform:translateY(0)}
.find-btn:disabled{opacity:0.3;cursor:not-allowed;transform:none;box-shadow:none}

/* Location display */
.loc-display{display:flex;align-items:center;gap:10px;padding:12px 16px;border-radius:12px;background:rgba(78,205,120,0.06);border:1px solid rgba(78,205,120,0.15);margin-bottom:16px;color:#4ade80;font-size:13px}
.loc-display svg{width:16px;height:16px;flex-shrink:0}
.loc-clear{margin-left:auto;padding:4px 10px;border-radius:8px;background:rgba(255,255,255,0.06);border:none;color:rgba(255,255,255,0.4);font-size:11px;cursor:pointer;font-family:'DM Sans',sans-serif}

/* Results */
.results-wrap{display:none;animation:fadeUp 0.4s ease}
@keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
.results-header{text-align:center;margin:8px 0 20px}
.results-header h2{font-family:'Bebas Neue',sans-serif;font-size:26px;letter-spacing:2px;color:#E6C073}
.results-header p{font-size:12px;color:rgba(255,255,255,0.35);margin-top:4px}

/* Result card */
.res-card{display:block;text-decoration:none;color:inherit;background:rgba(255,255,255,0.025);border:1px solid rgba(255,255,255,0.06);border-radius:20px;padding:20px;margin-bottom:14px;transition:all 0.25s;position:relative;overflow:hidden}
.res-card::before{content:'';position:absolute;top:0;left:0;right:0;height:3px;background:linear-gradient(90deg,transparent,var(--card-color),transparent);opacity:0;transition:opacity 0.25s}
.res-card:hover{border-color:rgba(230,192,115,0.2);transform:translateY(-2px);box-shadow:0 8px 32px rgba(0,0,0,0.3)}
.res-card:hover::before{opacity:1}
.res-rank{position:absolute;top:14px;right:16px;font-family:'Bebas Neue',sans-serif;font-size:36px;color:rgba(255,255,255,0.04);line-height:1}
.res-top{display:flex;align-items:center;gap:16px;margin-bottom:14px}
.res-ring{width:64px;height:64px;border-radius:50%;border:2.5px solid var(--card-color);display:flex;flex-direction:column;align-items:center;justify-content:center;flex-shrink:0;position:relative}
.res-score{font-family:'Bebas Neue',sans-serif;font-size:26px;color:var(--card-color);line-height:1}
.res-denom{font-size:9px;color:rgba(255,255,255,0.25);margin-top:-1px}
.res-info{flex:1;min-width:0}
.res-name{font-size:16px;font-weight:700;color:#fff;margin-bottom:3px;line-height:1.3}
.res-loc{font-size:12px;color:rgba(255,255,255,0.35)}
.res-badges{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}
.res-verdict{padding:4px 12px;border-radius:20px;font-size:9px;font-weight:700;letter-spacing:1.5px;background:color-mix(in srgb,var(--card-color) 10%,transparent);color:var(--card-color);border:1px solid color-mix(in srgb,var(--card-color) 25%,transparent)}
.res-dist{padding:4px 12px;border-radius:20px;font-size:10px;color:rgba(255,255,255,0.4);background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.06)}
.res-notes{font-size:12px;color:rgba(255,255,255,0.4);line-height:1.6;font-style:italic;padding:12px 0 0;border-top:1px solid rgba(255,255,255,0.04)}
.res-notes::before{content:'"'}
.res-notes::after{content:'"'}
.res-arrow{display:flex;align-items:center;gap:6px;margin-top:12px;font-size:11px;color:#E6C073;letter-spacing:1px;font-weight:600}

/* No results */
.no-results{text-align:center;padding:40px 20px;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:20px;margin:16px 0}
.no-results h3{font-family:'Bebas Neue',sans-serif;font-size:22px;color:rgba(255,255,255,0.5);margin-bottom:8px}
.no-results p{font-size:13px;color:rgba(255,255,255,0.3);line-height:1.5}

/* Reset / links */
.bottom-links{margin-top:24px;display:flex;flex-direction:column;gap:8px}
.bottom-link{display:flex;align-items:center;justify-content:space-between;padding:13px 16px;border-radius:14px;text-decoration:none;font-size:13px;transition:border 0.2s}
.bl-gold{background:rgba(230,192,115,0.03);border:1px solid rgba(230,192,115,0.12);color:#E6C073}
.bl-muted{background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);color:rgba(255,255,255,0.5)}

.ft{margin-top:32px;padding:20px 0;border-top:1px solid rgba(255,255,255,0.04);text-align:center;font-size:11px;color:rgba(255,255,255,0.3)}
.ft a{color:rgba(255,255,255,0.5);text-decoration:none;margin:0 8px}
.ft a:hover{color:#E6C073}

@media(max-width:480px){
  .res-ring{width:54px;height:54px}
  .res-score{font-size:22px}
  .r-pill .r-num{font-size:20px}
}
</style>
</head>
<body>
<div class="c">

<nav class="nav">
  <a href="/" class="nav-logo"><img src="/logo.webp" alt="KR"><span>KOFFEE REVIEW</span></a>
  <div class="nav-links"><a href="/explore">Explore</a><a href="/leaderboard">Leaderboard</a></div>
</nav>

<div class="hero">
  <div class="hero-label">PERSONALISED COFFEE FINDER</div>
  <h1>Find the <span>Best Coffee</span> Near You</h1>
  <p class="hero-sub">Tell us where you are and how far you'll go. We'll rank the highest-scored cafes within your radius from 600+ independent reviews.</p>
</div>

<div id="inputArea">

  <!-- Location -->
  <div class="input-section">
    <div class="section-label">1 &mdash; YOUR LOCATION</div>
    <div id="locSet" style="display:none"></div>
    <div id="locInput">
      <button class="geo-btn" id="geoBtn" onclick="geoLocate()">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/><circle cx="12" cy="12" r="8"/></svg>
        Use My Current Location
      </button>
      <div class="divider">OR</div>
      <div class="search-wrap">
        <input class="search-input" id="suburbInput" type="text" placeholder="Type your suburb..." autocomplete="off">
        <div class="dropdown" id="dropdown"></div>
      </div>
    </div>
  </div>

  <!-- Radius -->
  <div class="input-section">
    <div class="section-label">2 &mdash; HOW FAR WILL YOU GO?</div>
    <div class="radius-row">
      <div class="r-pill" data-r="5" onclick="pickRadius(5,this)"><span class="r-num">5</span><span class="r-unit">min drive</span></div>
      <div class="r-pill selected" data-r="10" onclick="pickRadius(10,this)"><span class="r-num">10</span><span class="r-unit">min drive</span></div>
      <div class="r-pill" data-r="15" onclick="pickRadius(15,this)"><span class="r-num">15</span><span class="r-unit">min drive</span></div>
      <div class="r-pill" data-r="20" onclick="pickRadius(20,this)"><span class="r-num">20</span><span class="r-unit">min drive</span></div>
    </div>
  </div>

  <button class="find-btn" id="findBtn" onclick="findCoffee()" disabled>Find My Coffee</button>
</div>

<div class="results-wrap" id="resultsWrap"></div>

<div class="bottom-links">
  <a href="/find-my-coffee" class="bottom-link bl-gold">Find Coffee by Taste Preference &rarr;</a>
  <a href="/coffee-near" class="bottom-link bl-muted">Coffee Near Landmarks &rarr;</a>
  <a href="/explore" class="bottom-link bl-muted">Explore All Cafes &rarr;</a>
</div>

<footer class="ft"><a href="/explore">Explore</a><a href="/leaderboard">Leaderboard</a><a href="/blog">Blog</a></footer>

</div>

<script>
var CAFES=${cafesJSON};
var SUBURBS=${suburbsJSON};
var userLat=null,userLng=null,userLocName="";
var radius=10; // default

// Haversine distance in km
function hav(lat1,lng1,lat2,lng2){
  var R=6371;
  var dLat=(lat2-lat1)*Math.PI/180;
  var dLon=(lng2-lng1)*Math.PI/180;
  var a=Math.sin(dLat/2)*Math.sin(dLat/2)+Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)*Math.sin(dLon/2);
  return R*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
}

// Approx drive time radius to km (urban Australian driving ~35-40km/h avg with lights)
function radiusToKm(mins){
  if(mins<=5)return 3;
  if(mins<=10)return 7;
  if(mins<=15)return 11;
  return 15;
}

// Score color
function gc(s){if(s>=9.1)return"#ffffff";if(s>=8.1)return"#4ade80";if(s>=7.5)return"#2dd4bf";if(s>=7.1)return"#2dd4bf";if(s>=6.5)return"#facc15";if(s>=6.1)return"#facc15";if(s>=5.5)return"#fb923c";if(s>=5.1)return"#fb923c";return"#f87171";}
function gv(s){if(s>=9.1)return"GOAT";if(s>=8.1)return"ELITE";if(s>=7.5)return"MUST VISIT";if(s>=7.1)return"GREAT";if(s>=6.5)return"GOOD";if(s>=6.1)return"SOLID";if(s>=5.5)return"DECENT";if(s>=5.1)return"AVERAGE";return"BELOW AVG";}

// Geolocation
function geoLocate(){
  var btn=document.getElementById("geoBtn");
  btn.classList.add("locating");
  btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="animation:spin 1s linear infinite"><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/><circle cx="12" cy="12" r="8"/></svg>Locating...';
  if(!navigator.geolocation){
    btn.classList.remove("locating");
    btn.innerHTML='Location not supported on this browser';
    setTimeout(function(){btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/><circle cx="12" cy="12" r="8"/></svg>Use My Current Location';},3000);
    return;
  }
  navigator.geolocation.getCurrentPosition(function(pos){
    userLat=pos.coords.latitude;
    userLng=pos.coords.longitude;
    // Find nearest suburb name
    var closest=null,minD=Infinity;
    SUBURBS.forEach(function(s){var d=hav(userLat,userLng,s.lat,s.lng);if(d<minD){minD=d;closest=s;}});
    userLocName=closest?("Near "+closest.name+", "+closest.city):"Your location";
    setLocation();
  },function(err){
    btn.classList.remove("locating");
    btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/><circle cx="12" cy="12" r="8"/></svg>Location access denied — type your suburb below';
    setTimeout(function(){btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/><circle cx="12" cy="12" r="8"/></svg>Use My Current Location';},4000);
  },{enableHighAccuracy:true,timeout:10000});
}

function setLocation(){
  document.getElementById("locInput").style.display="none";
  document.getElementById("locSet").style.display="block";
  document.getElementById("locSet").innerHTML='<div class="loc-display"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg><span>'+userLocName+'</span><button class="loc-clear" onclick="clearLoc()">Change</button></div>';
  document.getElementById("findBtn").disabled=false;
}

function clearLoc(){
  userLat=null;userLng=null;userLocName="";
  document.getElementById("locInput").style.display="block";
  document.getElementById("locSet").style.display="none";
  document.getElementById("findBtn").disabled=true;
  document.getElementById("suburbInput").value="";
  document.getElementById("resultsWrap").style.display="none";
  document.getElementById("resultsWrap").innerHTML="";
  document.getElementById("inputArea").style.display="block";
  var btn=document.getElementById("geoBtn");
  btn.classList.remove("locating");
  btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/><circle cx="12" cy="12" r="8"/></svg>Use My Current Location';
}

function pickRadius(r,el){
  radius=r;
  document.querySelectorAll(".r-pill").forEach(function(p){p.classList.remove("selected");});
  el.classList.add("selected");
  if(navigator.vibrate)navigator.vibrate(15);
}

// Suburb autocomplete
var subInput=document.getElementById("suburbInput");
var dd=document.getElementById("dropdown");
var ddIdx=-1;

subInput.addEventListener("input",function(){
  var v=this.value.trim().toLowerCase();
  if(v.length<2){dd.classList.remove("show");dd.innerHTML="";return;}
  var matches=SUBURBS.filter(function(s){return s.name.toLowerCase().indexOf(v)!==-1;}).slice(0,8);
  if(!matches.length){dd.classList.remove("show");dd.innerHTML="";return;}
  ddIdx=-1;
  dd.innerHTML=matches.map(function(s,i){
    return'<div class="dd-item" data-i="'+i+'" onclick="pickSuburb('+s.lat+','+s.lng+',\\''+s.name.replace(/'/g,"\\\\'")+', '+s.city.replace(/'/g,"\\\\'")+'\\')" onmouseenter="ddHover('+i+')">'+s.name+'<small>'+s.city+' ('+s.count+')</small></div>';
  }).join("");
  dd.classList.add("show");
});

subInput.addEventListener("keydown",function(e){
  var items=dd.querySelectorAll(".dd-item");
  if(!items.length)return;
  if(e.key==="ArrowDown"){e.preventDefault();ddIdx=Math.min(ddIdx+1,items.length-1);highlightDD(items);}
  else if(e.key==="ArrowUp"){e.preventDefault();ddIdx=Math.max(ddIdx-1,0);highlightDD(items);}
  else if(e.key==="Enter"&&ddIdx>=0){e.preventDefault();items[ddIdx].click();}
});

function highlightDD(items){
  items.forEach(function(it,i){it.classList.toggle("active",i===ddIdx);});
  if(ddIdx>=0)items[ddIdx].scrollIntoView({block:"nearest"});
}
function ddHover(i){ddIdx=i;highlightDD(dd.querySelectorAll(".dd-item"));}

function pickSuburb(lat,lng,name){
  userLat=lat;userLng=lng;userLocName=name;
  dd.classList.remove("show");
  subInput.value="";
  setLocation();
}

// Close dropdown on outside click
document.addEventListener("click",function(e){
  if(!e.target.closest(".search-wrap"))dd.classList.remove("show");
});

// Find coffee!
function findCoffee(){
  if(!userLat||!userLng)return;
  var maxKm=radiusToKm(radius);
  var results=CAFES.map(function(c){
    return{n:c.n,s:c.s,c:c.c,sc:c.sc,sl:c.sl,notes:c.notes,d:hav(userLat,userLng,c.lat,c.lng)};
  }).filter(function(c){return c.d<=maxKm;})
  .sort(function(a,b){return b.sc-a.sc;}) // Sort by score, best first
  .slice(0,3);

  var wrap=document.getElementById("resultsWrap");

  if(!results.length){
    wrap.innerHTML='<div class="no-results"><h3>No Reviewed Cafes in Range</h3><p>We haven\\u2019t reviewed any cafes within '+radius+' minutes of '+userLocName+' yet. Try expanding your radius or searching a different area.</p><div style="margin-top:16px"><button onclick="clearLoc()" style="padding:12px 24px;border-radius:12px;background:rgba(230,192,115,0.1);border:1px solid rgba(230,192,115,0.2);color:#E6C073;font-size:13px;cursor:pointer;font-family:DM Sans,sans-serif">Try Again</button></div></div>';
    wrap.style.display="block";
    document.getElementById("inputArea").style.display="none";
    return;
  }

  var html='<div class="results-header"><h2>Your Top '+results.length+' Match'+(results.length>1?'es':'')+'</h2><p>Within '+radius+' min of '+userLocName+' &mdash; ranked by score</p></div>';

  results.forEach(function(r,i){
    var col=gc(r.sc);
    var v=gv(r.sc);
    var dStr=r.d<1?(r.d*1000).toFixed(0)+"m":r.d.toFixed(1)+"km";
    var driveEst=Math.max(1,Math.round(r.d/0.6));
    html+='<a href="/review/'+r.sl+'" class="res-card" style="--card-color:'+col+'">';
    html+='<div class="res-rank">#'+(i+1)+'</div>';
    html+='<div class="res-top">';
    html+='<div class="res-ring"><span class="res-score">'+r.sc.toFixed(1)+'</span><span class="res-denom">/10</span></div>';
    html+='<div class="res-info"><div class="res-name">'+r.n+'</div><div class="res-loc">'+r.s+', '+r.c+'</div></div>';
    html+='</div>';
    html+='<div class="res-badges"><span class="res-verdict">'+v+'</span><span class="res-dist">'+dStr+' away &middot; ~'+driveEst+' min</span></div>';
    if(r.notes){html+='<div class="res-notes">'+r.notes+(r.notes.length>=118?"...":"")+' </div>';}
    html+='<div class="res-arrow">READ FULL REVIEW &rarr;</div>';
    html+='</a>';
  });

  html+='<div style="text-align:center;margin-top:20px"><button onclick="tryAgain()" style="padding:14px 32px;border-radius:14px;background:rgba(230,192,115,0.1);border:1px solid rgba(230,192,115,0.2);color:#E6C073;font-size:14px;font-weight:600;cursor:pointer;font-family:DM Sans,sans-serif;transition:all 0.2s">Search Again</button></div>';

  wrap.innerHTML=html;
  wrap.style.display="block";
  document.getElementById("inputArea").style.display="none";
  window.scrollTo({top:0,behavior:'smooth'});
}

function tryAgain(){
  document.getElementById("resultsWrap").style.display="none";
  document.getElementById("resultsWrap").innerHTML="";
  document.getElementById("inputArea").style.display="block";
}
</script>
<style>@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}</style>
</body></html>`);
  }catch(e){res.status(500).send("Error: "+(e.message||"unknown"));}
}
