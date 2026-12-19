module.exports = async function(req, res) {
  var SHEET_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRYEU8Khk3R5I879v3FcXPqhq0aCXa2ZWM1BwwJOyUitx2Boak_AFTOkwvB8qQrKIeU55NM4htFjHbI/pub?gid=0&single=true&output=csv";
  var SPAIN = ["barcelona","catalonia","spain"];
  var year = new Date().getFullYear();

  // Fetch cafe data for recommendations
  var cafes = [];
  try {
    var controller = new AbortController();
    var tid = setTimeout(function(){ controller.abort(); }, 6000);
    var resp = await fetch(SHEET_URL, { signal: controller.signal });
    clearTimeout(tid);
    if (resp.ok) {
      var text = await resp.text();
      var lines = text.split("\n").filter(function(l){ return l.trim(); });
      if (lines.length > 1) {
        var hdr = lines[0].split(",").map(function(h){ return h.trim().toLowerCase().replace(/"/g,""); });
        var ni=hdr.indexOf("name"), si=hdr.indexOf("suburb"), ci=hdr.indexOf("city"), sci=hdr.indexOf("score");
        for (var i=1; i<lines.length; i++) {
          try {
            var p = []; var cur=""; var q=false;
            for(var j=0;j<lines[i].length;j++){var ch=lines[i][j];if(ch==='"')q=!q;else if(ch===","&&!q){p.push(cur.trim());cur="";}else cur+=ch;}
            p.push(cur.trim());
            var n=(p[ni]||"").replace(/"/g,"").trim();
            var sub=(p[si]||"").replace(/"/g,"").trim();
            var city=(p[ci]||"").replace(/"/g,"").trim();
            var sc=parseFloat((p[sci]||"0").replace(/"/g,""))||0;
            if(!n||!sub||sc<=0)continue;
            if(SPAIN.indexOf(city.toLowerCase())!==-1)continue;
            var slug=(n+"-"+sub).toLowerCase().replace(/[^a-z0-9\s-]/g,"").replace(/\s+/g,"-").replace(/-+/g,"-");
            cafes.push({name:n,suburb:sub,city:city,score:sc,slug:slug});
          } catch(e){}
        }
      }
    }
  } catch(e){}

  // Serialize cafe data for client-side use (top 100 by score for recommendations)
  cafes.sort(function(a,b){ return b.score - a.score; });
  var topCafes = cafes.slice(0, 100);
  var cafesJSON = JSON.stringify(topCafes);

  var html = `<!DOCTYPE html><html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Rate My Coffee Order | Koffee Review</title>
<meta name="description" content="Build your coffee order and find out what it says about you. Get a coffee credibility score and discover what your choices reveal about your personality.">
<link rel="canonical" href="https://koffeereview.com.au/rate-my-order">
<meta name="robots" content="index,follow">
<meta property="og:title" content="Rate My Coffee Order | Koffee Review">
<meta property="og:description" content="What does your coffee order say about you? Build your order and find out.">
<meta property="og:url" content="https://koffeereview.com.au/rate-my-order">
<meta property="og:image" content="https://koffeereview.com.au/logo.webp">
<link rel="icon" href="/logo.webp">
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#0a0a0c;color:#d4d4d4;font-family:"DM Sans",sans-serif;min-height:100vh;-webkit-font-smoothing:antialiased}
.c{max-width:640px;margin:0 auto;padding:0 20px 60px}
.header{display:flex;align-items:center;justify-content:center;padding:18px 0;border-bottom:1px solid rgba(230,192,115,0.06)}
.header a{display:flex;align-items:center;gap:10px;text-decoration:none}
.header img{width:36px;height:36px;border-radius:50%;border:1.5px solid rgba(230,192,115,0.25)}
.header span{font-family:"Bebas Neue",sans-serif;font-size:16px;letter-spacing:4px;color:#E6C073}
.hero{text-align:center;padding:28px 0 20px}
.hero-tag{display:inline-block;padding:4px 16px;border-radius:20px;font-size:9px;font-weight:700;letter-spacing:3px;color:#E6C073;border:1px solid rgba(230,192,115,0.2);background:rgba(230,192,115,0.06);margin-bottom:14px}
h1{font-family:"Bebas Neue",sans-serif;font-size:clamp(36px,9vw,52px);letter-spacing:4px;color:#fff;margin-bottom:8px;line-height:1}
.hero-sub{font-size:13px;color:rgba(255,255,255,0.4);line-height:1.7;max-width:460px;margin:0 auto}
.gold-line{height:1px;background:linear-gradient(90deg,transparent,rgba(230,192,115,0.35),transparent);margin:20px 0}

/* Order Builder */
.builder{display:none}
.builder.active{display:block}
.step-indicator{display:flex;justify-content:center;gap:6px;margin-bottom:24px}
.step-dot{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,0.1);transition:all 0.3s}
.step-dot.active{background:#E6C073;box-shadow:0 0 8px rgba(230,192,115,0.4)}
.step-dot.done{background:rgba(230,192,115,0.4)}
.q-label{font-family:"Bebas Neue",sans-serif;font-size:22px;letter-spacing:2px;color:#fff;text-align:center;margin-bottom:6px}
.q-sub{font-size:12px;color:rgba(255,255,255,0.35);text-align:center;margin-bottom:20px}
.options{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
.options.single{grid-template-columns:1fr}
.opt{background:rgba(255,255,255,0.03);border:1.5px solid rgba(255,255,255,0.08);border-radius:14px;padding:16px;cursor:pointer;transition:all 0.25s;text-align:center}
.opt:hover{border-color:rgba(230,192,115,0.3);background:rgba(230,192,115,0.04)}
.opt.selected{border-color:#E6C073;background:rgba(230,192,115,0.08);box-shadow:0 0 16px rgba(230,192,115,0.1)}
.opt-emoji{font-size:28px;margin-bottom:6px}
.opt-name{font-size:14px;font-weight:600;color:#fff;margin-bottom:3px}
.opt-desc{font-size:11px;color:rgba(255,255,255,0.35);line-height:1.4}
.nav-row{display:flex;justify-content:space-between;margin-top:24px;gap:12px}
.btn{padding:12px 28px;border-radius:28px;font-family:"DM Sans",sans-serif;font-size:13px;font-weight:600;cursor:pointer;transition:all 0.25s;border:none}
.btn-back{background:rgba(255,255,255,0.05);color:rgba(255,255,255,0.5);border:1px solid rgba(255,255,255,0.08)}
.btn-back:hover{background:rgba(255,255,255,0.08)}
.btn-next{background:linear-gradient(135deg,#E6C073,#d4af60);color:#0a0a0c;flex:1;max-width:200px}
.btn-next:hover{box-shadow:0 4px 20px rgba(230,192,115,0.3)}
.btn-next:disabled{opacity:0.3;cursor:not-allowed}

/* Analysis Animation */
.analysis{display:none;text-align:center;padding:40px 0}
.analysis.active{display:block}
.analysis-ring{width:120px;height:120px;border-radius:50%;border:3px solid rgba(230,192,115,0.1);border-top-color:#E6C073;margin:0 auto 24px;animation:spin 1s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.analysis-text{font-size:13px;color:rgba(255,255,255,0.4);animation:pulse 1.5s ease-in-out infinite}
@keyframes pulse{0%,100%{opacity:0.4}50%{opacity:1}}
.analysis-steps{margin-top:16px;font-size:12px;color:rgba(230,192,115,0.5)}

/* Results */
.results{display:none}
.results.active{display:block}
.score-card{background:linear-gradient(145deg,rgba(230,192,115,0.08),rgba(230,192,115,0.02));border:1px solid rgba(230,192,115,0.2);border-radius:20px;padding:28px 24px;text-align:center;margin-bottom:24px;position:relative;overflow:hidden}
.score-card::before{content:"";position:absolute;top:-50%;left:-50%;width:200%;height:200%;background:radial-gradient(circle at center,rgba(230,192,115,0.03),transparent 60%);pointer-events:none}
.score-num{font-family:"Bebas Neue",sans-serif;font-size:72px;color:#E6C073;line-height:1;text-shadow:0 0 40px rgba(230,192,115,0.3)}
.score-label{font-size:10px;letter-spacing:3px;color:rgba(230,192,115,0.5);margin-top:4px;font-weight:700}
.score-verdict{font-family:"Bebas Neue",sans-serif;font-size:24px;letter-spacing:2px;color:#fff;margin-top:12px}
.order-summary{font-size:12px;color:rgba(255,255,255,0.35);margin-top:8px;line-height:1.6}

.insight-card{background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:16px;padding:20px;margin-bottom:14px}
.insight-label{font-size:9px;letter-spacing:3px;color:rgba(230,192,115,0.5);font-weight:700;margin-bottom:8px}
.insight-title{font-family:"Bebas Neue",sans-serif;font-size:18px;letter-spacing:1px;color:#fff;margin-bottom:8px}
.insight-text{font-size:13px;color:rgba(255,255,255,0.5);line-height:1.8}

.rec-section{margin-top:24px}
.rec-title{font-family:"Bebas Neue",sans-serif;font-size:18px;letter-spacing:2px;color:#fff;margin-bottom:12px;text-align:center}
.rec-card{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:12px;margin-bottom:8px;text-decoration:none;transition:all 0.2s}
.rec-card:hover{border-color:rgba(230,192,115,0.3);background:rgba(230,192,115,0.04)}
.rec-info{flex:1}
.rec-name{font-size:14px;font-weight:600;color:#fff}
.rec-sub{font-size:11px;color:rgba(255,255,255,0.35);margin-top:2px}
.rec-score{font-family:"Bebas Neue",sans-serif;font-size:22px;color:#E6C073;margin-left:12px}

.share-row{display:flex;gap:10px;justify-content:center;margin-top:24px}
.share-btn{padding:12px 24px;border-radius:28px;font-size:12px;font-weight:600;cursor:pointer;border:none;transition:all 0.25s;font-family:"DM Sans",sans-serif}
.share-btn.gold{background:linear-gradient(135deg,#E6C073,#d4af60);color:#0a0a0c}
.share-btn.ghost{background:rgba(255,255,255,0.05);color:rgba(255,255,255,0.6);border:1px solid rgba(255,255,255,0.1)}
.share-btn:hover{transform:translateY(-1px)}
.toast{position:fixed;bottom:24px;left:50%;transform:translateX(-50%) translateY(80px);background:#E6C073;color:#0a0a0c;padding:10px 24px;border-radius:28px;font-size:13px;font-weight:600;opacity:0;transition:all 0.3s;z-index:99;pointer-events:none}
.toast.show{transform:translateX(-50%) translateY(0);opacity:1}

.retry-btn{display:inline-block;margin-top:20px;padding:12px 28px;border-radius:28px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);color:rgba(255,255,255,0.5);font-size:13px;font-weight:600;cursor:pointer;text-decoration:none;font-family:"DM Sans",sans-serif;transition:all 0.2s}
.retry-btn:hover{border-color:rgba(230,192,115,0.3);color:#E6C073}

.ft{margin-top:36px;padding-top:18px;border-top:1px solid rgba(255,255,255,0.04);text-align:center;font-size:11px;color:rgba(255,255,255,0.3)}
.ft a{color:rgba(255,255,255,0.45);text-decoration:none;margin:0 8px}
.ft a:hover{color:#E6C073}
@media(max-width:420px){.options{grid-template-columns:1fr}.score-num{font-size:56px}}
</style></head><body>
<div class="c">
<div class="header"><a href="/"><img src="/logo.webp" alt="Koffee Review"><span>KOFFEE REVIEW</span></a></div>
<div class="hero">
<div class="hero-tag">ORDER INTELLIGENCE</div>
<h1>RATE MY ORDER</h1>
<p class="hero-sub">Build your coffee order. We\u2019ll score it on coffee credibility and tell you what it says about you.</p>
</div>
<div class="gold-line"></div>

<!-- ORDER BUILDER -->
<div id="builder" class="builder active"></div>

<!-- ANALYSIS -->
<div id="analysis" class="analysis">
<div class="analysis-ring"></div>
<div class="analysis-text" id="analysis-text">Analysing your order...</div>
<div class="analysis-steps" id="analysis-steps"></div>
</div>

<!-- RESULTS -->
<div id="results" class="results"></div>

<div class="ft">
<div style="margin-bottom:8px">\u00a9 ${year} Koffee Review Pty Ltd</div>
<a href="/">Home</a><a href="/coffee-personality">Personality Quiz</a><a href="/explore">Explore</a><a href="/leaderboard">Leaderboard</a>
</div>
</div>

<div class="toast" id="toast"></div>

<script>
var CAFES = ${cafesJSON};

var STEPS = [
  {
    id: "drink",
    label: "WHAT ARE YOU DRINKING?",
    sub: "Pick your base drink",
    options: [
      { id:"espresso", emoji:"\u2615", name:"Espresso", desc:"Straight shot. No hiding.", score:14, tag:"purist" },
      { id:"long-black", emoji:"\u2615", name:"Long Black", desc:"Espresso + hot water. Classic.", score:13, tag:"refined" },
      { id:"flat-white", emoji:"\u2615", name:"Flat White", desc:"Microfoam + espresso. The Australian.", score:12, tag:"balanced" },
      { id:"latte", emoji:"\u2615", name:"Latte", desc:"More milk, smooth and easy.", score:10, tag:"approachable" },
      { id:"cappuccino", emoji:"\u2615", name:"Cappuccino", desc:"Foam on top. Traditional.", score:11, tag:"classic" },
      { id:"mocha", emoji:"\ud83c\udf6b", name:"Mocha", desc:"Chocolate + espresso + milk.", score:6, tag:"comfort" },
      { id:"chai", emoji:"\ud83c\udf3f", name:"Chai Latte", desc:"Spiced tea. No coffee.", score:4, tag:"alternative" },
      { id:"iced", emoji:"\ud83e\uddca", name:"Iced Coffee", desc:"Cold brew or iced latte.", score:9, tag:"modern" },
      { id:"matcha", emoji:"\ud83c\udf75", name:"Matcha Latte", desc:"Green tea power.", score:5, tag:"wellness" },
      { id:"filter", emoji:"\u2615", name:"Batch Brew / Filter", desc:"Slow drip. Patient coffee.", score:15, tag:"connoisseur" }
    ]
  },
  {
    id: "milk",
    label: "WHAT MILK?",
    sub: "Skip if you drink it black",
    options: [
      { id:"black", emoji:"\u26ab", name:"No Milk", desc:"Black. Full strength.", score:5, tag:"bold" },
      { id:"full", emoji:"\ud83e\udd5b", name:"Full Cream", desc:"Classic dairy. Rich body.", score:4, tag:"traditional" },
      { id:"skim", emoji:"\ud83e\udd5b", name:"Skim", desc:"Low fat. Lighter body.", score:2, tag:"health" },
      { id:"oat", emoji:"\ud83c\udf3e", name:"Oat Milk", desc:"Popular alt. Creamy.", score:3, tag:"modern" },
      { id:"almond", emoji:"\ud83c\udf30", name:"Almond Milk", desc:"Nutty. Lighter texture.", score:2, tag:"alternative" },
      { id:"soy", emoji:"\ud83e\udeda", name:"Soy Milk", desc:"The original alt milk.", score:3, tag:"og-alt" },
      { id:"coconut", emoji:"\ud83e\udd65", name:"Coconut Milk", desc:"Tropical vibes.", score:1, tag:"adventurous" }
    ]
  },
  {
    id: "sugar",
    label: "SUGAR?",
    sub: "Be honest",
    options: [
      { id:"none", emoji:"\u2728", name:"No Sugar", desc:"Tasting the actual coffee.", score:5, tag:"purist" },
      { id:"half", emoji:"\ud83e\uddc2", name:"Half / One", desc:"Just a touch.", score:3, tag:"moderate" },
      { id:"two", emoji:"\ud83e\uddc2", name:"Two Sugars", desc:"Sweet tooth.", score:1, tag:"sweet" },
      { id:"three-plus", emoji:"\ud83c\udf6c", name:"Three+", desc:"Dessert energy.", score:0, tag:"dessert" },
      { id:"honey", emoji:"\ud83c\udf6f", name:"Honey / Syrup", desc:"Flavoured sweetener.", score:1, tag:"flavour" },
      { id:"vanilla", emoji:"\ud83c\udf3c", name:"Vanilla / Caramel Shot", desc:"Flavour add-on.", score:0, tag:"flavoured" }
    ]
  },
  {
    id: "size",
    label: "WHAT SIZE?",
    sub: "Size matters in coffee",
    options: [
      { id:"small", emoji:"\ud83e\udd43", name:"Small / Regular", desc:"6-8oz. Proper ratio.", score:5, tag:"purist" },
      { id:"medium", emoji:"\u2615", name:"Medium", desc:"10-12oz. Standard.", score:3, tag:"standard" },
      { id:"large", emoji:"\ud83e\udd64", name:"Large", desc:"14-16oz. Milky.", score:1, tag:"volume" },
      { id:"xl", emoji:"\ud83c\udfe2", name:"Extra Large / Bucket", desc:"20oz+. Chain energy.", score:0, tag:"quantity" }
    ]
  },
  {
    id: "extras",
    label: "ANY EXTRAS?",
    sub: "The finishing touches",
    options: [
      { id:"none", emoji:"\u2714\ufe0f", name:"Nothing Extra", desc:"Order as it comes.", score:4, tag:"clean" },
      { id:"extra-shot", emoji:"\u26a1", name:"Extra Shot", desc:"More caffeine. More punch.", score:3, tag:"intense" },
      { id:"decaf", emoji:"\ud83d\ude34", name:"Decaf", desc:"All taste, no buzz.", score:2, tag:"mindful" },
      { id:"weak", emoji:"\ud83d\udca7", name:"Weak / 3/4 Shot", desc:"Softer extraction.", score:1, tag:"gentle" },
      { id:"hot", emoji:"\ud83c\udf21\ufe0f", name:"Extra Hot", desc:"Scalding. Burns the milk.", score:-2, tag:"risky" },
      { id:"chocolate", emoji:"\ud83c\udf6b", name:"Chocolate on Top", desc:"Cappuccino classic.", score:1, tag:"traditional" }
    ]
  },
  {
    id: "frequency",
    label: "HOW OFTEN?",
    sub: "Your coffee commitment level",
    options: [
      { id:"multiple", emoji:"\ud83d\udcaa", name:"Multiple a Day", desc:"Coffee is a lifestyle.", score:3, tag:"devoted" },
      { id:"daily", emoji:"\u2600\ufe0f", name:"Every Day", desc:"Morning ritual.", score:4, tag:"committed" },
      { id:"most-days", emoji:"\ud83d\udcc5", name:"Most Days", desc:"4-5 times a week.", score:3, tag:"regular" },
      { id:"sometimes", emoji:"\ud83e\udd37", name:"Sometimes", desc:"When the mood hits.", score:2, tag:"casual" },
      { id:"rarely", emoji:"\ud83c\udf1a", name:"Rarely", desc:"Social coffee drinker.", score:1, tag:"occasional" }
    ]
  }
];

var selections = {};
var currentStep = 0;
var builderEl = document.getElementById("builder");
var analysisEl = document.getElementById("analysis");
var resultsEl = document.getElementById("results");

function renderStep() {
  var step = STEPS[currentStep];
  var dots = "";
  for (var i=0; i<STEPS.length; i++) {
    dots += '<div class="step-dot'+(i<currentStep?' done':'')+(i===currentStep?' active':'')+'"></div>';
  }
  var opts = "";
  for (var j=0; j<step.options.length; j++) {
    var o = step.options[j];
    var sel = selections[step.id] === o.id ? " selected" : "";
    opts += '<div class="opt'+sel+'" data-id="'+o.id+'" onclick="selectOpt(this,\\''+step.id+'\\',\\''+o.id+'\\')">'
      +'<div class="opt-emoji">'+o.emoji+'</div>'
      +'<div class="opt-name">'+o.name+'</div>'
      +'<div class="opt-desc">'+o.desc+'</div></div>';
  }
  var backBtn = currentStep > 0 ? '<button class="btn btn-back" onclick="prevStep()">Back</button>' : '<div></div>';
  var nextLabel = currentStep === STEPS.length - 1 ? "Rate My Order" : "Next";
  var hasSelection = !!selections[step.id];
  builderEl.innerHTML = '<div class="step-indicator">'+dots+'</div>'
    +'<div class="q-label">'+step.label+'</div>'
    +'<div class="q-sub">'+step.sub+'</div>'
    +'<div class="options">'+opts+'</div>'
    +'<div class="nav-row">'+backBtn
    +'<button class="btn btn-next" id="nextBtn" onclick="nextStep()"'+(hasSelection?'':' disabled')+'>'+nextLabel+'</button></div>';
}

function selectOpt(el, stepId, optId) {
  selections[stepId] = optId;
  var opts = el.parentNode.children;
  for (var i=0; i<opts.length; i++) opts[i].classList.remove("selected");
  el.classList.add("selected");
  document.getElementById("nextBtn").disabled = false;
}

function prevStep() {
  if (currentStep > 0) { currentStep--; renderStep(); }
}

function nextStep() {
  if (!selections[STEPS[currentStep].id]) return;
  if (currentStep < STEPS.length - 1) {
    currentStep++;
    renderStep();
    window.scrollTo({top:0,behavior:"smooth"});
  } else {
    showAnalysis();
  }
}

function showAnalysis() {
  builderEl.classList.remove("active");
  analysisEl.classList.add("active");
  window.scrollTo({top:0,behavior:"smooth"});

  var msgs = [
    "Analysing your order...",
    "Checking coffee credibility...",
    "Cross-referencing 600+ cafe reviews...",
    "Reading your personality through your cup...",
    "Calculating your score..."
  ];
  var idx = 0;
  var atxt = document.getElementById("analysis-text");
  var asteps = document.getElementById("analysis-steps");
  var iv = setInterval(function(){
    idx++;
    if (idx < msgs.length) {
      atxt.textContent = msgs[idx];
      var dots = "";
      for(var i=0;i<=idx;i++) dots += "\u2022 ";
      asteps.textContent = dots;
    } else {
      clearInterval(iv);
      showResults();
    }
  }, 800);
}

function getOptionData(stepId, optId) {
  var step = STEPS.filter(function(s){return s.id===stepId;})[0];
  if (!step) return null;
  return step.options.filter(function(o){return o.id===optId;})[0] || null;
}

function showResults() {
  analysisEl.classList.remove("active");
  resultsEl.classList.add("active");

  // Calculate score
  var totalScore = 0;
  var maxScore = 0;
  var tags = [];
  for (var key in selections) {
    var d = getOptionData(key, selections[key]);
    if (d) {
      totalScore += d.score;
      tags.push(d.tag);
    }
  }
  // Max possible: 15+5+5+5+4+4 = 38, min = -2+0+0+0+0+1 = -1
  maxScore = 38;
  var pct = Math.max(0, Math.min(100, Math.round((totalScore / maxScore) * 100)));

  // Build order summary
  var drinkD = getOptionData("drink", selections.drink);
  var milkD = getOptionData("milk", selections.milk);
  var sugarD = getOptionData("sugar", selections.sugar);
  var sizeD = getOptionData("size", selections.size);
  var extrasD = getOptionData("extras", selections.extras);
  var freqD = getOptionData("frequency", selections.frequency);

  var orderParts = [];
  if (sizeD && sizeD.id !== "small") orderParts.push(sizeD.name);
  if (extrasD && extrasD.id !== "none") orderParts.push(extrasD.name);
  if (drinkD) orderParts.push(drinkD.name);
  if (milkD && milkD.id !== "black") orderParts.push("on " + milkD.name);
  if (sugarD && sugarD.id !== "none") orderParts.push("+ " + sugarD.name);
  var orderStr = orderParts.join(" \u00b7 ");

  // Verdict
  var verdict, verdictColor;
  if (pct >= 90) { verdict = "CERTIFIED COFFEE PURIST"; verdictColor = "#fff"; }
  else if (pct >= 75) { verdict = "SERIOUS COFFEE DRINKER"; verdictColor = "#4ade80"; }
  else if (pct >= 60) { verdict = "SOLID ORDER"; verdictColor = "#2dd4bf"; }
  else if (pct >= 45) { verdict = "MIDDLE OF THE ROAD"; verdictColor = "#facc15"; }
  else if (pct >= 30) { verdict = "ROOM FOR GROWTH"; verdictColor = "#fb923c"; }
  else if (pct >= 15) { verdict = "COFFEE TOURIST"; verdictColor = "#f87171"; }
  else { verdict = "ARE YOU SURE THAT\\'S COFFEE?"; verdictColor = "#f87171"; }

  // Psychology insight based on drink + milk + sugar combo
  var psych = getPsychInsight(tags, pct);

  // Cafe recommendations
  var recs = getRecommendations(tags, drinkD ? drinkD.id : "latte");

  var recsHTML = "";
  if (recs.length > 0) {
    recsHTML = '<div class="rec-section"><div class="rec-title">WHERE TO ORDER IT</div>';
    for (var i=0; i<recs.length; i++) {
      var r = recs[i];
      recsHTML += '<a href="/review/'+r.slug+'" class="rec-card">'
        +'<div class="rec-info"><div class="rec-name">'+r.name+'</div><div class="rec-sub">'+r.suburb+(r.city?" \u00b7 "+r.city:"")+'</div></div>'
        +'<div class="rec-score">'+r.score.toFixed(1)+'</div></a>';
    }
    recsHTML += '</div>';
  }

  resultsEl.innerHTML = '<div class="score-card">'
    +'<div class="score-num">'+pct+'</div>'
    +'<div class="score-label">COFFEE CREDIBILITY SCORE</div>'
    +'<div class="score-verdict" style="color:'+verdictColor+'">'+verdict+'</div>'
    +'<div class="order-summary">'+orderStr+(freqD?' \u00b7 '+freqD.name:'')+'</div>'
    +'</div>'

    +'<div class="insight-card">'
    +'<div class="insight-label">WHAT YOUR ORDER SAYS ABOUT YOU</div>'
    +'<div class="insight-title">'+psych.title+'</div>'
    +'<div class="insight-text">'+psych.personality+'</div>'
    +'</div>'

    +'<div class="insight-card">'
    +'<div class="insight-label">THE PSYCHOLOGY</div>'
    +'<div class="insight-title">'+psych.psychTitle+'</div>'
    +'<div class="insight-text">'+psych.psychology+'</div>'
    +'</div>'

    +'<div class="insight-card">'
    +'<div class="insight-label">BARISTA\\'S HONEST TAKE</div>'
    +'<div class="insight-title">'+psych.baristaTitle+'</div>'
    +'<div class="insight-text">'+psych.barista+'</div>'
    +'</div>'

    +recsHTML

    +'<div class="share-row">'
    +'<button class="share-btn gold" onclick="shareResult('+pct+',\\''+verdict.replace(/'/g,"\\\\'")+'\\')">Share Result</button>'
    +'<button class="share-btn ghost" onclick="tryAgain()">Try Again</button>'
    +'</div>'
    +'<div style="text-align:center"><a href="/coffee-personality" class="retry-btn">\u2615 Take the Coffee Personality Quiz</a></div>';

  window.scrollTo({top:0,behavior:"smooth"});
}

function getPsychInsight(tags, score) {
  var hasPurist = tags.indexOf("purist") !== -1;
  var hasConnoisseur = tags.indexOf("connoisseur") !== -1;
  var hasComfort = tags.indexOf("comfort") !== -1;
  var hasDessert = tags.indexOf("dessert") !== -1 || tags.indexOf("flavoured") !== -1;
  var hasModern = tags.indexOf("modern") !== -1;
  var hasWellness = tags.indexOf("wellness") !== -1;
  var hasAlternative = tags.indexOf("alternative") !== -1;
  var hasBold = tags.indexOf("bold") !== -1;
  var hasVolume = tags.indexOf("volume") !== -1 || tags.indexOf("quantity") !== -1;
  var hasRisky = tags.indexOf("risky") !== -1;
  var hasDevoted = tags.indexOf("devoted") !== -1;

  if (score >= 85 && (hasPurist || hasConnoisseur) && hasBold) {
    return {
      title: "The Absolutist",
      personality: "You don\u2019t drink coffee to be social. You drink it because you understand what extraction means and you want to taste it without interference. You probably judge other people\u2019s orders silently. That\u2019s fine \u2014 you\u2019ve earned it.",
      psychTitle: "Need for Cognition \u00d7 Openness",
      psychology: "Research in consumer psychology shows that people who prefer bitter, unmodified flavours score higher on \u2018need for cognition\u2019 \u2014 they enjoy thinking for its own sake. Your order signals high openness to experience and low need for external validation. You\u2019re comfortable with complexity and don\u2019t need your environment softened.",
      baristaTitle: "Respect",
      barista: "Baristas notice when someone orders a straight espresso or a black filter and actually drinks it slowly. You\u2019re the customer they want to impress. You\u2019ll taste the difference between a 19-second and a 27-second extraction. That matters."
    };
  }
  if (score >= 70 && !hasDessert && !hasVolume) {
    return {
      title: "The Quiet Expert",
      personality: "You know what you like and you order it without fanfare. No modifications speech, no special requests \u2014 just a clean order that tells the barista you\u2019ve been doing this a while. You probably have a regular caf\u00e9 and they probably know your order.",
      psychTitle: "Conscientiousness \u00d7 Routine",
      psychology: "Habitual coffee ordering correlates with high conscientiousness in personality research. Your consistent, no-fuss approach reflects someone who values reliability and has already optimised their preferences. You\u2019re not experimenting \u2014 you\u2019ve already done that.",
      baristaTitle: "The Easy One",
      barista: "Your order is what baristas call a \u2018clean ticket\u2019 \u2014 no ambiguity, no drama, made in under 90 seconds. You tip the ecosystem in the right direction. Every caf\u00e9 needs more of you."
    };
  }
  if (hasComfort || hasDessert) {
    return {
      title: "The Comfort Seeker",
      personality: "You\u2019re not here for the coffee. You\u2019re here for the experience \u2014 the warmth, the sweetness, the ritual. Your order is a hug in a cup. There\u2019s nothing wrong with that, but let\u2019s not pretend you\u2019re tasting the single origin.",
      psychTitle: "Hedonic Motivation",
      psychology: "Psychology distinguishes between hedonic consumption (pleasure-seeking) and utilitarian consumption (function-seeking). Your order is firmly hedonic. Research shows hedonic consumers report higher momentary satisfaction and use food and drink as emotional regulation tools. Your coffee is a mood, not a beverage.",
      baristaTitle: "Honest Truth",
      barista: "Your order masks everything the barista worked on. The extraction, the milk texture, the bean quality \u2014 it\u2019s all buried under sugar and chocolate. If you want to level up, try the same drink with half the sugar for a week. You\u2019ll start tasting what\u2019s actually in the cup."
    };
  }
  if (hasWellness || hasAlternative) {
    return {
      title: "The Wellness Convert",
      personality: "Your order says you care about how things make you feel, not just how they taste. You\u2019ve probably read about adaptogens and you know what MCT oil is. Your Instagram feed has at least one smoothie bowl.",
      psychTitle: "Health Identity \u00d7 Self-Presentation",
      psychology: "Research on health-identity consumption shows that beverage choices often serve as identity signals. Your matcha or chai order communicates values around mindfulness and wellness. It\u2019s less about caffeine and more about what the choice says about your relationship with your body.",
      baristaTitle: "Different Lane",
      barista: "Nothing wrong with your order, but you\u2019re in a different lane to the coffee purists. A good chai or matcha requires real skill to make well \u2014 most caf\u00e9s use premix powder. Find one that makes it from scratch and you\u2019ll understand why it matters."
    };
  }
  if (hasVolume || hasRisky) {
    return {
      title: "The Functionalist",
      personality: "Coffee is fuel for you. You want it hot, you want it big, and you want it now. You\u2019re not savouring \u2014 you\u2019re consuming. Your order prioritises volume and temperature over everything the barista spent three years learning.",
      psychTitle: "Instrumental Motivation",
      psychology: "You exhibit what psychologists call instrumental motivation \u2014 the drink is a means to an end (energy, warmth, habit) rather than an end in itself. Research shows instrumental coffee drinkers are more likely to be time-pressed, goal-oriented and less likely to notice quality differences between caf\u00e9s.",
      baristaTitle: "Hard to Hear",
      barista: "Extra hot burns the milk. It literally destroys the proteins that create sweetness and silky texture. A large size dilutes the espresso ratio below where it carries flavour. You\u2019re paying specialty prices for a drink that tastes like service station coffee. Order a small, regular temp, and actually taste it once."
    };
  }
  if (hasModern) {
    return {
      title: "The Modern Palate",
      personality: "You\u2019re open to how coffee is evolving. Iced, cold brew, alternative milks \u2014 you\u2019re not stuck in tradition. You probably discovered coffee through a third-wave caf\u00e9, not your parents\u2019 kitchen.",
      psychTitle: "Openness \u00d7 Trend Sensitivity",
      psychology: "Your choices reflect high openness to experience and moderate trend sensitivity. Research shows that early adopters of new food formats score higher on novelty-seeking and lower on traditionalism. You\u2019re influenced by what\u2019s culturally current but you\u2019ve internalised the preferences as your own.",
      baristaTitle: "Solid Foundation",
      barista: "Iced coffee done well is genuinely harder than hot coffee \u2014 extraction has to be dialled differently. If your caf\u00e9 makes proper cold brew or flash-chilled espresso over ice, you\u2019re in good hands. If they\u2019re pouring hot espresso over ice and calling it iced coffee, find somewhere better."
    };
  }
  // Default / balanced
  return {
    title: "The Everyday Drinker",
    personality: "Your order is the Australian default \u2014 practical, balanced, gets the job done. You\u2019re not trying to prove anything with your coffee. You just want it to taste good and show up on time. That\u2019s more self-aware than most.",
    psychTitle: "Social Norming \u00d7 Agreeableness",
    psychology: "Research on default bias shows that people who order the most popular option in a category tend to score higher on agreeableness and social conformity. That\u2019s not an insult \u2014 agreeableness is the strongest predictor of relationship satisfaction. You\u2019re easy to be around, and your coffee reflects it.",
    baristaTitle: "One Suggestion",
    barista: "You\u2019ve got a solid base. Try going one size smaller and skipping the sugar for a week. You\u2019ll taste what the coffee actually brings to the table \u2014 and you might find you like it more than what you\u2019re adding to it."
  };
}

function getRecommendations(tags, drinkId) {
  if (CAFES.length === 0) return [];
  // Pick top 3 cafes from different suburbs
  var seen = {};
  var out = [];
  for (var i=0; i<CAFES.length && out.length<3; i++) {
    var c = CAFES[i];
    var subKey = c.suburb.toLowerCase();
    if (seen[subKey]) continue;
    seen[subKey] = true;
    out.push(c);
  }
  return out;
}

function shareResult(score, verdict) {
  var text = "My coffee order scored " + score + "/100 on Koffee Review \u2014 " + verdict + ". Rate yours:";
  var url = "https://koffeereview.com.au/rate-my-order";
  if (navigator.share) {
    navigator.share({ title: "Rate My Coffee Order", text: text, url: url }).catch(function(){});
  } else {
    navigator.clipboard.writeText(text + " " + url).then(function(){
      showToast("Copied to clipboard!");
    }).catch(function(){
      showToast("koffeereview.com.au/rate-my-order");
    });
  }
}

function tryAgain() {
  selections = {};
  currentStep = 0;
  resultsEl.classList.remove("active");
  builderEl.classList.add("active");
  renderStep();
  window.scrollTo({top:0,behavior:"smooth"});
}

function showToast(msg) {
  var t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(function(){ t.classList.remove("show"); }, 2500);
}

renderStep();
</script>
</body></html>`;

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=86400, stale-while-revalidate=604800");
  return res.status(200).send(html);
};
