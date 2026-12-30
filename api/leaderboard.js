const SHEET_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRYEU8Khk3R5I879v3FcXPqhq0aCXa2ZWM1BwwJOyUitx2Boak_AFTOkwvB8qQrKIeU55NM4htFjHbI/pub?gid=0&single=true&output=csv";

function splitCSVLine(line) {
  const result = []; let current = ""; let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') { inQuotes = !inQuotes; }
    else if (char === "," && !inQuotes) { result.push(current.trim()); current = ""; }
    else { current += char; }
  }
  result.push(current.trim());
  return result;
}

function parseCSV(text) {
  const lines = text.trim().split("\n");
  const headers = splitCSVLine(lines[0]);
  return lines.slice(1).map(function(line) {
    const values = splitCSVLine(line);
    const obj = {};
    headers.forEach(function(h, i) { obj[h] = values[i] || ""; });
    obj.score = parseFloat(obj.score) || 0;
    return obj;
  }).filter(function(c) {
    return c.name && c.score > 0;
  });
}

function getScoreColor(score) {
  if (score >= 9.0) return "#ffffff";
  if (score >= 8.0) return "#4ade80";
  if (score >= 7.0) return "#2dd4bf";
  if (score >= 6.0) return "#facc15";
  if (score >= 5.0) return "#fb923c";
  return "#f87171";
}

function getVerdict(score) {
  if (score >= 9.1) return "ELITE";
  if (score >= 8.1) return "GREAT";
  if (score >= 7.5) return "LOVED";
  if (score >= 7.1) return "SOLID";
  if (score >= 6.5) return "DECENT";
  if (score >= 6.1) return "TAKE OR LEAVE";
  if (score >= 5.5) return "AVERAGE";
  if (score >= 5.1) return "JUST OKAY";
  if (score >= 4.1) return "NOT FOR US";
  return "AVOID";
}

function makeSlug(name, suburb) {
  return (name + "-" + suburb).toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").trim();
}

