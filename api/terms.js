module.exports = function(req, res) {
  var year = new Date().getFullYear();
  var updated = "19 December 2026";

  var html = '<!DOCTYPE html><html lang="en"><head>'
    +'<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    +'<title>Terms of Use | Koffee Review</title>'
    +'<meta name="description" content="Terms of use for the Koffee Review website, mobile apps and café review and discovery services. Operated by Koffee Review Pty Ltd.">'
    +'<link rel="canonical" href="https://koffeereview.com.au/terms">'
    +'<meta name="robots" content="index,follow">'
    +'<meta property="og:title" content="Terms of Use | Koffee Review">'
    +'<meta property="og:description" content="Terms governing use of Koffee Review\u2019s café review platform, scoring system and discovery tools.">'
    +'<meta property="og:url" content="https://koffeereview.com.au/terms">'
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
    +'<div class="hero-tag">LEGAL</div>'
    +'<h1>Terms of Use</h1>'
    +'<p class="hero-sub">These terms apply to your use of the Koffee Review website, mobile apps and related caf\u00e9 review and discovery services.</p>'
    +'<div class="updated">Last updated: '+updated+'</div>'
    +'</div>'
    +'<div class="gold-line"></div>'

    // Related pages nav
    +'<div class="nav-links">'
    +'<a href="/privacy">\u{1F512} Privacy Policy</a>'
    +'<a href="/disclosure">\u{1F4CB} Editorial Policy</a>'
    +'<a href="/legal">\u{1F6E1}\uFE0F IP Protection</a>'
    +'</div>'

    // Entity
    +'<div class="entity-box">'
    +'<div class="entity-row"><span class="label">Operator</span><span class="value">Koffee Review Pty Ltd</span></div>'
    +'<div class="entity-row"><span class="label">Trading as</span><span class="value">Koffee Review</span></div>'
    +'<div class="entity-row"><span class="label">ABN</span><span class="value">82 705 025 743</span></div>'
    +'<div class="entity-row"><span class="label">ACN</span><span class="value">705 025 743</span></div>'
    +'<div class="entity-row"><span class="label">Website</span><span class="value">koffeereview.com.au</span></div>'
    +'</div>'

    // Section 1
    +'<div class="section">'
    +'<div class="s-num">01</div>'
    +'<div class="s-title">Our Service</div>'
    +'<div class="s-body">'
    +'<p>Koffee Review publishes independent coffee tasting notes, scores, caf\u00e9 listings, maps and recommendations across Australia. Our standard process is to purchase a latte and a double shot espresso at each caf\u00e9 and review the drinks consistently.</p>'
    +'<p>Scores describe the reviewer\u2019s experience during a particular visit and are not a guarantee of future quality or the experience of every customer. Rankings reflect the reviews in our own directory, not necessarily every caf\u00e9 in a location. Our ratings are <strong>editorial assessments</strong>, not a certification of food safety, regulatory compliance, service quality or business conduct.</p>'
    +'</div></div>'

    // Section 2
    +'<div class="section">'
    +'<div class="s-num">02</div>'
    +'<div class="s-title">Caf\u00e9 Information</div>'
    +'<div class="s-body">'
    +'<p>We aim to maintain accurate caf\u00e9 information. However, opening times, prices, menus, locations, ownership and other details can change without notice. <strong>Verify important details directly with the caf\u00e9 before visiting.</strong></p>'
    +'<p>Distance and direction calculations depend on your device\u2019s location services and third-party mapping data. A caf\u00e9 listing is not an endorsement of all its activities and does not imply a commercial relationship between Koffee Review and the caf\u00e9.</p>'
    +'</div></div>'

    // Section 3
    +'<div class="section">'
    +'<div class="s-num">03</div>'
    +'<div class="s-title">Acceptable Use</div>'
    +'<div class="s-body">'
    +'<p>You may use Koffee Review for lawful personal discovery and share links to our reviews. You must not:</p>'
    +'<p>\u2022 Submit fraudulent information or impersonate another person<br>'
    +'\u2022 Interfere with service availability or attempt unauthorised access<br>'
    +'\u2022 Scrape, reproduce or redistribute our content, scores, data or ratings without permission<br>'
    +'\u2022 Use content in a way that infringes rights or misleads others<br>'
    +'\u2022 Use the service to organise harassment of caf\u00e9s, owners or staff</p>'
    +'<p>Legitimate criticism or correction requests are welcome through our contact channels.</p>'
    +'</div></div>'

    // Section 4
    +'<div class="section">'
    +'<div class="s-num">04</div>'
    +'<div class="s-title">Intellectual Property</div>'
    +'<div class="s-body">'
    +'<p>All content, branding, scoring methodology, review data, software and technology are owned by or licensed to Koffee Review Pty Ltd. This includes our proprietary scoring system, review database, analysis tools and all visual assets. See our <a href="/legal" style="color:#E6C073">Intellectual Property Notice</a> for comprehensive protections under Australian law.</p>'
    +'<p>Caf\u00e9 names, logos and other third-party materials identify the relevant businesses; their inclusion does not imply endorsement by those businesses. Permission is required for reuse beyond lawful exceptions and normal sharing of links.</p>'
    +'<p><strong>Do not alter or reproduce a Koffee Review rating sticker, badge or score graphic to imply an unearned score.</strong></p>'
    +'</div></div>'

    // Section 5
    +'<div class="section">'
    +'<div class="s-num">05</div>'
    +'<div class="s-title">Submissions &amp; Corrections</div>'
    +'<div class="s-body">'
    +'<p>If you submit a caf\u00e9 suggestion, correction or other material, please provide accurate information you are permitted to share. We may use submissions to investigate, maintain listings or respond to you.</p>'
    +'<p>See our <a href="/disclosure" style="color:#E6C073">Editorial and Review Policy</a> for our correction process and how we handle disputed reviews. Do not provide confidential or unnecessary personal information in submissions.</p>'
    +'</div></div>'

    // Section 6
    +'<div class="section">'
    +'<div class="s-num">06</div>'
    +'<div class="s-title">Consumer Rights</div>'
    +'<div class="s-body">'
    +'<p>We take reasonable steps to provide useful and accurate information, but information and services may occasionally be incomplete or unavailable. Decisions about caf\u00e9 visits remain yours.</p>'
    +'<p><strong>Nothing in these terms excludes, restricts or modifies any right or remedy that cannot lawfully be excluded, including under the Australian Consumer Law.</strong> We do not limit liability where doing so would be unlawful.</p>'
    +'</div></div>'

    // Section 7
    +'<div class="section">'
    +'<div class="s-num">07</div>'
    +'<div class="s-title">Changes &amp; Governing Law</div>'
    +'<div class="s-body">'
    +'<p>We may update these terms to reflect changes to the service or the law. We will publish the updated date and provide notice of material changes where appropriate.</p>'
    +'<p><strong>Queensland and applicable Australian law govern these terms</strong>, subject to any mandatory rights and jurisdiction rules that apply to you.</p>'
    +'</div></div>'

    // Section 8
    +'<div class="section">'
    +'<div class="s-num">08</div>'
    +'<div class="s-title">Contact</div>'
    +'<div class="s-body">'
    +'<p>Questions, corrections or concerns:</p>'
    +'<p>\u2022 Email: <a href="mailto:koffeereview@gmail.com" style="color:#E6C073">koffeereview@gmail.com</a><br>'
    +'\u2022 Instagram: <a href="https://www.instagram.com/koffeereview" target="_blank" rel="noopener" style="color:#E6C073">@koffeereview</a></p>'
    +'</div></div>'

    // Footer
    +'<div class="ft">'
    +'<div style="margin-bottom:8px">\u00a9 '+year+' Koffee Review Pty Ltd \u00b7 ABN 82 705 025 743</div>'
    +'<a href="/">Home</a><a href="/privacy">Privacy</a><a href="/disclosure">Disclosure</a><a href="/legal">Legal</a>'
    +'</div>'

    +'</div></body></html>';

  res.setHeader("Content-Type","text/html; charset=utf-8");
  res.setHeader("Cache-Control","public, s-maxage=86400, stale-while-revalidate=604800");
  return res.status(200).send(html);
};
