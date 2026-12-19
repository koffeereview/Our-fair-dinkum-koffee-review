module.exports = function(req, res) {
  var year = new Date().getFullYear();
  var updated = "19 December 2026";

  var html = '<!DOCTYPE html><html lang="en"><head>'
    +'<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    +'<title>Privacy Policy | Koffee Review</title>'
    +'<meta name="description" content="How Koffee Review handles your information \u2014 location data, analytics, submissions and your choices. Operated by Koffee Review Pty Ltd.">'
    +'<link rel="canonical" href="https://koffeereview.com.au/privacy">'
    +'<meta name="robots" content="index,follow">'
    +'<meta property="og:title" content="Privacy Policy | Koffee Review">'
    +'<meta property="og:url" content="https://koffeereview.com.au/privacy">'
    +'<meta property="og:image" content="https://koffeereview.com.au/logo.webp">'
    +'<link rel="icon" href="/logo.webp">'
    +'<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">'
    +'<style>'
    +'*{margin:0;padding:0;box-sizing:border-box}'
    +'body{background:#0a0a0c;color:#d4d4d4;font-family:"DM Sans",sans-serif;min-height:100vh;-webkit-font-smoothing:antialiased}'
    +'.c{max-width:720px;margin:0 auto;padding:0 20px 60px}'
    +'.header{display:flex;align-items:center;justify-content:center;padding:18px 0;border-bottom:1px solid rgba(230,192,115,0.06)}'
    +'.header a{display:flex;align-items:center;gap:10px;text-decoration:none}'
    +'.header img{width:36px;height:36px;border-radius:50%;border:1.5px solid rgba(230,192,115,0.25)}'
    +'.header span{font-family:"Bebas Neue",sans-serif;font-size:16px;letter-spacing:4px;color:#E6C073}'
    +'.hero{text-align:center;padding:28px 0 20px}'
    +'.hero-tag{display:inline-block;padding:4px 16px;border-radius:20px;font-size:9px;font-weight:700;letter-spacing:3px;color:#E6C073;border:1px solid rgba(230,192,115,0.2);background:rgba(230,192,115,0.06);margin-bottom:14px}'
    +'h1{font-family:"Bebas Neue",sans-serif;font-size:clamp(32px,8vw,48px);letter-spacing:4px;color:#fff;margin-bottom:8px;line-height:1}'
    +'.hero-sub{font-size:13px;color:rgba(255,255,255,0.4);line-height:1.7;max-width:520px;margin:0 auto}'
    +'.updated{font-size:11px;color:rgba(255,255,255,0.25);letter-spacing:1px;margin-top:8px}'
    +'.gold-line{height:1px;background:linear-gradient(90deg,transparent,rgba(230,192,115,0.35),transparent);margin:20px 0}'
    +'.section{margin-bottom:28px}'
    +'.s-num{font-size:9px;letter-spacing:3px;color:rgba(230,192,115,0.4);margin-bottom:6px;font-weight:600}'
    +'.s-title{font-family:"Bebas Neue",sans-serif;font-size:20px;letter-spacing:2px;color:#fff;margin-bottom:10px}'
    +'.s-body{font-size:13.5px;color:rgba(255,255,255,0.55);line-height:1.85}'
    +'.s-body strong{color:rgba(255,255,255,0.85);font-weight:600}'
    +'.s-body p{margin-bottom:10px}'
    +'.s-body p:last-child{margin-bottom:0}'
    +'.s-body a{color:#E6C073;text-decoration:none}'
    +'.s-body a:hover{text-decoration:underline}'
    +'.data-item{display:flex;align-items:flex-start;gap:12px;margin-bottom:14px}'
    +'.data-dot{width:6px;height:6px;border-radius:50%;background:#E6C073;flex-shrink:0;margin-top:7px}'
    +'.no-box{background:rgba(74,222,128,0.04);border:1px solid rgba(74,222,128,0.15);border-radius:14px;padding:18px 20px;margin:16px 0}'
    +'.no-box p{font-size:13px;color:rgba(74,222,128,0.8);line-height:1.8;margin:0}'
    +'.no-box strong{color:rgba(74,222,128,1)}'
    +'.warn-box{background:rgba(230,192,115,0.04);border:1px solid rgba(230,192,115,0.15);border-radius:14px;padding:18px 20px;margin:16px 0}'
    +'.warn-box p{font-size:13px;color:rgba(255,255,255,0.5);line-height:1.8;margin:0}'
    +'.entity-box{background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:14px;padding:18px 20px;margin:16px 0}'
    +'.entity-row{display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid rgba(255,255,255,0.03);font-size:12.5px}'
    +'.entity-row:last-child{border:none}'
    +'.entity-row .label{color:rgba(255,255,255,0.35)}'
    +'.entity-row .value{color:rgba(255,255,255,0.7);font-weight:600;text-align:right}'
    +'.nav-links{display:flex;flex-wrap:wrap;gap:8px;margin:20px 0}'
    +'.nav-links a{display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border-radius:20px;font-size:11px;color:rgba(255,255,255,0.45);border:1px solid rgba(255,255,255,0.08);text-decoration:none;transition:all 0.2s}'
    +'.nav-links a:hover{border-color:rgba(230,192,115,0.3);color:#E6C073}'
    +'.ft{margin-top:36px;padding-top:18px;border-top:1px solid rgba(255,255,255,0.04);text-align:center;font-size:11px;color:rgba(255,255,255,0.3)}'
    +'.ft a{color:rgba(255,255,255,0.45);text-decoration:none;margin:0 8px}'
    +'.ft a:hover{color:#E6C073}'
    +'@media(max-width:600px){h1{font-size:32px}.entity-row{flex-direction:column;gap:2px}.entity-row .value{text-align:left}}'
    +'</style></head><body><div class="c">'

    // Header
    +'<div class="header"><a href="/"><img src="/logo.webp" alt="Koffee Review"><span>KOFFEE REVIEW</span></a></div>'

    // Hero
    +'<div class="hero">'
    +'<div class="hero-tag">YOUR PRIVACY</div>'
    +'<h1>Privacy Policy</h1>'
    +'<p class="hero-sub">How Koffee Review handles your information when you browse our reviews, use app features or submit a suggestion.</p>'
    +'<div class="updated">Last updated: '+updated+'</div>'
    +'</div>'
    +'<div class="gold-line"></div>'

    // Nav
    +'<div class="nav-links">'
    +'<a href="/terms">\u{1F4D6} Terms of Use</a>'
    +'<a href="/disclosure">\u{1F4CB} Editorial Policy</a>'
    +'<a href="/legal">\u{1F6E1}\uFE0F IP Protection</a>'
    +'</div>'

    // Entity
    +'<div class="entity-box">'
    +'<div class="entity-row"><span class="label">Controller</span><span class="value">Koffee Review Pty Ltd</span></div>'
    +'<div class="entity-row"><span class="label">ABN</span><span class="value">82 705 025 743</span></div>'
    +'<div class="entity-row"><span class="label">Contact</span><span class="value">koffeereview@gmail.com</span></div>'
    +'</div>'

    // Section 1 — What We Collect
    +'<div class="section">'
    +'<div class="s-num">01</div>'
    +'<div class="s-title">Information We Process</div>'
    +'<div class="s-body">'

    +'<div class="data-item"><div class="data-dot"></div><div>'
    +'<p><strong>Caf\u00e9 suggestions and messages</strong> \u2014 when you submit a caf\u00e9 suggestion or contact us, the caf\u00e9 name, suburb and any message you include are submitted to our review queue via Google Forms. We do not collect your name or email address unless you choose to include it. Submissions are used to assess suggestions, investigate corrections and respond to you.</p>'
    +'</div></div>'

    +'<div class="data-item"><div class="data-dot"></div><div>'
    +'<p><strong>Email subscriptions</strong> \u2014 if you subscribe to email updates on any page, your email address is submitted to our collection endpoint hosted on Google Apps Script and stored in a private Google Sheet. We use this solely to send you Koffee Review updates. You can unsubscribe at any time by contacting us.</p>'
    +'</div></div>'

    +'<div class="data-item"><div class="data-dot"></div><div>'
    +'<p><strong>Google Analytics</strong> \u2014 we use Google Analytics (measurement ID: G-W8X0WSGZW0) to understand how people use our site. Analytics loads after a 3-second delay or your first interaction, whichever comes first. This collects anonymised data including pages visited, time on site, device type, browser, screen size and general geographic region. Google Analytics uses cookies to distinguish users. <strong>We do not enable advertising features, remarketing or demographic reporting.</strong> Google\u2019s processing is governed by <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Google\u2019s Privacy Policy</a>.</p>'
    +'</div></div>'

    +'<div class="data-item"><div class="data-dot"></div><div>'
    +'<p><strong>Location data (Near Me / Find Me)</strong> \u2014 when you use our Near Me or Find Me features, your browser requests permission to access your device\u2019s location. If you grant permission, your coordinates are used <strong>entirely on your device</strong> to calculate distances to nearby caf\u00e9s and sort results. <strong>Your location is not transmitted to our servers, not stored, and not shared with any third party.</strong> You can decline the permission or revoke it in your browser settings at any time and browse by suburb or city instead.</p>'
    +'</div></div>'

    +'<div class="data-item"><div class="data-dot"></div><div>'
    +'<p><strong>Saved caf\u00e9s and passport data</strong> \u2014 your saved caf\u00e9 selections, passport check-ins and local preferences are stored using your browser\u2019s localStorage. This data remains entirely on your device. Clearing your browser data or switching devices will remove it. It is not transmitted to our servers.</p>'
    +'</div></div>'

    +'<div class="data-item"><div class="data-dot"></div><div>'
    +'<p><strong>Community votes</strong> \u2014 when you vote on a caf\u00e9 (agree/disagree with a score), your vote is submitted to our serverless API and recorded against the caf\u00e9. We do not collect identifying information with votes. Repeat-vote prevention uses localStorage on your device.</p>'
    +'</div></div>'

    +'<div class="data-item"><div class="data-dot"></div><div>'
    +'<p><strong>Hosting and infrastructure</strong> \u2014 our website is hosted on Vercel (Vercel Inc., United States). Vercel processes standard server logs including IP addresses, request timestamps and user-agent strings to deliver the service, diagnose faults and prevent abuse. These logs are retained by Vercel according to their <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener">privacy policy</a>.</p>'
    +'</div></div>'

    +'</div></div>'

    // Section 2 — What We Don't Collect
    +'<div class="section">'
    +'<div class="s-num">02</div>'
    +'<div class="s-title">What We Do Not Collect</div>'
    +'<div class="no-box">'
    +'<p><strong>We do not sell data.</strong> We do not share data with third parties for marketing. We do not run advertising on this site. We do not use advertising cookies, remarketing pixels or audience targeting. We do not create user profiles. We do not require account creation to use any feature.</p>'
    +'</div></div>'

    // Section 3 — Cookies
    +'<div class="section">'
    +'<div class="s-num">03</div>'
    +'<div class="s-title">Cookies &amp; Storage</div>'
    +'<div class="s-body">'
    +'<p>Our site uses the following browser storage:</p>'
    +'<p>\u2022 <strong>Google Analytics cookies</strong> (_ga, _ga_*) \u2014 anonymised usage tracking. These expire after 2 years. You can disable them in your browser settings or use Google\u2019s <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener">Analytics Opt-out Browser Add-on</a>.</p>'
    +'<p>\u2022 <strong>localStorage</strong> \u2014 used for saved caf\u00e9s, passport check-ins, quiz results, vote history and user preferences. This data stays on your device and is not transmitted to us. You can clear it through your browser\u2019s site data settings.</p>'
    +'<p>We do not use advertising cookies, tracking pixels or fingerprinting technologies.</p>'
    +'</div></div>'

    // Section 4 — Third parties
    +'<div class="section">'
    +'<div class="s-num">04</div>'
    +'<div class="s-title">Third-Party Services</div>'
    +'<div class="s-body">'
    +'<p>We use the following third-party services to operate Koffee Review:</p>'
    +'<p>\u2022 <strong>Vercel</strong> (United States) \u2014 website hosting and serverless functions<br>'
    +'\u2022 <strong>Google Analytics</strong> (United States) \u2014 anonymised website usage analytics<br>'
    +'\u2022 <strong>Google Sheets</strong> (United States) \u2014 caf\u00e9 data source (published as read-only CSV)<br>'
    +'\u2022 <strong>Google Apps Script</strong> (United States) \u2014 email subscription collection<br>'
    +'\u2022 <strong>Google Fonts</strong> (United States) \u2014 typography (Bebas Neue, DM Sans)<br>'
    +'\u2022 <strong>OpenStreetMap</strong> (international) \u2014 map tiles via Leaflet.js for heat map and walking map features<br>'
    +'\u2022 <strong>cdnjs / Cloudflare</strong> (United States) \u2014 JavaScript libraries</p>'
    +'<p>These services process information necessary for their functions. Their privacy notices explain their own practices. External links \u2014 including social media platforms \u2014 may involve independent data collection when you open those services.</p>'
    +'<p>We may disclose information where required by Australian law.</p>'
    +'</div></div>'

    // Section 5 — Retention
    +'<div class="section">'
    +'<div class="s-num">05</div>'
    +'<div class="s-title">Retention &amp; Security</div>'
    +'<div class="s-body">'
    +'<p>Caf\u00e9 suggestions are retained until we have visited and reviewed the caf\u00e9 or decided not to include it. Email subscriptions are retained until you unsubscribe. Review evidence (visit dates, payment records, original images, tasting notes) is retained to maintain editorial integrity and respond to disputes.</p>'
    +'<p>We take reasonable steps to protect information and restrict access. Our website is served over HTTPS. Infrastructure access is limited to authorised personnel.</p>'
    +'</div></div>'

    // Section 6 — Your choices
    +'<div class="section">'
    +'<div class="s-num">06</div>'
    +'<div class="s-title">Your Choices &amp; Rights</div>'
    +'<div class="s-body">'
    +'<p>You can:</p>'
    +'<p>\u2022 <strong>Decline location</strong> \u2014 deny or revoke browser location permission; browse by suburb or city instead<br>'
    +'\u2022 <strong>Disable analytics</strong> \u2014 use browser cookie settings or Google\u2019s opt-out add-on<br>'
    +'\u2022 <strong>Clear local data</strong> \u2014 clear localStorage through your browser\u2019s site data settings<br>'
    +'\u2022 <strong>Unsubscribe</strong> \u2014 contact us to remove your email from our subscription list<br>'
    +'\u2022 <strong>Request access or correction</strong> \u2014 request access to or correction of information about you<br>'
    +'\u2022 <strong>Request deletion</strong> \u2014 ask for removal of your information where appropriate</p>'
    +'<p>We may need to verify your identity and may retain information for lawful reasons. If you have a privacy complaint, contact us using the details below. We will assess the issue and explain our response.</p>'
    +'<p>If the Privacy Act 1988 (Cth) applies and your complaint is unresolved, you may contact the <a href="https://www.oaic.gov.au/" target="_blank" rel="noopener">Office of the Australian Information Commissioner</a>.</p>'
    +'</div></div>'

    // Section 7 — Children
    +'<div class="section">'
    +'<div class="s-num">07</div>'
    +'<div class="s-title">Children</div>'
    +'<div class="s-body">'
    +'<p>Our service is not directed at children under 13 and we do not knowingly seek their personal information. Contact us if you believe a child has provided personal information so we can investigate and remove it where appropriate.</p>'
    +'</div></div>'

    // Section 8 — Android app
    +'<div class="section">'
    +'<div class="s-num">08</div>'
    +'<div class="s-title">Mobile App</div>'
    +'<div class="s-body">'
    +'<p>The Koffee Review Android app (available on Google Play) is a Trusted Web Activity (TWA) wrapper that displays the Koffee Review website. It does not collect any additional data beyond what is described in this policy. The app does not access your contacts, camera, microphone, files or any device sensors other than location when you explicitly grant permission for the Near Me feature.</p>'
    +'</div></div>'

    // Section 9 — Changes
    +'<div class="section">'
    +'<div class="s-num">09</div>'
    +'<div class="s-title">Changes &amp; Contact</div>'
    +'<div class="s-body">'
    +'<p>We will update this policy when our data practices change and publish the updated date.</p>'
    +'<p>For privacy requests or questions:</p>'
    +'<p>\u2022 Email: <a href="mailto:koffeereview@gmail.com">koffeereview@gmail.com</a><br>'
    +'\u2022 Instagram: <a href="https://www.instagram.com/koffeereview" target="_blank" rel="noopener">@koffeereview</a></p>'
    +'</div></div>'

    // Footer
    +'<div class="ft">'
    +'<div style="margin-bottom:8px">\u00a9 '+year+' Koffee Review Pty Ltd \u00b7 ABN 82 705 025 743</div>'
    +'<a href="/">Home</a><a href="/terms">Terms</a><a href="/disclosure">Disclosure</a><a href="/legal">Legal</a>'
    +'</div>'

    +'</div></body></html>';

  res.setHeader("Content-Type","text/html; charset=utf-8");
  res.setHeader("Cache-Control","public, s-maxage=86400, stale-while-revalidate=604800");
  return res.status(200).send(html);
};
