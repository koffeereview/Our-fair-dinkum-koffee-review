module.exports = function(req, res) {
  var year = new Date().getFullYear();
  var updated = "19 December 2026";

  var html = '<!DOCTYPE html><html lang="en"><head>'
    +'<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    +'<title>Editorial &amp; Disclosure Policy | Koffee Review</title>'
    +'<meta name="description" content="How Koffee Review rates caf\u00e9s \u2014 independent visits, evidence-based scores, editorial standards and how to request a correction.">'
    +'<link rel="canonical" href="https://koffeereview.com.au/disclosure">'
    +'<meta name="robots" content="index,follow">'
    +'<meta property="og:title" content="Editorial &amp; Disclosure Policy | Koffee Review">'
    +'<meta property="og:url" content="https://koffeereview.com.au/disclosure">'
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
    +'.pledge-box{background:rgba(230,192,115,0.04);border:1px solid rgba(230,192,115,0.15);border-radius:14px;padding:18px 20px;margin:16px 0}'
    +'.pledge-box p{font-size:13px;color:rgba(255,255,255,0.6);line-height:1.8;margin:0}'
    +'.pledge-box strong{color:#E6C073}'
    +'.evidence-item{display:flex;align-items:flex-start;gap:12px;margin-bottom:14px}'
    +'.evidence-dot{width:6px;height:6px;border-radius:50%;background:#E6C073;flex-shrink:0;margin-top:7px}'
    +'.step-box{background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:14px;padding:18px 20px;margin:16px 0}'
    +'.step-row{display:flex;align-items:flex-start;gap:12px;padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.03);font-size:13px;color:rgba(255,255,255,0.5);line-height:1.7}'
    +'.step-row:last-child{border:none}'
    +'.step-num{font-family:"Bebas Neue",sans-serif;font-size:16px;color:#E6C073;flex-shrink:0;width:22px}'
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
    +'<div class="hero-tag">EDITORIAL STANDARDS</div>'
    +'<h1>Editorial &amp; Disclosure Policy</h1>'
    +'<p class="hero-sub">How we rate caf\u00e9s, maintain independence and handle corrections. Every score on this site is earned, never paid for.</p>'
    +'<div class="updated">Last updated: '+updated+'</div>'
    +'</div>'
    +'<div class="gold-line"></div>'

    // Nav
    +'<div class="nav-links">'
    +'<a href="/terms">\u{1F4D6} Terms of Use</a>'
    +'<a href="/privacy">\u{1F512} Privacy Policy</a>'
    +'<a href="/legal">\u{1F6E1}\uFE0F IP Protection</a>'
    +'</div>'

    // Entity
    +'<div class="entity-box">'
    +'<div class="entity-row"><span class="label">Publisher</span><span class="value">Koffee Review Pty Ltd</span></div>'
    +'<div class="entity-row"><span class="label">ABN</span><span class="value">82 705 025 743</span></div>'
    +'<div class="entity-row"><span class="label">ACN</span><span class="value">705 025 743</span></div>'
    +'</div>'

    // Section 1 — Independence
    +'<div class="section">'
    +'<div class="s-num">01</div>'
    +'<div class="s-title">Independence &amp; Commercial Relationships</div>'
    +'<div class="s-body">'
    +'<div class="pledge-box">'
    +'<p><strong>Our pledge:</strong> Every caf\u00e9 on Koffee Review is visited anonymously and assessed independently. No caf\u00e9 can pay for a review, influence a score or preview a rating before publication. We do not accept payment, free products or other consideration in exchange for coverage or scores.</p>'
    +'</div>'
    +'<p>Koffee Review does not currently carry advertising. If we introduce advertising, sponsored content or commercial partnerships in the future, they will be clearly labelled and will never influence review scores. Any material connection will be disclosed on the relevant page.</p>'
    +'<p>We may earn revenue from affiliate links in the future. If we do, the affiliate relationship will be disclosed alongside the link. Affiliate arrangements will never influence which caf\u00e9s we review or what scores they receive.</p>'
    +'</div></div>'

    // Section 2 — How We Review
    +'<div class="section">'
    +'<div class="s-num">02</div>'
    +'<div class="s-title">How We Review</div>'
    +'<div class="s-body">'
    +'<p>Our review process is designed to be consistent, evidence-based and fair:</p>'

    +'<div class="evidence-item"><div class="evidence-dot"></div><div>'
    +'<p><strong>Anonymous visits</strong> \u2014 we visit caf\u00e9s as regular customers. We do not announce ourselves, request special treatment or accept complimentary items for review purposes.</p>'
    +'</div></div>'

    +'<div class="evidence-item"><div class="evidence-dot"></div><div>'
    +'<p><strong>Consistent criteria</strong> \u2014 every caf\u00e9 is assessed on the same criteria including coffee quality, food quality, atmosphere, service and value. Our scoring methodology is applied uniformly.</p>'
    +'</div></div>'

    +'<div class="evidence-item"><div class="evidence-dot"></div><div>'
    +'<p><strong>Evidence retained</strong> \u2014 for every review we retain visit evidence including the date of visit, payment receipts, original photographs and tasting notes. This evidence supports editorial integrity and is available to respond to disputes.</p>'
    +'</div></div>'

    +'<div class="evidence-item"><div class="evidence-dot"></div><div>'
    +'<p><strong>Single-visit scores</strong> \u2014 scores are based on the experience at the time of the visit. Caf\u00e9s may be re-visited and re-scored if we have reason to believe circumstances have materially changed.</p>'
    +'</div></div>'

    +'<div class="evidence-item"><div class="evidence-dot"></div><div>'
    +'<p><strong>Community input</strong> \u2014 visitors can vote on whether they agree or disagree with a caf\u00e9\u2019s score using our community voting feature. These votes are displayed alongside our editorial score but do not change the editorial rating.</p>'
    +'</div></div>'

    +'</div></div>'

    // Section 3 — Scoring System
    +'<div class="section">'
    +'<div class="s-num">03</div>'
    +'<div class="s-title">Scoring System</div>'
    +'<div class="s-body">'
    +'<p>Caf\u00e9s receive a score out of 100. The score reflects the overall experience across our assessment criteria. Scores are editorial judgments made by the Koffee Review team and are not calculated from user ratings.</p>'
    +'<p>Our rating stamps (displayed on individual caf\u00e9 pages and in our data) are the intellectual property of Koffee Review Pty Ltd, as described in our <a href="/legal">IP Protection</a> page. Caf\u00e9s may not use our scores, stamps or branding in their own marketing without written permission.</p>'
    +'</div></div>'

    // Section 4 — Corrections & Complaints
    +'<div class="section">'
    +'<div class="s-num">04</div>'
    +'<div class="s-title">Corrections &amp; Complaints</div>'
    +'<div class="s-body">'
    +'<p>We take accuracy seriously. If you believe any factual information in a review is incorrect \u2014 for example, an error in a caf\u00e9\u2019s name, location, operating hours or menu details \u2014 we welcome corrections.</p>'

    +'<div class="step-box">'
    +'<div class="step-row"><div class="step-num">1</div><div>Contact us at <a href="mailto:koffeereview@gmail.com">koffeereview@gmail.com</a> or through Instagram <a href="https://www.instagram.com/koffeereview" target="_blank" rel="noopener">@koffeereview</a>, identifying the caf\u00e9 and the specific information you believe is incorrect.</div></div>'
    +'<div class="step-row"><div class="step-num">2</div><div>We will acknowledge your request within 7 days and investigate.</div></div>'
    +'<div class="step-row"><div class="step-num">3</div><div>If we confirm a factual error, we will correct it promptly. If we disagree that the information is inaccurate, we will explain our position.</div></div>'
    +'<div class="step-row"><div class="step-num">4</div><div>If you are unsatisfied with our response, you may escalate your complaint in writing to the publisher at koffeereview@gmail.com with the subject line \u201cEditorial Complaint \u2014 Escalation\u201d.</div></div>'
    +'</div>'

    +'<p><strong>Scores and opinions:</strong> Our scores are editorial opinions, not statements of fact. We will not change a score simply because a caf\u00e9 owner disagrees with it. However, if a caf\u00e9 has made material improvements, we may consider a re-visit and re-assessment. Contact us to request one.</p>'
    +'</div></div>'

    // Section 5 — Caf\u00e9 Submissions
    +'<div class="section">'
    +'<div class="s-num">05</div>'
    +'<div class="s-title">Caf\u00e9 Submissions</div>'
    +'<div class="s-body">'
    +'<p>Anyone can suggest a caf\u00e9 for review through our suggestion form. Submitting a caf\u00e9 does not guarantee a review or a favourable score. We select caf\u00e9s for review at our editorial discretion.</p>'
    +'<p>By submitting a suggestion, you confirm that the information you provide (caf\u00e9 name and suburb) is accurate to your knowledge. We may publish the caf\u00e9\u2019s name and location as part of our review content.</p>'
    +'</div></div>'

    // Section 6 — Content Ownership
    +'<div class="section">'
    +'<div class="s-num">06</div>'
    +'<div class="s-title">Content Ownership &amp; Use</div>'
    +'<div class="s-body">'
    +'<p>All reviews, scores, photographs, design elements, rating stamps and other content published on Koffee Review are owned by Koffee Review Pty Ltd unless otherwise stated. See our <a href="/legal">Intellectual Property Protection</a> page for full details on permitted use and enforcement.</p>'
    +'<p>Caf\u00e9 owners and media may quote brief excerpts for the purpose of commentary or reporting, provided Koffee Review is credited as the source with a link to the original review. Reproducing scores, stamps or substantial portions of our content requires written permission.</p>'
    +'</div></div>'

    // Section 7 — Contact
    +'<div class="section">'
    +'<div class="s-num">07</div>'
    +'<div class="s-title">Contact</div>'
    +'<div class="s-body">'
    +'<p>For editorial questions, correction requests, complaints or permissions:</p>'
    +'<p>\u2022 Email: <a href="mailto:koffeereview@gmail.com">koffeereview@gmail.com</a><br>'
    +'\u2022 Instagram: <a href="https://www.instagram.com/koffeereview" target="_blank" rel="noopener">@koffeereview</a></p>'
    +'</div></div>'

    // Footer
    +'<div class="ft">'
    +'<div style="margin-bottom:8px">\u00a9 '+year+' Koffee Review Pty Ltd \u00b7 ABN 82 705 025 743</div>'
    +'<a href="/">Home</a><a href="/terms">Terms</a><a href="/privacy">Privacy</a><a href="/legal">Legal</a>'
    +'</div>'

    +'</div></body></html>';

  res.setHeader("Content-Type","text/html; charset=utf-8");
  res.setHeader("Cache-Control","public, s-maxage=86400, stale-while-revalidate=604800");
  return res.status(200).send(html);
};