export default async function handler(req, res) {
  try {
    const response = await fetch(SHEET_URL);
    const text = await response.text();
    const allCafes = parseCSV(text);

    // Get country from query param, default australia
    const qCountry = (req.query.country || "australia").toLowerCase().trim();
    const cafes = allCafes.filter(function(c) {
      var cc = (c.country || "australia").toLowerCase().trim();
      return cc === qCountry;
    });

    const top10 = cafes
      .sort(function(a, b) { return b.score - a.score; })
      .slice(0, 10);

    const countryNames = { "australia": "Australia", "spain": "Spain", "south korea": "South Korea" };
    const countryName = countryNames[qCountry] || qCountry.charAt(0).toUpperCase() + qCountry.slice(1);

    const title = "Top 10 Cafés in " + countryName + " 2026 | Koffee Review";
    const desc = countryName + "'s highest rated cafés reviewed by Koffee Review. One latte and one double shot espresso every time. No sponsorships. Just honest scores.";
    const canonicalUrl = "https://koffeereview.com.au/leaderboard";

    // Podium — #2 left, #1 centre, #3 right
    const hasPodium = top10.length >= 3;
    const p1 = top10[0]; const p2 = top10[1]; const p3 = top10[2];

    function podiumBlock(cafe, height, bgColor, borderColor, scoreColor, emoji, textColor) {
      const slug = makeSlug(cafe.name, cafe.suburb);
      const verdict = cafe.verdict || getVerdict(cafe.score);
      const bgLight = bgColor.replace("0.25","0.08").replace("0.15","0.06").replace("0.1","0.04");
      return '<a href="/review/' + slug + '" style="flex:1;text-align:center;text-decoration:none;color:inherit;">' +
        '<div style="font-size:24px;margin-bottom:8px;">' + emoji + '</div>' +
        '<div style="height:' + height + 'px;background:' + bgColor + ';border:1px solid ' + borderColor + ';border-radius:8px 8px 0 0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;">' +
          '<div style="font-family:Bebas Neue,sans-serif;font-size:24px;color:' + scoreColor + ';line-height:1;">' + cafe.score.toFixed(1) + '</div>' +
          '<div style="font-size:8px;letter-spacing:2px;color:' + scoreColor + ';opacity:0.7;">' + verdict.toUpperCase() + '</div>' +
        '</div>' +
        '<div style="padding:12px 8px;background:' + bgLight + ';border:1px solid ' + borderColor + ';border-top:none;border-radius:0 0 8px 8px;">' +
          '<div style="font-size:13px;font-weight:600;color:' + textColor + ';margin-bottom:2px;">' + cafe.name + '</div>' +
          '<div style="font-size:10px;color:rgba(255,255,255,0.35);">' + cafe.suburb + ' · ' + cafe.city + '</div>' +
        '</div>' +
        '</a>';
    }

    // Ranked rows #4-10
    const rankedRows = top10.slice(3).map(function(cafe, i) {
      const rank = i + 4;
      const color = getScoreColor(cafe.score);
      const slug = makeSlug(cafe.name, cafe.suburb);
      const verdict = cafe.verdict || getVerdict(cafe.score);
      return `<a href="/review/${slug}" style="display:flex;align-items:center;gap:12px;padding:14px 18px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);border-radius:12px;text-decoration:none;color:inherit;position:relative;overflow:hidden;transition:border 0.2s;">
        <div style="position:absolute;left:0;top:0;bottom:0;width:3px;background:${color};border-radius:12px 0 0 12px;"></div>
        <div style="font-family:'Bebas Neue',sans-serif;font-size:20px;color:rgba(255,255,255,0.15);min-width:24px;text-align:center;margin-left:6px;">${rank}</div>
        <div style="flex:1;">
          <div style="font-weight:600;font-size:14px;color:#fff;">${cafe.name}</div>
          <div style="font-size:11px;color:rgba(255,255,255,0.35);margin-top:2px;">${cafe.suburb} · ${cafe.city}</div>
        </div>
        <div style="text-align:right;">
          <div style="font-family:'Bebas Neue',sans-serif;font-size:22px;color:${color};line-height:1;">${cafe.score.toFixed(1)}</div>
          <div style="font-size:9px;letter-spacing:1px;color:${color};opacity:0.7;">${verdict.toUpperCase()}</div>
        </div>
      </a>`;
    }).join("");

    const schema1 = JSON.stringify({"@context":"https://schema.org","@type":"ItemList","name":title,"description":desc,"url":canonicalUrl,"numberOfItems":10,"itemListElement":top10.map(function(c,i){return {"@type":"ListItem","position":i+1,"name":c.name,"url":"https://koffeereview.com.au/review/"+makeSlug(c.name,c.suburb)};})});
    const schema2 = JSON.stringify({"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Koffee Review","item":"https://koffeereview.com.au"},{"@type":"ListItem","position":2,"name":"Top 10 Cafes Australia","item":canonicalUrl}]});

    const html = "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n" +
      "<meta charset=\"UTF-8\" />\n" +
      "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\" />\n" +
      "<title>" + title + "</title>\n" +
      "<meta name=\"description\" content=\"" + desc + "\" />\n" +
      "<meta property=\"og:title\" content=\"" + title + "\" />\n" +
      "<meta property=\"og:description\" content=\"" + desc + "\" />\n" +
      "<meta property=\"og:image\" content=\"https://koffeereview.com.au/logo.webp\" />\n" +
      "<meta property=\"og:url\" content=\"" + canonicalUrl + "\" />\n" +
      "<link rel=\"alternate\" hreflang=\"en-AU\" href=\"" + canonicalUrl + "\" />" +
      "<link rel=\"canonical\" href=\"" + canonicalUrl + "\" />\n" +
      "<script type=\"application/ld+json\">" + schema1 + "<\/script>\n" +
      "<script type=\"application/ld+json\">" + schema2 + "<\/script>\n" +
      "<link href=\"https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600&display=swap\" rel=\"stylesheet\" />\n" +
      "<style>\n" +
      "* { margin:0; padding:0; box-sizing:border-box; }\n" +
      "body { background:#0a0a0a; color:#fff; font-family:'DM Sans',sans-serif; min-height:100vh; }\n" +
      "nav { display:flex; align-items:center; justify-content:space-between; padding:16px 24px; border-bottom:1px solid rgba(255,255,255,0.06); }\n" +
      ".nav-logo { display:flex; align-items:center; gap:10px; text-decoration:none; }\n" +
      ".nav-logo img { width:36px; height:36px; border-radius:50%; object-fit:cover; }\n" +
      ".nav-logo span { font-family:'Bebas Neue',sans-serif; font-size:16px; letter-spacing:2px; background:linear-gradient(135deg,#f5e6c8,#c8a96e); -webkit-background-clip:text; -webkit-text-fill-color:transparent; }\n" +
      "\n" +
      ".hero { max-width:680px; margin:0 auto; padding:48px 24px 32px; text-align:center; }\n" +
      ".eyebrow { font-size:10px; letter-spacing:3px; color:rgba(197,157,80,0.5); margin-bottom:14px; }\n" +
      "h1 { font-family:'Bebas Neue',sans-serif; font-size:clamp(36px,6vw,52px); letter-spacing:2px; background:linear-gradient(135deg,#f5e6c8,#c8a96e); -webkit-background-clip:text; -webkit-text-fill-color:transparent; margin-bottom:10px; }\n" +
      ".subtitle { font-size:14px; color:rgba(255,255,255,0.35); font-style:italic; }\n" +
      ".podium { display:flex; align-items:flex-end; justify-content:center; gap:10px; max-width:560px; margin:0 auto 32px; padding:0 24px; }\n" +
      ".ranked { max-width:680px; margin:0 auto; padding:0 24px; display:flex; flex-direction:column; gap:8px; margin-bottom:48px; }\n" +
      ".footer { border-top:1px solid rgba(255,255,255,0.1); padding:32px 24px; text-align:center; max-width:680px; margin:0 auto; }\n" +
      ".footer p { font-size:14px; color:rgba(255,255,255,0.5); margin-bottom:20px; line-height:1.8; }\n" +
      ".footer-quote { font-size:13px; color:rgba(255,255,255,0.3); font-style:italic; border-top:1px solid rgba(255,255,255,0.08); padding-top:20px; margin-top:4px; }\n" +
      ".browse-btn { display:inline-flex; align-items:center; gap:8px; padding:13px 28px; border-radius:12px; background:linear-gradient(135deg,#c8a96e,#f5e6c8); color:#0a0a0a; font-weight:700; font-size:14px; text-decoration:none; margin-bottom:24px; }\n" +
      ".browse-btn img { width:22px; height:22px; border-radius:50%; object-fit:cover; }\n" +
      ".footer-links { display:flex; gap:14px; justify-content:center; flex-wrap:wrap; margin-top:20px; }\n" +
      ".footer-links a { font-size:12px; color:rgba(255,255,255,0.4); text-decoration:none; }\n" +
      ".footer-links a:hover { color:#c8a96e; }\n" +
      ".email-card { max-width:680px; margin:0 auto 32px; padding:20px 24px; background:rgba(230,192,115,0.04); border:1px solid rgba(230,192,115,0.12); border-radius:16px; }\n" +
      ".email-card .ec-head { display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:10px; }\n" +
      ".email-card .ec-title { font-family:'Bebas Neue',sans-serif; font-size:11px; letter-spacing:3px; color:#E6C073; }\n" +
      ".email-card .ec-sub { font-size:12px; color:rgba(255,255,255,0.45); margin-top:4px; line-height:1.5; }\n" +
      ".email-card .ec-badge { font-size:8px; letter-spacing:2px; color:#0d0d0f; background:linear-gradient(135deg,#c8a96e,#E6C073); padding:3px 10px; border-radius:5px; font-weight:700; white-space:nowrap; margin-left:10px; flex-shrink:0; }\n" +
      ".email-card .ec-row { display:flex; gap:6px; }\n" +
      ".email-card .ec-input { flex:1; padding:10px 12px; border-radius:8px; background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.08); color:#fff; font-size:12px; outline:none; font-family:'DM Sans',sans-serif; min-width:0; transition:border 0.2s; }\n" +
      ".email-card .ec-btn { padding:10px 18px; border-radius:8px; background:linear-gradient(135deg,#c8a96e,#f5e6c8); border:none; color:#0a0a0a; font-size:11px; font-weight:700; cursor:pointer; font-family:'DM Sans',sans-serif; white-space:nowrap; }\n" +
      ".email-card .ec-fine { font-size:9px; color:rgba(255,255,255,0.2); margin-top:6px; }\n" +
      "#exit-popup { display:none; position:fixed; top:0; left:0; right:0; bottom:0; z-index:9999; background:rgba(0,0,0,0.75); backdrop-filter:blur(4px); align-items:center; justify-content:center; }\n" +
      "#exit-popup.show { display:flex; }\n" +
      ".ep-box { background:#111; border:1px solid rgba(230,192,115,0.3); border-radius:20px; padding:32px 28px; max-width:420px; width:90%; text-align:center; position:relative; animation:epSlide 0.3s ease; }\n" +
      "@keyframes epSlide { from { transform:translateY(-20px); opacity:0; } to { transform:translateY(0); opacity:1; } }\n" +
      ".ep-close { position:absolute; top:12px; right:16px; background:none; border:none; color:rgba(255,255,255,0.3); font-size:20px; cursor:pointer; }\n" +
      ".ep-emoji { font-size:36px; margin-bottom:12px; }\n" +
      ".ep-title { font-family:'Bebas Neue',sans-serif; font-size:22px; letter-spacing:2px; color:#E6C073; margin-bottom:6px; }\n" +
      ".ep-sub { font-size:13px; color:rgba(255,255,255,0.5); line-height:1.6; margin-bottom:16px; }\n" +
      ".ep-row { display:flex; gap:6px; max-width:320px; margin:0 auto; }\n" +
      ".ep-input { flex:1; padding:11px 14px; border-radius:10px; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.1); color:#fff; font-size:13px; outline:none; font-family:'DM Sans',sans-serif; }\n" +
      ".ep-btn { padding:11px 20px; border-radius:10px; background:linear-gradient(135deg,#c8a96e,#f5e6c8); border:none; color:#0a0a0a; font-size:12px; font-weight:700; cursor:pointer; font-family:'DM Sans',sans-serif; }\n" +
      ".ep-fine { font-size:9px; color:rgba(255,255,255,0.2); margin-top:8px; }\n" +
      "</style>\n" +
      "<link rel=\"icon\" href=\"/logo.webp\">\n" +
      "</head>\n<body>\n" +
      "<nav>\n" +
      "  <a href=\"https://koffeereview.com.au\" class=\"nav-logo\"><img src=\"/logo.webp\" alt=\"Koffee Review\" /><span>KOFFEE REVIEW</span></a>\n" +
      "  <div style=\"display:flex;gap:14px;align-items:center;\"><a href=\"/city/brisbane\" style=\"font-size:12px;color:rgba(255,255,255,0.5);text-decoration:none;\">Brisbane</a><a href=\"/city/gold-coast\" style=\"font-size:12px;color:rgba(255,255,255,0.5);text-decoration:none;\">Gold Coast</a><a href=\"/leaderboard\" style=\"font-size:12px;color:rgba(255,255,255,0.5);text-decoration:none;\">Leaderboard</a><a href=\"/blog\" style=\"font-size:12px;color:rgba(255,255,255,0.5);text-decoration:none;\">Blog</a></div>\n" +
      "</nav>\n" +
      "<div class=\"hero\">\n" +
      "  <div class=\"eyebrow\">KOFFEE REVIEW \u00b7 600+ CAF\u00c9S \u00b7 ONE SYSTEM</div>\n" +
      "  <h1>" + countryName + "'s Top 10 Caf\u00e9s</h1>\n" +
      "  <p class=\"subtitle\">One latte. One espresso. One honest score.</p>\n" +
      "</div>\n" +
      "<div style=\"display:flex;justify-content:center;gap:10px;padding:0 24px 28px;flex-wrap:wrap;\">\n" +
      "  <a href=\"/leaderboard\" style=\"padding:8px 20px;font-size:11px;letter-spacing:2px;text-transform:uppercase;font-family:Georgia,serif;text-decoration:none;border:1px solid " + (qCountry === "australia" ? "rgba(197,157,80,0.6);color:#c8a96e" : "rgba(255,255,255,0.12);color:rgba(255,255,255,0.4)") + ";border-radius:6px;transition:all 0.2s;\">\uD83C\uDDE6\uD83C\uDDFA Australia</a>\n" +
      "  <a href=\"/leaderboard?country=spain\" style=\"padding:8px 20px;font-size:11px;letter-spacing:2px;text-transform:uppercase;font-family:Georgia,serif;text-decoration:none;border:1px solid " + (qCountry === "spain" ? "rgba(197,157,80,0.6);color:#c8a96e" : "rgba(255,255,255,0.12);color:rgba(255,255,255,0.4)") + ";border-radius:6px;transition:all 0.2s;\">\uD83C\uDDEA\uD83C\uDDF8 Spain</a>\n" +
      "  <a href=\"/leaderboard?country=south+korea\" style=\"padding:8px 20px;font-size:11px;letter-spacing:2px;text-transform:uppercase;font-family:Georgia,serif;text-decoration:none;border:1px solid " + (qCountry === "south korea" ? "rgba(197,157,80,0.6);color:#c8a96e" : "rgba(255,255,255,0.12);color:rgba(255,255,255,0.4)") + ";border-radius:6px;transition:all 0.2s;\">\uD83C\uDDF0\uD83C\uDDF7 South Korea</a>\n" +
      "</div>\n" +
      (hasPodium ? (
      "<div class=\"podium\">\n" +
      podiumBlock(p2, 58, "rgba(255,255,255,0.08)", "rgba(255,255,255,0.18)", "rgba(255,255,255,0.8)", "&#x1F948;", "rgba(255,255,255,0.8)") +
      podiumBlock(p1, 82, "rgba(197,157,80,0.25)", "rgba(197,157,80,0.5)", "#c8a96e", "&#x1F947;", "#f5e6c8") +
      podiumBlock(p3, 44, "rgba(251,146,60,0.1)", "rgba(251,146,60,0.3)", "rgba(251,146,60,0.8)", "&#x1F949;", "rgba(255,255,255,0.7)") +
      "</div>\n" +
      "<div class=\"ranked\">" + rankedRows + "</div>\n"
      ) : (
      "<div style=\"max-width:680px;margin:0 auto;padding:40px 24px;text-align:center;\"><div style=\"font-size:14px;color:rgba(255,255,255,0.4);\">No cafés reviewed in " + countryName + " yet. Coming soon.</div></div>\n"
      )) +
      // EMAIL CARD
      "<div class=\"email-card\" id=\"email-card\">\n" +
      "  <div class=\"ec-head\">\n" +
      "    <div><div class=\"ec-title\">WEEKLY COFFEE INTEL</div><div class=\"ec-sub\"><strong style=\"color:rgba(255,255,255,0.7)\">Know before you go</strong> — new reviews, score changes &amp; hidden gems.</div></div>\n" +
      "    <span class=\"ec-badge\">WEEKLY</span>\n" +
      "  </div>\n" +
      "  <div class=\"ec-row\" id=\"email-row\">\n" +
      "    <input type=\"email\" class=\"ec-input\" id=\"email-input\" placeholder=\"your@email.com\" onkeydown=\"if(event.key==='Enter')subEmail()\" />\n" +
      "    <button class=\"ec-btn\" id=\"email-btn\" onclick=\"subEmail()\">Notify Me</button>\n" +
      "  </div>\n" +
      "  <div class=\"ec-fine\">&#128274; No spam &middot; Unsubscribe any time</div>\n" +
      "</div>\n" +
      // EXIT-INTENT POPUP
      "<div id=\"exit-popup\">\n" +
      "  <div class=\"ep-box\">\n" +
      "    <button class=\"ep-close\" onclick=\"closeExit()\">&times;</button>\n" +
      "    <img src=\"/logo.webp\" alt=\"Koffee Review\" style=\"width:56px;height:56px;border-radius:50%;object-fit:cover;border:2px solid rgba(230,192,115,0.3);margin-bottom:12px\">\n" +
      "    <div class=\"ep-title\">DON'T MISS THE GOOD STUFF</div>\n" +
      "    <div class=\"ep-sub\">Get our weekly email: new reviews, score updates &amp; hidden gems before anyone else.</div>\n" +
      "    <div class=\"ep-row\">\n" +
      "      <input type=\"email\" class=\"ep-input\" id=\"ep-email\" placeholder=\"your@email.com\" onkeydown=\"if(event.key==='Enter')subExit()\" />\n" +
      "      <button class=\"ep-btn\" onclick=\"subExit()\">I'm In</button>\n" +
      "    </div>\n" +
      "    <div class=\"ep-fine\">&#128274; No spam &middot; Unsubscribe any time</div>\n" +
      "  </div>\n" +
      "</div>\n" +
      "<div class=\"footer\">\n" +
      "  <a href=\"https://koffeereview.com.au\" class=\"browse-btn\"><img src=\"/logo.webp\" alt=\"Koffee Review\" />Browse All Reviews</a>\n" +
      "  <p>No caf\u00e9 pays for placement. No score is negotiated.<br/>The coffee earns it or it doesn't.</p>\n" +
      "  <div class=\"footer-quote\">\"600+ cups in. Still chasing that perfect 10.\"</div>\n" +
      "  <div class=\"footer-links\">\n" +
      "    <a href=\"/about\">About</a>\n" +
      "    <a href=\"/how-we-score\">How We Score</a>\n" +
      "    <a href=\"/disclosure\">Disclosure</a>\n" +
      "    <a href=\"/best-coffee-brisbane\">Best Coffee Brisbane</a>\n" +
      "    <a href=\"/best-coffee-gold-coast\">Best Coffee Gold Coast</a>\n" +
      "    <a href=\"/brisbane-cafes-to-avoid\">Caf\u00e9s to Avoid</a>\n" +
      "  </div>\n" +
      "</div>\n" +
      "<script>\n" +
      "function subEmail(){\n" +
      "  var i=document.getElementById('email-input'),b=document.getElementById('email-btn'),e=(i.value||'').trim();\n" +
      "  if(!e||e.indexOf('@')===-1){i.style.borderColor='rgba(248,113,113,0.5)';return;}\n" +
      "  b.textContent='...';b.style.opacity='0.6';\n" +
      "  fetch('https://script.google.com/macros/s/AKfycbwUf8FChUmnvnUrdvmRZRZV0YhgFZocNHw36RXb5xep1eZIKaKwS-Fx1vKoiyE4aa-9/exec',{method:'POST',body:JSON.stringify({email:e,source:'leaderboard',ts:new Date().toISOString()})}).catch(function(){});\n" +
      "  document.getElementById('email-card').innerHTML='<div style=\"text-align:center;padding:6px 0\"><div style=\"font-size:16px;color:#4ade80;margin-bottom:4px\">\\u2713</div><div style=\"font-size:13px;font-weight:600;color:#fff\">You are in.</div><div style=\"font-size:11px;color:rgba(255,255,255,0.4);margin-top:2px\">Weekly coffee intel incoming.</div></div>';\n" +
      "  try{localStorage.setItem('kr_sub','1')}catch(x){}\n" +
      "}\n" +
      "function subExit(){\n" +
      "  var i=document.getElementById('ep-email'),e=(i.value||'').trim();\n" +
      "  if(!e||e.indexOf('@')===-1){i.style.borderColor='rgba(248,113,113,0.5)';return;}\n" +
      "  fetch('https://script.google.com/macros/s/AKfycbwUf8FChUmnvnUrdvmRZRZV0YhgFZocNHw36RXb5xep1eZIKaKwS-Fx1vKoiyE4aa-9/exec',{method:'POST',body:JSON.stringify({email:e,source:'leaderboard-exit',ts:new Date().toISOString()})}).catch(function(){});\n" +
      "  document.querySelector('.ep-box').innerHTML='<div style=\"padding:20px;text-align:center\"><div style=\"font-size:28px;margin-bottom:8px\">\\u2615</div><div style=\"font-family:Bebas Neue,sans-serif;font-size:20px;color:#4ade80;letter-spacing:2px\">YOU ARE IN</div><div style=\"font-size:13px;color:rgba(255,255,255,0.5);margin-top:6px\">First drop lands Monday.</div></div>';\n" +
      "  try{localStorage.setItem('kr_sub','1');localStorage.setItem('kr_exit','1')}catch(x){}\n" +
      "  setTimeout(function(){closeExit()},2000);\n" +
      "}\n" +
      "function closeExit(){document.getElementById('exit-popup').classList.remove('show');try{localStorage.setItem('kr_exit','1')}catch(x){}}\n" +
      "document.addEventListener('mouseleave',function(e){\n" +
      "  if(e.clientY>0)return;\n" +
      "  try{if(localStorage.getItem('kr_exit')||localStorage.getItem('kr_sub'))return}catch(x){}\n" +
      "  document.getElementById('exit-popup').classList.add('show');\n" +
      "});\n" +
      "<\/script>\n" +
      "</body>\n</html>";

    res.setHeader("Content-Type", "text/html");
    res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
    res.status(200).send(html);
  } catch (error) {
    res.status(500).send("Error loading leaderboard: " + error.message);
  }
}
