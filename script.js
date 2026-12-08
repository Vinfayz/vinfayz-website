/* ============================================================
   VINFAYZ — script.js (separate file)
   All site behaviour, in the same order it ran inline:
   intro session check, data, views, router, ambience.
   ============================================================ */
/* The intro plays at most once per session: if it already played, remove
   the loader before first paint so the hero renders immediately. */
try{
  if(sessionStorage.getItem("vinfayz_intro_seen") === "1"){
    var seenLoader = document.getElementById("loader");
    if(seenLoader && seenLoader.parentNode) seenLoader.parentNode.removeChild(seenLoader);
    document.body.classList.remove("intro-lock");
  }
}catch(e){}
/* ================= META PIXEL (ID 1871107957218589) =================
   Guarded wrapper: if the pixel is blocked (ad blocker) or has not
   loaded yet, tracking calls silently do nothing — the site never breaks. */
function trackPixel(ev, params){
  try{ if(typeof fbq === "function") fbq("track", ev, params || {}); }catch(e){}
}
/* ================= CONSENT + ANALYTICS (GA4 + Meta Pixel) =================
   No analytics runs until the visitor accepts the consent banner.
   GA4 Measurement ID is fitted (see DEPLOY.md). GA4 loads only after
   the visitor accepts the consent banner; while the ID is still the
   placeholder, GA4 is skipped silently and nothing breaks. The Meta Pixel (ID 1871107957218589)
   is also loaded only after consent, and only once. */
var GA4_ID = "G-5XCNSFMW6J"; /* GA4 Measurement ID (fitted 2026-11-20) */
var CONSENT_KEY = "vinfayz_consent";
function consentChoice(){
  try{ return localStorage.getItem(CONSENT_KEY); }catch(e){ return null; }
}
function loadPixel(){
  if(typeof fbq === "function") return;
  !function(f,b,e,v,n,t,s)
  {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};
  if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
  n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];
  s.parentNode.insertBefore(t,s)}(window, document,'script',
  'https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', '1871107957218589');
  fbq('track', 'PageView');
}
function loadGA4(){
  if(!GA4_ID || GA4_ID === "G-XXXXXXXXXX") return;
  if(window.gtag) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function(){ dataLayer.push(arguments); };
  var sc = document.createElement("script");
  sc.async = true;
  sc.src = "https://www.googletagmanager.com/gtag/js?id=" + GA4_ID;
  document.head.appendChild(sc);
  gtag("js", new Date());
  gtag("config", GA4_ID);
}
function grantConsent(){
  try{ localStorage.setItem(CONSENT_KEY, "accepted"); }catch(e){}
  loadGA4();
  loadPixel();
}
function declineConsent(){
  try{ localStorage.setItem(CONSENT_KEY, "declined"); }catch(e){}
}
/* GA4 event helper — guarded: does nothing until consent is granted
   and GA4 is actually loaded (real ID). Safe to call anywhere. */
function trackGA4(ev, params){
  try{
    if(consentChoice() !== "accepted") return;
    if(typeof gtag !== "function") return;
    gtag("event", ev, params || {});
  }catch(e){}
}
/* Consent banner wiring — runs once at load. Shows only if the
   visitor has not chosen yet. Accept loads GA4 (if a real ID is set)
   and the Meta Pixel; Decline loads neither. */
(function(){
  var banner = document.getElementById("consentBanner");
  if(!banner) return;
  var choice = consentChoice();
  if(choice === "accepted"){ grantConsent(); return; }
  if(choice === "declined"){ return; }
  banner.hidden = false;
  var acc = document.getElementById("consentAccept");
  var dec = document.getElementById("consentDecline");
  function hide(){ banner.hidden = true; }
  if(acc) acc.addEventListener("click", function(){ grantConsent(); hide(); });
  if(dec) dec.addEventListener("click", function(){ declineConsent(); hide(); });
})();
/* ================= DATA (facts per build spec — do not alter prices/reviews) ================= */
var PRODUCTS = {
  book1: { id:"book1", name:"The Cost of One More Trade", sub:"The Hidden Psychology Behind Overtrading, Revenge Trading & Financial Losses",
    price:149, was:499, cover:"assets/book1-cover.jpg", alt:"Cover of The Cost of One More Trade by Mohd Faij",
    meta:"114 pages · PDF eBook · English", route:"/product/cost-of-one-more-trade" },
  book2: { id:"book2", name:"The Price Matrix", sub:"Decode Market Behaviour. Master the Language of Price",
    price:79, was:null, cover:"assets/book2-cover.jpg", alt:"Cover of The Price Matrix by VINFAYZ",
    meta:"98 pages · PDF eBook · English", route:"/product/price-matrix" },
  /* v11 — VINFAYZ LIFE OS (Notion template). Sold alone or with the books.
     Delivered as a Notion "Duplicate" link that only the server hands out
     after a verified payment — the link is never in this file. */
  lifeos: { id:"lifeos", name:"VINFAYZ LIFE OS", sub:"The Ultimate Personal Productivity System",
    price:199, was:799, cover:"assets/lifeos/lifeos-thumb.jpg", alt:"VINFAYZ LIFE OS — The Ultimate Personal Productivity System",
    meta:"Notion template · 18 databases · 23 templates · 16 charts", route:"/product/vinfayz-life-os", fmt:"Notion template · Instant access", type:"notion" }
};
function fmtOf(id){ return PRODUCTS[id].fmt || "PDF eBook · Instant download"; }
var REVIEWS = [
  { name:"Mohsin Khan", stars:5, date:"6 November 2026", text:"Honestly, I liked this book. It explains how emotions can affect trading decisions. The chapters are easy to understand, and I learned a few things about my own trading habits." },
  { name:"Ayush", stars:5, date:"6 November 2026", text:"Good book for anyone who struggles with overtrading. I could relate to many of the situations mentioned here. Simple language and useful lessons." },
  { name:"Zoya Sheikh", stars:5, date:"6 November 2026", text:"I found this book really interesting. It made me think more carefully before taking trades. A good read, especially for beginners who want to understand trading psychology." },
  { name:"Chirag", stars:5, book:"The Cost of One More Trade", text:"One of the best books I've read about trading psychology. Worth reading." },
  { name:"Riyaz", stars:4, book:"The Price Matrix", text:"Good content and easy language. I learned quite a few new things." },
  { name:"Dharmendra", stars:5, book:"The Cost of One More Trade", text:"Honestly, I used to take too many trades. This book made me realise how important patience is. A good read!" }
];
var FAQS = [
  { q:"How do I get the eBook after I pay?", a:"Instantly. After payment, the thank-you page shows a Download button for your PDF, and a copy is also emailed to the address you entered at checkout. Check your inbox and spam folder." },
  { q:"What format is the book?", a:"A digital PDF in English that works on phone, tablet and computer. The Cost of One More Trade is 114 pages; The Price Matrix is 98 pages." },
  { q:"How do I pay?", a:"On this website, through a secure Razorpay payment page — UPI, cards, net banking or wallets. You return here right after paying, and we never see or store your card details. All prices are in Indian rupees (INR)." },
  { q:"What is The Price Matrix, and can I buy it alone?", a:"The Price Matrix is a 98-page companion eBook on candlestick formations and price action. It is available as a ₹79 add-on with The Cost of One More Trade (₹228 combined). A standalone price is coming soon — it is not sold separately yet." },
  { q:"Will this book make me profitable?", a:"No — and any book that promises that is not being honest with you. VINFAYZ books are educational content about trading psychology and price behaviour. No profit or trading result is promised." },
  { q:"I didn't receive my PDF — what do I do?", a:"First check your inbox and spam folder for the delivery email. If it is still not there, email us at hi@vinfayz.xyz and we will help you get your copy." },
  { q:"Can I read it on my phone?", a:"Yes. Both books are standard PDFs and open on any phone, tablet or computer with a PDF reader." },
  { q:"What is the standalone price of The Price Matrix?", a:"There is no standalone price yet — it is coming later. For now, The Price Matrix is only available as a ₹79 add-on with The Cost of One More Trade, so both books together cost ₹228. It is not sold separately yet." },
  { q:"What is VINFAYZ LIFE OS?", a:"A premium all-in-one Notion template: 18 connected databases, 23 ready templates and 16 charts — a Command Center with one-click buttons, a Productivity Hub with an Eisenhower Priority Matrix, Build vs Quit habits with streaks, a Finance Hub with budgets in ₹, savings rings and account balances, plus goals, projects, learning, journal, job applications, network, achievements and analytics. Launch price ₹199 (regular ₹799)." },
  { q:"Do I need a paid Notion plan for LIFE OS?", a:"No. VINFAYZ LIFE OS works with a free Notion account — on desktop, the web and the Notion mobile app." },
  { q:"How do I get LIFE OS after I pay?", a:"Instantly. The thank-you page shows a “Get your template” button, and the same button is in your confirmation email. Open the link, click Duplicate at the top right, and choose your Notion workspace — the full template is copied into your account. Tip: log in to Notion first." },
  { q:"How long does a refund take?", a:"Where a refund is approved under our Refund Policy — for example a duplicate charge, or a file that was not delivered and cannot be delivered after you contact us — it is returned to your original payment method through our payment provider, Razorpay, in line with its processing timelines. See the full Refund Policy linked in the footer." }
];
var PM_FAQS = [
  { q:"Can I buy The Price Matrix on its own?", a:"Not yet. It is currently a ₹79 add-on with The Cost of One More Trade (₹228 combined). A standalone price is coming later — it has not been set yet — so for now the only way to get The Price Matrix is together with Book 1." },
  { q:"What if I need a refund?", a:"If you were charged twice for the same order, or your file was not delivered and we cannot deliver it after you contact us, we will refund that payment. Approved refunds are returned to your original payment method through our payment provider, Razorpay. The full Refund Policy is linked in the footer." },
  { q:"How and when do I receive it?", a:"Instantly after payment, with your order: a download on the thank-you page plus a copy by email. The Price Matrix is a 98-page PDF in English and opens on any phone, tablet or computer." }
];
var POSTS = {
  "knowing-doing-gap": { title:"The Knowing–Doing Gap", ch:"From Chapter 1 · The Cost of One More Trade", mins:"4 min read",
    body:"<p>Almost every trader knows what they should do. Wait for the setup. Respect the stop loss. Take the planned size, not the emotional size. The knowledge is rarely the problem.</p><p>The problem appears in the few seconds after real money is on the line. The plan says one thing; the feeling says another. Chapter 1 of <em>The Cost of One More Trade</em> calls this the Knowing–Doing Gap — the distance between what a trader knows in a calm moment and what the same trader does in a heated one.</p><h3>Why the gap opens</h3><p>A loss is not experienced as information. It is experienced as a threat. The mind that studied charts quietly in the evening is not the mind that watches a position move against it at speed. Under pressure, attention narrows, patience shrinks, and the rules that felt obvious an hour ago suddenly feel optional.</p><p>This is why more information alone rarely fixes trading behaviour. Another indicator, another strategy video, another market tip — none of these close a gap that is emotional, not intellectual.</p><h3>What actually helps</h3><p>The book argues for working on the doing side of the gap: fewer decisions made in the moment, more decisions made in advance. A written plan. A checklist before entry. A hard rule for when the day ends. These are not glamorous tools, but they are the tools that survive contact with a live market.</p><p>Discipline, in this sense, is not a personality trait. It is a structure you build around yourself for the moments when you cannot trust your own impulses.</p>" },
  "revenge-trading": { title:"Revenge Trading: Fighting the Market", ch:"From Chapter 5 · The Cost of One More Trade", mins:"4 min read",
    body:"<p>It usually starts with one trade that should not have hurt this much. A loss that felt unfair — a stop hunted by a wick, a move that reversed the second you entered. And then a very human thought arrives: <em>I will get it back.</em></p><p>Chapter 5 of <em>The Cost of One More Trade</em> is about what happens next. Revenge trading is not really trading at all. The market stops being something you read and becomes something you fight. Size goes up. Standards go down. The goal quietly changes from following a plan to erasing a feeling.</p><h3>The fight you cannot win</h3><p>The market does not know you are angry. It does not owe you the money back, and it will not return it because you demand it loudly enough with a larger position. Every revenge trade is taken in the worst possible state of mind, at the worst possible time, usually in the same instrument that just hurt you.</p><p>The damage is rarely one bad trade. It is the chain: loss, anger, bigger loss, deeper anger — until the day, and sometimes the week, is gone.</p><h3>Breaking the chain</h3><p>The book's answer is unglamorous and practical: recognise the state, not just the setup. If the urge is to win money <em>back</em> rather than to take a good trade, the trade is already wrong before it is placed. A pause rule after a loss, a daily loss limit, and a post-trade checklist are simple structures — but they are what stand between one bad trade and a bad day.</p>" },
  "mathematics-of-damage": { title:"The Mathematics of Damage", ch:"From Chapter 9 · The Cost of One More Trade", mins:"5 min read",
    body:"<p>Losses and gains are not symmetrical, and Chapter 9 of <em>The Cost of One More Trade</em> shows the arithmetic every trader should feel in their bones.</p><p>Lose 10% of your capital and you need an 11% gain to recover. Lose 25% and you need 33%. Lose half your account and you must double what remains — a 100% gain — just to stand where you started. The deeper the hole, the steeper the climb, and the climb is always steeper than the fall felt.</p><h3>Why this matters more than any setup</h3><p>This is the quiet mathematics behind why one emotional session can cost weeks. A trader who risks small and loses small stays in the shallow end of the recovery table, where getting back is ordinary work. A trader who revenge-trades into a 40% drawdown has signed up for a 67% recovery — usually while their confidence is at its lowest.</p><p>The Recovery Formula in the book is not presented as theory. It is presented as a reason: the strongest argument for position sizing, daily loss limits and walking away is not discipline for its own sake. It is arithmetic.</p><h3>Protect the base</h3><p>Capital is the base every future return is calculated from. Every rupee defended in a bad moment is a rupee that does not need to be earned twice. Understand the cost — and the habit starts to change.</p>" },
  "30-day-challenge": { title:"The 30-Day Discipline Challenge", ch:"From the Workbook · The Cost of One More Trade", mins:"4 min read",
    body:"<p>Reading about discipline and practising it are two different things. That is why <em>The Cost of One More Trade</em> ends not with a conclusion, but with a workbook — and at its centre, a 30-Day Discipline Challenge.</p><p>The idea is deliberately small: one modest task a day, building across four themed weeks. No heroic promises, no overnight transformation. Just a structure that makes discipline something you do, not something you admire.</p><h3>The four weeks</h3><p><strong>Week 1 — Awareness.</strong> Before changing anything, see it clearly. Track the trades, the urges, the moments the plan was abandoned and why.</p><p><strong>Week 2 — Structure.</strong> Put the scaffolding in place: a pre-trade checklist, written personal trading rules, defined risk for the day.</p><p><strong>Week 3 — Control.</strong> Practise the hard moments on purpose — the pause after a loss, the session that ends on time, the trade that is skipped because it was never in the plan.</p><p><strong>Week 4 — Consistency.</strong> The least dramatic week, and the most important one. Repeat the structure until it stops feeling like effort and starts feeling like how you trade.</p><p>Thirty days will not make anyone a master trader. But thirty days of kept promises to yourself will do something no strategy can: it will prove, with evidence, that your behaviour can change.</p>" }
};
var CHECK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>';
var TICK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>';

/* ================= CART (persisted in localStorage) =================
   The cart is saved on every change and restored on load, so a reload,
   a back-button press or a return from the checkout page never empties it. */
var CART_KEY = "vinfayz_cart_v1";
function loadCart(){
  try{
    var raw = localStorage.getItem(CART_KEY);
    if(!raw) return [];
    var arr = JSON.parse(raw), out = [];
    if(!arr || !arr.length) return [];
    arr.forEach(function(id){ if(PRODUCTS[id] && out.indexOf(id) === -1) out.push(id); });
    /* The Price Matrix is an add-on: it can never sit in the cart alone. */
    if(out.indexOf("book2") !== -1 && out.indexOf("book1") === -1) out.unshift("book1");
    return out;
  }catch(e){ return []; }
}
function saveCart(){ try{ localStorage.setItem(CART_KEY, JSON.stringify(cart)); }catch(e){} }
var cart = loadCart();
function inCart(id){ return cart.indexOf(id) !== -1; }
function cartHasBook(){ return inCart("book1") || inCart("book2"); }
function cartTotal(){ var t=0; cart.forEach(function(id){ t += PRODUCTS[id].price; }); return t; }
function cartSavings(){ return (inCart("book1") ? 350 : 0) + (inCart("lifeos") ? 600 : 0); }
function updateCartBadge(){ saveCart(); var cc = document.getElementById("cartCount"); if(cc) cc.textContent = cart.length; var bc = document.getElementById("bottomCartCount"); if(bc) bc.textContent = cart.length; if(typeof refreshDynCart === "function") refreshDynCart(); }
function toast(msg, link){
  var t = document.getElementById("toast");
  if(!t) return;
  t.innerHTML = msg + (link ? ' <a href="/cart">View cart</a>' : "");
  t.classList.add("show");
  clearTimeout(t._h); t._h = setTimeout(function(){ t.classList.remove("show"); }, 3400);
}
function addToCart(id, silent){
  if(id === "book2" && !inCart("book1")){
    addToCart("book1", true);
    cart.push("book2");
    updateCartBadge();
    trackPixel("AddToCart", {content_ids:["book2"], content_type:"product", value:79, currency:"INR"}); trackGA4("add_to_cart", {currency:"INR", value:79, items:[{item_id:"book2", item_name:"The Price Matrix", price:79}]});
    toast("Both books added — The Price Matrix joins as the ₹79 add-on.", true);
    return;
  }
  if(inCart(id)){ if(!silent) toast(PRODUCTS[id].name + " is already in your cart.", true); return; }
  cart.push(id);
  updateCartBadge();
  trackPixel("AddToCart", {content_ids:[id], content_type:"product", value:PRODUCTS[id].price, currency:"INR"}); trackGA4("add_to_cart", {currency:"INR", value:PRODUCTS[id].price, items:[{item_id:id, item_name:PRODUCTS[id].name, price:PRODUCTS[id].price}]});
  if(!silent) toast(PRODUCTS[id].name + " added to cart.", true);
}
function addBundle(){ addToCart("book1", true); if(!inCart("book2")){ cart.push("book2"); trackPixel("AddToCart", {content_ids:["book2"], content_type:"product", value:79, currency:"INR"}); trackGA4("add_to_cart", {currency:"INR", value:79, items:[{item_id:"book2", item_name:"The Price Matrix", price:79}]}); } updateCartBadge(); toast("Bundle added — both books for ₹228.", true); }
function removeFromCart(id){
  if(id === "book1" && inCart("book2")){
    cart = cart.filter(function(x){ return x !== "book1" && x !== "book2"; });
    updateCartBadge(); render();
    toast("The Price Matrix is an add-on with Book 1, so both books were removed from your cart.");
    return;
  }
  cart = cart.filter(function(x){ return x !== id; });
  updateCartBadge(); render();
}
function clearCart(){ cart = []; updateCartBadge(); render(); }

/* ================= SHARED BUILDERS ================= */
function starsHTML(){ return '<span class="stars" aria-label="5 out of 5 stars">★★★★★</span>'; }
function reviewsHTML(){
  return REVIEWS.map(function(r){
    var meta = [r.date, r.book].filter(function(x){ return !!x; }).join(" · ");
    return '<article class="reviewcard rv">' + starsFor(r.stars || 5) +
      '<blockquote>“' + r.text + '”</blockquote>' +
      '<div class="who"><span class="avatar" aria-hidden="true">' + r.name.charAt(0) + '</span>' +
      '<span><strong style="color:var(--ink)">' + r.name + '</strong><br><span class="verified">✓ Verified buyer</span><br><span class="small muted">' + meta + '</span></span></div></article>';
  }).join("");
}
/* Renders N filled stars out of 5 (used by reviewsHTML). */
function starsFor(n){
  return '<span class="stars" aria-label="' + n + ' out of 5 stars">' + '★'.repeat(n) + '☆'.repeat(5 - n) + '</span>';
}
/* Trust badges shown next to the buy button on product pages. */
/* Short compliance disclaimer — shown on the homepage, every product
   page (via trustBadgesHTML) and the checkout modal. Never softened. */
function disclaimerHTML(){
  return '<p class="disclaimer">Educational content only. No profit or trading result is promised. Trading involves substantial risk of loss.</p>';
}
function trustBadgesHTML(){
  return '<ul class="trustbadges" aria-label="Why buy from VINFAYZ"><li>✓ Instant PDF delivery</li><li>✓ Secure Razorpay checkout</li><li><a href="/refund">Refund policy</a></li></ul>' + disclaimerHTML();
}
function priceHTML(p, big){
  var h = '<div class="price"><span class="now">₹' + p.price + '</span>';
  if(p.was) h += '<span class="was">₹' + p.was + '</span><span class="offbadge">' + Math.round((1 - p.price / p.was) * 100) + '% OFF</span>';
  return h + '</div>';
}
function cardBook1(){
  return '<article class="pcard rv"><a class="coverbox" href="/product/cost-of-one-more-trade" aria-label="View The Cost of One More Trade"><picture><source srcset="assets/book1-cover.webp" type="image/webp"><img src="assets/book1-cover.jpg" alt="Cover of The Cost of One More Trade" width="400" height="600"></picture></a>' +
  '<div class="body"><span class="tag" style="color:var(--gold-deep)">Trading Psychology · Bestseller</span>' +
  '<h3><a href="/product/cost-of-one-more-trade">The Cost of One More Trade</a></h3>' +
  '<p class="sub">The hidden psychology behind overtrading, revenge trading &amp; financial losses.</p>' +
  '<p class="meta">114 pages · PDF eBook · English · by Mohd Faij</p>' + starsHTML() +
  '<div class="foot">' + priceHTML(PRODUCTS.book1) +
  '<p class="small muted">You save ₹350 · Instant PDF delivery</p>' +
  '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-gold magnetic" data-add="book1" style="flex:1">Add to Cart</button><a class="btn btn-ghost magnetic" href="/product/cost-of-one-more-trade">Details</a></div></div></div></article>';
}
function cardBook2(){
  return '<article class="pcard rv"><a class="coverbox" href="/product/price-matrix" aria-label="View The Price Matrix"><picture><source srcset="assets/book2-cover.webp" type="image/webp"><img src="assets/book2-cover.jpg" alt="Cover of The Price Matrix" width="400" height="600"></picture></a>' +
  '<div class="body"><span class="tag" style="color:var(--gold-deep)">Price Action · Add-on</span>' +
  '<h3><a href="/product/price-matrix">The Price Matrix</a></h3>' +
  '<p class="sub">Decode market behaviour. Master the language of price.</p>' +
  '<p class="meta">98 pages · PDF eBook · English · 30 formations</p>' +
  '<div class="foot"><div class="price"><span class="now">₹79</span><span class="small muted" style="text-decoration:none">with Book 1</span></div>' +
  '<p class="small muted">About: sold as a ₹79 add-on with The Cost of One More Trade (₹228 combined). A standalone price is coming soon.</p>' +
  '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-gold magnetic" data-add="book2" style="flex:1">Add with Book 1</button><a class="btn btn-ghost magnetic" href="/product/price-matrix">Details</a></div></div></div></article>';
}
function cardBundle(){
  return '<article class="pcard rv"><a class="coverbox bundle-covers" href="/product/bundle" aria-label="View the bundle — both books together"><picture><source srcset="assets/book1-cover.webp" type="image/webp"><img src="assets/book1-cover.jpg" alt="The Cost of One More Trade cover" width="400" height="600"></picture><picture><source srcset="assets/book2-cover.webp" type="image/webp"><img src="assets/book2-cover.jpg" alt="The Price Matrix cover" width="400" height="600"></picture></a>' +
  '<div class="body"><span class="tag" style="color:var(--gold-deep)">The Complete Shelf · Bundle</span>' +
  '<h3>Both Books Together</h3>' +
  '<p class="sub">Mind first, then method — psychology and price action in one order.</p>' +
  '<p class="meta">212 pages total · 2 PDF eBooks · English</p>' +
  '<div class="foot"><div class="price"><span class="now">₹228</span><span class="offbadge">BUNDLE</span></div>' +
  '<p class="small muted">₹149 + ₹79 add-on · Exactly what the secure checkout charges</p>' +
  '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-ink magnetic" data-bundle="1" style="flex:1">Add Bundle to Cart</button><a class="btn btn-ghost magnetic" href="/product/bundle">Details</a></div></div></div></article>';
}
function cardLifeOS(){
  return '<article class="pcard rv"><a class="coverbox os-coverbox" href="/product/vinfayz-life-os" aria-label="View VINFAYZ LIFE OS"><picture><source srcset="assets/lifeos/lifeos-thumb.webp" type="image/webp"><img src="assets/lifeos/lifeos-thumb.jpg" alt="VINFAYZ LIFE OS — premium all-in-one Notion workspace" width="360" height="450" loading="lazy"></picture><span class="os-newpill">New · Notion</span></a>' +
  '<div class="body"><span class="tag" style="color:var(--gold-deep)">Notion Template · New launch</span>' +
  '<h3><a href="/product/vinfayz-life-os">VINFAYZ LIFE OS</a></h3>' +
  '<p class="sub">The Ultimate Personal Productivity System — tasks, habits, goals, finance and journal in one Notion workspace.</p>' +
  '<p class="meta">18 databases · 23 templates · 16 charts · Works with free Notion</p>' +
  '<div class="foot">' + priceHTML(PRODUCTS.lifeos) +
  '<p class="small muted">Launch price · You save ₹600 · Instant access</p>' +
  '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-gold magnetic" data-add="lifeos" style="flex:1">Add to Cart</button><a class="btn btn-ghost magnetic" href="/product/vinfayz-life-os">Details</a></div></div></div></article>';
}
var LIFEOS_CAT_ITEM = '<div data-cat="notion" data-name="vinfayz life os lifeos notion template templates workspace productivity tasks habits goals budget finance expense savings planner journal dashboard">';
function trustBarHTML(){
  var items = ["Instant PDF download","Secure Razorpay checkout","PDF sent to your email","114 pages · English","UPI, QR &amp; cards"];
  return '<div class="trustbar"><div class="wrap"><div class="row">' + items.map(function(i){ return '<span>' + TICK_SVG.replace("<svg",'<svg width="17" height="17"') + i + '</span>'; }).join("") + '</div></div></div>';
}
function faqItemHTML(f, open){
  return '<div class="faqitem' + (open ? " open" : "") + '"><button aria-expanded="' + (open?"true":"false") + '">' + f.q + '<span class="chev" aria-hidden="true">+</span></button><div class="ans"' + (open ? ' style="max-height:300px"' : "") + '><p>' + f.a + '</p></div></div>';
}
function pageHead(kicker, title, lede){
  return '<section class="pagehead"><div class="wrap pagehead-inner">' +
  '<div class="pagehead-top rv"><a class="ph-crumb" href="/">VINFAYZ</a><span class="ph-sep" aria-hidden="true">/</span><span class="ph-kicker">' + kicker + '</span></div>' +
  '<h1 class="pagehead-title rv">' + title + '</h1>' +
  (lede ? '<p class="pagehead-lede rv">' + lede + '</p>' : "") +
  '<div class="pagehead-rule rv" aria-hidden="true"></div></div></section>';
}
/* ================= VIEWS ================= */
function tickerHTML(){
  var items = ["DISCIPLINE FIRST","NEW · VINFAYZ LIFE OS","NOTION TEMPLATES","INSTANT PDF DELIVERY","SECURE CHECKOUT VIA RAZORPAY","TRADING PSYCHOLOGY","PRICE ACTION","WORKBOOKS & CHALLENGES","READ ON ANY DEVICE","NO PROFIT PROMISES — EVER"];
  var seq = items.map(function(i){ return '<span>' + i + '</span><span class="dot" aria-hidden="true">◆</span>'; }).join("");
  return '<div class="ticker" aria-hidden="true"><div class="ticker-track">' + seq + seq + '</div></div>';
}
function categoriesHTML(){
  return '<section><div class="wrap pad">' +
    '<span class="kicker rv">Start here · Three shelves, one store</span>' +
    '<h2 class="h-xl rv" style="margin:16px 0 10px">What do you need to <span class="serif-i">work on?</span></h2>' +
    '<p class="lede rv" style="margin-bottom:38px">VINFAYZ is not one book with a homepage built around it. It is a store with distinct shelves — fix the mind, learn to read price, or organise your whole life in Notion. Start on any one.</p>' +
    '<div class="catgrid">' +
      '<article class="catcard rv"><picture><source srcset="assets/book1-cover.webp" type="image/webp"><img src="assets/book1-cover.jpg" alt="The Cost of One More Trade cover" width="184" height="276" loading="lazy"></picture>' +
        '<div><span class="tag" style="color:var(--gold-deep)">Shelf 01 · Trading Psychology</span>' +
        '<h3>The mind behind the trade</h3>' +
        '<p>Overtrading, revenge trading, FOMO and emotional decisions — covered by <strong style="color:var(--ink)">The Cost of One More Trade</strong>, with its workbook and 30-Day Discipline Challenge.</p>' +
        '<p class="catmeta">1 eBook · 114 pages · ₹149</p>' +
        '<div class="catlinks"><a class="btn btn-gold magnetic" href="/product/cost-of-one-more-trade">View This Book</a><a class="btn btn-ghost magnetic" href="/shop">Shop Trading Psychology</a></div></div></article>' +
      '<article class="catcard rv"><picture><source srcset="assets/book2-cover.webp" type="image/webp"><img src="assets/book2-cover.jpg" alt="The Price Matrix cover" width="184" height="276" loading="lazy"></picture>' +
        '<div><span class="tag" style="color:var(--gold-deep)">Shelf 02 · Price Action</span>' +
        '<h3>The language of price</h3>' +
        '<p>30 candlestick formations, market behaviour and chart reading — covered by <strong style="color:var(--ink)">The Price Matrix</strong>, with case studies, a mistake file and a self-test.</p>' +
        '<p class="catmeta">1 eBook · 98 pages · ₹79 add-on · Bundle-only for now</p>' +
        '<div class="catlinks"><a class="btn btn-gold magnetic" href="/product/price-matrix">View This Book</a><a class="btn btn-ghost magnetic" href="/shop">Shop Price Action</a></div></div></article>' +
      '<article class="catcard catcard-os rv"><picture><source srcset="assets/lifeos/lifeos-thumb.webp" type="image/webp"><img src="assets/lifeos/lifeos-thumb.jpg" alt="VINFAYZ LIFE OS — Notion template" width="184" height="230" loading="lazy"></picture>' +
        '<div><span class="tag" style="color:var(--gold-deep)">Shelf 03 · Notion Templates · New</span>' +
        '<h3>Your whole life, organised</h3>' +
        '<p>Tasks, habits, goals, budgets, journal and learning in one Notion system — <strong style="color:var(--ink)">VINFAYZ LIFE OS</strong>, with 18 connected databases, 23 ready templates and 16 charts. Works with free Notion.</p>' +
        '<p class="catmeta">1 Notion template · Launch price ₹199 <s>₹799</s> · 75% OFF</p>' +
        '<div class="catlinks"><a class="btn btn-gold magnetic" href="/product/vinfayz-life-os">View LIFE OS</a><button class="btn btn-ghost magnetic" data-add="lifeos" type="button">Add to Cart — ₹199</button></div></div></article>' +
    '</div>' +
    '<div class="catbundle rv"><div style="flex:1;min-width:min(300px,100%)"><span class="tag" style="color:var(--gold-light)">The Complete Shelf · Bundle</span>' +
      '<h3 style="margin:8px 0 6px">Want both shelves in one order?</h3>' +
      '<p>Mind first, then method. Both books together, delivered instantly as PDFs — exactly what the secure checkout charges.</p></div>' +
      '<div class="cb-price"><b>₹228</b><span>₹149 + ₹79 add-on</span></div>' +
      '<button class="btn btn-gold magnetic" data-bundle="1">Add Both Books</button></div>' +
  '</div></section>';
}
function showcaseHTML(){
  return '<section class="showcase-sec" style="background:var(--cream);border-top:1px solid var(--line-soft);border-bottom:1px solid var(--line-soft)"><div class="wrap pad">' +
    '<span class="kicker rv">Featured trailer · One product from the catalogue</span>' +
    '<h2 class="h-xl rv" style="margin:14px 0 34px">One book, <span class="serif-i">up close.</span></h2>' +
    '<div class="sc-videogrid">' +
      '<div class="sc-playerwrap rv"><div class="sc-player" id="showcase">' +
        '<video id="scVideo" controls preload="metadata" playsinline poster="assets/trailer-poster.jpg" aria-label="The Cost of One More Trade — official trailer video"><source src="assets/trailer.mp4" type="video/mp4"></video>' +
        '<button class="sc-overlay" id="scOverlay" type="button" aria-label="Play the trailer"><span class="playdisc" aria-hidden="true">▶</span><span class="playlabel">Watch the trailer<small>22 seconds · Book 1 — Trading Psychology</small></span></button>' +
      '</div>' +
      '<p class="sc-caption">Official trailer · The Cost of One More Trade · 0:22</p></div>' +
      '<div class="sc-copy rv">' +
        '<span class="tag">Book 1 of 2 · Trading Psychology</span>' +
        '<h3>The Cost of One More Trade — trailer</h3>' +
        '<p>This 22-second trailer belongs to one product in the store — the psychology book. The second shelf, The Price Matrix on price action, sits right beside it in the catalogue. Press play, then compare both before you choose.</p>' +
        '<ul class="sc-points">' +
          '<li><b>This book</b><span>15 chapters, a practical workbook and the 30-Day Discipline Challenge. ₹149.</span></li>' +
          '<li><b>The other shelf</b><span>The Price Matrix — 30 formations and price-action reading. ₹79 as an add-on.</span></li>' +
          '<li><b>Together</b><span>Both books in one order for ₹228, delivered instantly.</span></li>' +
        '</ul>' +
        '<div class="sc-actions" style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn-gold magnetic" href="/product/cost-of-one-more-trade">Book 1 Details — ₹149</a><a class="btn btn-ghost magnetic" href="/product/price-matrix">Book 2 Details</a><a class="btn btn-ghost magnetic" href="/shop">Browse the Store</a></div>' +
      '</div>' +
    '</div>' +
  '</div></section>';
}
function platformFeaturesHTML(){
  var feats = [
    ["01","Instant delivery","Pay and start. Your PDF download — or your Notion template link — appears on the thank-you page the second payment succeeds, and a copy lands in your inbox."],
    ["02","Secure Razorpay checkout","You pay in Razorpay\u2019s secure payment window — UPI, cards or net banking — and this site never sees your card details."],
    ["03","Use anywhere","Standard PDFs that open on phone, tablet and computer, and Notion templates that work with free Notion on desktop, web and the mobile app."],
    ["04","Honest products","No signals. No profit promises. Just psychology, price action and practical systems built to change behaviour, not to hype."]
  ];
  return '<section><div class="wrap pad">' +
    '<span class="kicker rv">Why VINFAYZ</span><h2 class="h-xl rv" style="margin:16px 0 12px">A platform, <span class="serif-i">not just a book.</span></h2>' +
    '<p class="lede rv" style="margin-bottom:40px">Every VINFAYZ product is digital-first: published, delivered and supported through one store — so buying takes a minute and you can start instantly.</p>' +
    '<div class="featgrid">' + feats.map(function(f){ return '<div class="feat rv"><span class="feat-ic" aria-hidden="true">' + f[0] + '</span><h3>' + f[1] + '</h3><p>' + f[2] + '</p></div>'; }).join("") + '</div>' +
  '</div></section>';
}
function catalogSectionHTML(heading){
  return '<section id="catalog" style="background:var(--cream);border-top:1px solid var(--line-soft);border-bottom:1px solid var(--line-soft)"><div class="wrap pad">' +
    '<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:18px;flex-wrap:wrap"><div><span class="kicker rv">The store · Live catalogue</span><h2 class="h-xl rv" style="margin:14px 0 8px">' + heading + '</h2><p class="rv muted">Search and filter the shelf — every price and option updates live, right here on the homepage.</p></div>' +
    '<a class="btn btn-ghost magnetic rv" href="/shop">Open Full Store</a></div>' +
    '<div class="searchbox rv" style="margin-top:26px"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg><input id="shopSearch" type="search" placeholder="Search products — try “notion”, “revenge”, “candlestick”…" aria-label="Search products"></div>' +
    '<div class="search-meta rv" data-search-meta style="display:none"><span data-search-count></span><button type="button" class="clear-search" data-clear-search>Clear search ×</button></div>' +
    '<div class="chiprow rv" role="group" aria-label="Filter products" style="margin:22px 0 30px">' +
      '<button class="chip on" data-filter="all">All Products</button><button class="chip" data-filter="psychology">Trading Psychology</button><button class="chip" data-filter="price">Price Action</button><button class="chip" data-filter="notion">Notion Templates</button><button class="chip" data-filter="bundle">Bundles</button></div>' +
    '<div class="cards" data-catalog>' +
      LIFEOS_CAT_ITEM + cardLifeOS() + '</div>' +
      '<div data-cat="psychology" data-name="the cost of one more trade overtrading revenge trading fomo psychology workbook challenge discipline">' + cardBook1() + '</div>' +
      '<div data-cat="price" data-name="the price matrix candlestick price action formations bullish bearish chart test">' + cardBook2() + '</div>' +
      '<div data-cat="bundle" data-name="both books bundle complete shelf psychology price action">' + cardBundle() + '</div>' +
    '</div><p class="small muted" data-catalog-empty style="display:none;margin-top:10px">No product matches that search yet. Try “notion”, “psychology” or “price”.</p>' +
  '</div></section>';
}
function heroSpotHTML(){
  var IC = {
    star:'<svg class="ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5l2.8 6 6.6.7-4.9 4.5 1.3 6.5L12 17l-5.8 3.2 1.3-6.5L2.6 9.2l6.6-.7z"/></svg>',
    chart:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg>',
    cart:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.6"/><circle cx="17" cy="20" r="1.6"/><path d="M2 3h3l2.6 12.4a1.5 1.5 0 0 0 1.5 1.1h8.6a1.5 1.5 0 0 0 1.5-1.2L21 7H6"/></svg>',
    plus:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    tag:'<svg class="ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.6 13.4L11 3.8A2 2 0 0 0 9.6 3.2H4a1 1 0 0 0-1 1v5.6c0 .5.2 1 .6 1.4l9.6 9.6a2 2 0 0 0 2.8 0l4.6-4.6a2 2 0 0 0 0-2.8zM6.5 8A1.5 1.5 0 1 1 8 6.5 1.5 1.5 0 0 1 6.5 8z"/></svg>',
    doc:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 13h6M9 17h6"/></svg>',
    chev:'<svg class="ic chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
    shield:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l8 3v6c0 5-3.5 9.3-8 11-4.5-1.7-8-6-8-11V5z"/><path d="M9 12l2 2 4-4"/></svg>',
    bolt:'<svg class="ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2L4.5 13.5H11L9.5 22 19 10h-6.5z"/></svg>',
    refund:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>',
    headset:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 13a8 8 0 0 1 16 0"/><rect x="2" y="13" width="4" height="6" rx="2"/><rect x="18" y="13" width="4" height="6" rx="2"/><path d="M20 19a3 3 0 0 1-3 3h-3"/></svg>'
  };
  var slides = [
    { tag:IC.star + "New launch · Notion Template", name:"VINFAYZ LIFE OS",
      sub:"The Ultimate Personal Productivity System — 18 connected databases, 23 ready templates and 16 charts. Works with free Notion.",
      cover:'<a class="hspot-cover hspot-os" href="/product/vinfayz-life-os" aria-label="View VINFAYZ LIFE OS"><picture><source srcset="assets/lifeos/lifeos-thumb.webp" type="image/webp"><img src="assets/lifeos/lifeos-thumb.jpg" alt="VINFAYZ LIFE OS — premium all-in-one Notion workspace" width="360" height="450"></picture></a>',
      price:'<span class="hs-now">₹199</span><s>₹799</s><span class="hs-off">' + IC.tag + '75% OFF</span>',
      cta:'<button class="btn btn-gold magnetic btn-buy-pulse" data-buynow="lifeos">' + IC.cart + 'Buy Now ₹199</button><button class="btn btn-gold-outline magnetic" data-add="lifeos">' + IC.plus + 'Add to Cart</button>',
      details:'<a class="btn-details-full" href="/product/vinfayz-life-os">' + IC.doc + '<span>Details</span>' + IC.chev + '</a>' },
    { tag:IC.chart + "Bestseller · Trading Psychology", name:"The Cost of One More Trade",
      sub:"The hidden psychology behind overtrading, revenge trading &amp; financial losses. 114 pages, workbook included.",
      cover:'<a class="hspot-cover" href="/product/cost-of-one-more-trade" aria-label="View The Cost of One More Trade"><span class="bk-scene"><span class="bk-glow" aria-hidden="true"></span><span class="bk-float"><span class="book3d"><span class="bk-back" aria-hidden="true"></span><picture><source srcset="assets/book1-cover.webp" type="image/webp"><img src="assets/book1-cover.jpg" alt="The Cost of One More Trade — front cover" width="720" height="1080" fetchpriority="high"></picture><span class="bk-shine" aria-hidden="true"></span></span></span><span class="bk-shadow" aria-hidden="true"></span></span></a>',
      price:'<span class="hs-now">₹149</span><s>₹499</s><span class="hs-off">' + IC.tag + '70% OFF</span>',
      cta:'<button class="btn btn-gold magnetic btn-buy-pulse" data-buynow="book1">' + IC.cart + 'Buy Now ₹149</button><button class="btn btn-gold-outline magnetic" data-add="book1">' + IC.plus + 'Add to Cart</button>',
      details:'<a class="btn-details-full" href="/product/cost-of-one-more-trade">' + IC.doc + '<span>Details</span>' + IC.chev + '</a>' },
    { tag:IC.chart + "Add-on · Price Action", name:"The Price Matrix",
      sub:"Decode market behaviour. Master the language of price — 30 candlestick formations in 98 pages.",
      cover:'<a class="hspot-cover" href="/product/price-matrix" aria-label="View The Price Matrix"><span class="bk-scene"><span class="bk-glow" aria-hidden="true"></span><span class="bk-float"><span class="book3d"><span class="bk-back" aria-hidden="true"></span><picture><source srcset="assets/book2-cover.webp" type="image/webp"><img src="assets/book2-cover.jpg" alt="The Price Matrix — front cover" width="720" height="1080"></picture><span class="bk-shine" aria-hidden="true"></span></span></span><span class="bk-shadow" aria-hidden="true"></span></span></a>',
      price:'<span class="hs-now">₹79</span><span class="hs-note">add-on · ₹228 together with Book 1</span>',
      cta:'<button class="btn btn-gold magnetic btn-buy-pulse" data-buynow="book2">' + IC.cart + 'Buy Now ₹228</button><button class="btn btn-gold-outline magnetic" data-add="book2">' + IC.plus + 'Add to Cart</button>',
      details:'<a class="btn-details-full" href="/product/price-matrix">' + IC.doc + '<span>Details</span>' + IC.chev + '</a>' },
    { tag:IC.chart + "Best Value · The Complete Shelf", name:"Both Books Together",
      sub:"Mind first, then method — psychology and price action in one order. 212 pages, delivered instantly.",
      cover:'<a class="hspot-cover duo" href="/shop" aria-label="View the bundle in the store"><span class="bk-scene bk-a"><span class="bk-glow" aria-hidden="true"></span><span class="bk-float"><span class="book3d" data-ry="-26"><span class="bk-back" aria-hidden="true"></span><picture><source srcset="assets/book1-cover.webp" type="image/webp"><img src="assets/book1-cover.jpg" alt="The Cost of One More Trade cover" width="720" height="1080"></picture><span class="bk-shine" aria-hidden="true"></span></span></span><span class="bk-shadow" aria-hidden="true"></span></span><span class="bk-scene bk-b"><span class="bk-glow" aria-hidden="true"></span><span class="bk-float"><span class="book3d" data-ry="-8"><span class="bk-back" aria-hidden="true"></span><picture><source srcset="assets/book2-cover.webp" type="image/webp"><img src="assets/book2-cover.jpg" alt="The Price Matrix cover" width="720" height="1080"></picture><span class="bk-shine" aria-hidden="true"></span></span></span><span class="bk-shadow" aria-hidden="true"></span></span></a>',
      price:'<span class="hs-now">₹228</span><span class="hs-off">BUNDLE</span>',
      cta:'<button class="btn btn-gold magnetic" data-bundle="1">' + IC.cart + 'Add Bundle — ₹228</button>',
      details:'<a class="btn-details-full" href="/shop">' + IC.doc + '<span>Open Store</span>' + IC.chev + '</a>' }
  ];
  var trust = '<div class="hspot-trust"><span>' + IC.shield + 'Secure Checkout</span><span>' + IC.bolt + 'Instant Download</span><span>' + IC.refund + '7-Day Refund Policy</span><span>' + IC.headset + 'Dedicated Support</span></div>';
  return '<div class="hspot rv" id="heroSpot" aria-roledescription="carousel" aria-label="Featured products">' +
    '<div class="hspot-head"><span class="hspot-pill">' + IC.star + 'Featured · Live from the store</span>' +
    '<span class="hspot-nav"><button type="button" data-spotnav="-1" aria-label="Previous product">‹</button><button type="button" data-spotnav="1" aria-label="Next product">›</button></span></div>' +
    slides.map(function(s, i){
      return '<div class="hspot-slide' + (i === 0 ? " on" : "") + '">' + s.cover +
      '<div class="hspot-info"><span class="hspot-pill">' + s.tag + '</span><h3>' + s.name + '</h3><p>' + s.sub + '</p>' +
      '<div class="hspot-price">' + s.price + '</div><div class="hspot-cta">' + s.cta + '</div>' + s.details + '</div></div>';
    }).join("") +
    '<div class="hspot-dots" role="tablist" aria-label="Choose featured product">' +
      slides.map(function(s, i){ return '<button type="button" data-spot="' + i + '"' + (i === 0 ? ' class="on"' : "") + ' aria-label="Show ' + s.name + '"></button>'; }).join("") +
    '</div>' + trust + '</div>';
}
function shelfHTML(){
  return '<section id="shelf"><div class="wrap pad">' +
    '<span class="kicker rv">Build your order</span>' +
    '<h2 class="h-xl rv" style="margin:16px 0 10px">Two ways to <span class="serif-i">buy.</span></h2>' +
    '<p class="lede rv" style="margin-bottom:36px">The store sells two books, and there are two ways to order them: Book 1 on its own, or both books together. Pick one and the price updates instantly — the total here is exactly what the secure checkout charges.</p>' +
    '<div class="shelf-grid">' +
      '<div class="shelf-opts rv" role="radiogroup" aria-label="Choose your product option">' +
        '<button type="button" class="optcard on" data-shelf="book1" role="radio" aria-checked="true">' +
          '<span class="opt-radio" aria-hidden="true"></span>' +
          '<span class="opt-main"><span class="opt-top"><strong>The Cost of One More Trade</strong><span class="opt-price">₹149 <s>₹499</s></span></span>' +
          '<span class="opt-desc">Book 1 · 114 pages · Trading psychology with the practical workbook and the 30-Day Discipline Challenge.</span>' +
          '<span class="tag" style="color:var(--gold-deep)">70% OFF · You save ₹350</span></span>' +
        '</button>' +
        '<button type="button" class="optcard" data-shelf="bundle" role="radio" aria-checked="false">' +
          '<span class="opt-radio" aria-hidden="true"></span>' +
          '<span class="opt-main"><span class="opt-top"><strong>Both Books — The Complete Shelf</strong><span class="opt-price">₹228</span></span>' +
          '<span class="opt-desc">Book 1 + The Price Matrix add-on · 212 pages · Psychology first, price action second — the full VINFAYZ shelf in one order.</span>' +
          '<span class="tag" style="color:var(--gold-deep)">Most complete · ₹149 + ₹79</span></span>' +
        '</button>' +
        '<p class="small muted">The Price Matrix is a ₹79 add-on with Book 1 — it is not sold separately yet. <a href="/product/price-matrix" style="font-weight:700;color:var(--gold-deep);text-decoration:underline">See its product page</a></p>' +
      '</div>' +
      '<aside class="shelf-summary rv" aria-live="polite">' +
        '<h3 style="color:#fff;font-size:22px;margin-bottom:10px">Your selection</h3>' +
        '<div id="shelfLines"></div>' +
        '<div class="ss-total"><span>Total</span><b id="shelfTotal">₹149</b></div>' +
        '<p class="small" id="shelfSave" style="color:var(--gold-light);font-weight:700;margin:8px 0 20px"></p>' +
        '<button class="btn btn-gold magnetic" id="shelfAddBtn" data-shelf-add="1" style="width:100%">Add Book 1 — ₹149</button>' +
        '<button class="btn btn-glass magnetic" data-shelf-buy="1" style="width:100%;margin-top:10px">Buy Now</button>' +
        '<p class="small" data-dyn-cart style="margin-top:18px;color:#CFC9B8">Your cart is empty — pick an option and add it.</p>' +
        '<p class="small" style="color:#A79F8A;margin-top:10px">Secure checkout via Razorpay · UPI &amp; cards · Instant PDF delivery</p>' +
      '</aside>' +
    '</div>' +
  '</div></section>';
}

function viewHome(){
  return '' +
  /* PLATFORM HERO (dark, cinematic) — the store, not one book */
  '<section class="phero"><div class="phero-glow" aria-hidden="true"></div><canvas id="chartCanvas" aria-hidden="true"></canvas><div class="wrap"><div class="phero-grid">' +
    '<div class="hero-copy">' +
      '<span class="kicker rv" style="color:var(--gold-light)">VINFAYZ · Digital Products Platform</span>' +
      '<h1 class="h-display rv" style="color:#fff">Digital products for a <span class="serif-i" style="color:var(--gold-light)">disciplined mind.</span></h1>' +
      '<p class="lede rv" style="color:#CFC9B8">VINFAYZ is a digital products store — eBooks on trading psychology and price action, and now <strong style="color:#fff">VINFAYZ LIFE OS</strong>, a premium Notion workspace for your tasks, habits, goals and money. Buy in a minute, get instant access, use it on any device.</p>' +
      '<p class="rv" style="font-family:var(--serif);font-style:italic;font-size:21px;color:#fff;margin-top:20px">“Discipline first. Profit is the by-product.”</p>' +
      '<div class="hero-actions rv"><button class="btn btn-gold magnetic" data-goto="catalog" type="button">Browse Products</button><a class="btn btn-glass magnetic" href="/shop">Open the Shop</a><a class="btn btn-glass magnetic" href="#showcase" data-scrollto="showcase">▶ Featured Trailer</a></div>' +
      '<form class="leadform hero-lead rv" data-source="hero" novalidate><label for="heroLeadEmail">Get a free sample — 3 real pages from the book</label><div class="lead-row"><input id="heroLeadEmail" name="email" type="email" required autocomplete="email" inputmode="email" placeholder="Your email address" aria-label="Your email address for the free sample"><button class="btn btn-gold" type="submit">Send me the sample</button></div><p class="lead-status" role="status" aria-live="polite"></p><p class="lead-note">Free sample: The Revenge Cycle (p. 36), The Mathematics of Damage (p. 58) and the Pre-Trade Checklist (p. 102) from the full 114-page book. No spam — just the sample.</p></form>' +
      '<div class="pstats rv">' +
        '<div class="pstat"><b data-count="3">3</b><span>Products</span></div>' +
        '<div class="pstat"><b data-count="212">212</b><span>Pages</span></div>' +
        '<div class="pstat"><b data-count="23">23</b><span>Notion Templates</span></div>' +
        '<div class="pstat"><b data-count="30">30</b><span>Formations</span></div>' +
      '</div>' +
    '</div>' +
    heroSpotHTML() +
  '</div></div></section>' +
  tickerHTML() +

  /* CATEGORIES — both shelves, equal weight */
  categoriesHTML() +

  /* CATALOG — the full store, live on the homepage */
  catalogSectionHTML('The VINFAYZ catalogue') +

  /* PLATFORM FEATURES */
  platformFeaturesHTML() +

  /* SHOWCASE — one featured product trailer, clearly labelled */
  '<span id="showcase-anchor"></span>' + showcaseHTML() +

  /* ORDER BUILDER — the two buying options */
  shelfHTML() +

  /* DISCLAIMER — visible on the homepage, not only in the footer */
  '<section><div class="wrap" style="padding-top:0;padding-bottom:0"><div class="disclaimer-strip rv">Educational content only. No profit or trading result is promised. Trading involves substantial risk of loss.</div></div></section>' +

  /* REVIEWS — for Book 1 specifically, labelled as such */
  '<section><div class="wrap pad">' +
    '<div style="text-align:center;max-width:680px;margin:0 auto 44px"><span class="kicker center rv">Reader reviews · Book 1</span>' +
    '<h2 class="h-xl rv" style="margin:16px 0 10px">What readers say about <span class="serif-i">The Cost of One More Trade</span></h2>' +
    '<p class="rv muted">These verified-buyer reviews are for Book 1 specifically — shown exactly as written. The Price Matrix is the store\u2019s second book, on price action.</p></div>' +
    '<div class="cards">' + reviewsHTML() + '</div>' +
    '<p class="rv" style="text-align:center;margin-top:30px"><a class="btn btn-ghost magnetic" href="/product/price-matrix">See the Other Book — The Price Matrix</a></p>' +
  '</div></section>' +

  /* FAQ PREVIEW */
  '<section style="background:var(--cream);border-top:1px solid var(--line-soft)"><div class="wrap pad-sm" style="max-width:900px">' +
    '<span class="kicker rv">Questions</span><h2 class="h-lg rv" style="margin:14px 0 26px">Before you buy</h2>' +
    FAQS.slice(0,3).map(function(f,i){ return faqItemHTML(f, i===0); }).join("") +
    '<p class="rv" style="margin-top:26px"><a class="btn btn-ghost magnetic" href="/faq">All Questions &amp; Answers</a></p>' +
  '</div></section>' +

  /* FINAL CTA — the platform, not a single book */
  '<section style="background:var(--ink2);color:#D8D2C2"><div class="wrap pad" style="text-align:center">' +
    '<p class="rv" style="font-family:var(--serif);font-style:italic;font-size:clamp(20px,2.6vw,28px);color:var(--gold-light)">One store. Three shelves. Your choice.</p>' +
    '<h2 class="rv" style="color:#fff;font-size:clamp(36px,5.4vw,64px);margin:18px auto 20px;max-width:860px">Pick your <span class="serif-i">starting point.</span></h2>' +
    '<p class="rv" style="max-width:580px;margin:0 auto 32px">Start with trading psychology, add price action, take both books together for ₹228 — or organise your whole life with VINFAYZ LIFE OS for ₹199. Every order is delivered instantly.</p>' +
    '<div class="rv" style="display:flex;gap:14px;justify-content:center;flex-wrap:wrap"><a class="btn btn-gold magnetic" href="/shop">Browse the Store</a><button class="btn btn-glass magnetic" data-bundle="1">Both Books — ₹228</button><a class="btn btn-glass magnetic" href="/product/vinfayz-life-os">VINFAYZ LIFE OS — ₹199</a></div>' +
  '</div></section>';
}

function viewShop(){
  return pageHead("VINFAYZ Store", "All Products", "The complete VINFAYZ catalogue — eBooks on trading psychology and price action, and Notion templates. Search the shelf and check out in under a minute.") +
  '<section><div class="wrap pad">' +
  '<div class="shopbar rv"><div class="searchbox"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg><input id="shopSearch" type="search" placeholder="Search products — try “notion”, “revenge”, “candlestick”…" aria-label="Search products"></div>' +
  '<div class="search-meta" data-search-meta style="display:none"><span data-search-count></span><button type="button" class="clear-search" data-clear-search>Clear search ×</button></div></div>' +
  '<div class="cards" data-catalog>' +
    LIFEOS_CAT_ITEM + cardLifeOS() + '</div>' +
    '<div data-cat="psychology" data-name="the cost of one more trade overtrading revenge trading fomo psychology workbook challenge discipline">' + cardBook1() + '</div>' +
    '<div data-cat="price" data-name="the price matrix candlestick price action formations bullish bearish chart test">' + cardBook2() + '</div>' +
    '<div data-cat="bundle" data-name="both books bundle complete shelf psychology price action">' + cardBundle() + '</div>' +
  '</div><p class="small muted" data-catalog-empty style="display:none;margin-top:10px">No product matches that search yet. Try “notion”, “psychology” or “price”.</p>' +
  '<div class="featgrid" style="margin-top:44px">' +
    '<div class="feat rv"><span class="feat-ic" aria-hidden="true">01</span><h3>Instant delivery</h3><p>Your download (or Notion template link) is on the thank-you page right after payment, plus a copy by email.</p></div>' +
    '<div class="feat rv"><span class="feat-ic" aria-hidden="true">02</span><h3>Razorpay secure checkout</h3><p>UPI, cards and net banking — pay on the site; your eBook appears instantly and is emailed to you.</p></div>' +
    '<div class="feat rv"><span class="feat-ic" aria-hidden="true">03</span><h3>Any device</h3><p>Standard PDFs for phone, tablet and computer, and Notion templates that work with free Notion. Yours to keep.</p></div>' +
    '<div class="feat rv"><span class="feat-ic" aria-hidden="true">04</span><h3>No hype</h3><p>Educational content only. No profit or trading result is promised.</p></div>' +
  '</div>' +
  '</div></section>';
}

function specRows(rows){
  return '<table class="spec">' + rows.map(function(r){ return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join("") + '</table>';
}
function qtyRow(){
  return '<div class="qtyrow"><span class="small" style="font-weight:800;color:var(--ink)">Quantity</span>' +
  '<span class="qtybox"><button disabled aria-label="Quantity fixed at 1">−</button><span class="qv">1</span><button disabled aria-label="Quantity fixed at 1">+</button></span>' +
  '<span class="small muted">Digital product — one copy per purchase</span></div>';
}

function viewProduct1(){
  return '<section><div class="wrap pad-sm"><div class="pd-grid">' +
    '<div class="pd-side rv"><div class="pd-cover pd-3d"><span class="pd-badge" aria-hidden="true">Bestseller</span><span class="bk-scene"><span class="bk-glow" aria-hidden="true"></span><span class="bk-float"><span class="book3d" data-ry="-18"><span class="bk-back" aria-hidden="true"></span><picture><source srcset="assets/book1-cover.webp" type="image/webp"><img src="assets/book1-cover.jpg" alt="The Cost of One More Trade — front cover" width="720" height="1080"></picture><span class="bk-page" aria-hidden="true"></span><span class="bk-shine" aria-hidden="true"></span></span></span><span class="bk-shadow" aria-hidden="true"></span></span></div>' +
    '<div class="buybox"><span class="tag" style="color:var(--gold-deep)">PDF eBook · Instant download</span>' +
      '<div style="margin:12px 0 2px">' + priceHTML(PRODUCTS.book1) + '</div>' +
      '<p class="small muted pd-save">You save ₹350 · Instant download · Yours forever</p>' +
      '<button class="btn btn-gold magnetic" data-add="book1" style="width:100%;margin-top:18px">Add to Cart — ₹149</button>' +
      '<button class="btn btn-ink magnetic" data-buynow="book1" style="width:100%;margin-top:10px">Buy Now</button>' +
      '<div class="pd-bundle rv"><div class="pd-bundle-top"><a href="/product/price-matrix" class="pd-bundle-cover" aria-label="View The Price Matrix"><picture><source srcset="assets/book2-cover.webp" type="image/webp"><img src="assets/book2-cover.jpg" alt="Cover of The Price Matrix" width="120" height="180" loading="lazy"></picture></a><div class="pd-bundle-head"><span class="tag" style="color:var(--gold-deep)">Complete the set</span><h3>Add The Price Matrix — just ₹79</h3></div></div><p class="small muted">98 pages on candlestick formations and price behaviour. Both books for ₹228 — best value.</p><button class="btn btn-gold magnetic" data-bundle="1">Add Both Books — ₹228</button></div>' +
      trustBadgesHTML() +
      '<p class="small muted" style="margin-top:14px">Secure checkout via Razorpay · UPI &amp; cards · PDF downloads instantly after payment and is emailed to you.</p></div></div>' +
    '<div>' +
      '<span class="kicker rv">Trading Psychology · VINFAYZ</span>' +
      '<h1 class="h-xl rv" style="margin:16px 0 8px">The Cost of One More Trade</h1>' +
      '<p class="rv" style="font-family:var(--serif);font-style:italic;font-size:20px;color:var(--muted)">The Hidden Psychology Behind Overtrading, Revenge Trading &amp; Financial Losses</p>' +
      '<p class="rv" style="margin-top:14px">' + starsHTML() + ' <span class="small muted">Rated by verified buyers — reviews below</span></p>' +
      '<p class="rv small muted" style="margin:14px 0 20px">114 pages · 15 chapters · Practical Workbook &amp; 30-Day Discipline Challenge included</p>' +
      '<p class="rv" style="margin-bottom:20px">You already know how to trade. This book is about the moment you stop following your own knowledge — the extra trade, the revenge trade, the trade taken only because the market moved without you. Across 15 chapters, a practical workbook and a 30-day challenge, it shows you the real cost of that one more trade — and how to stop paying it.</p>' +
      '<hr class="divider" style="margin:34px 0 26px">' +
      '<h3 class="rv" style="font-size:24px;margin-bottom:10px">What\u2019s inside — all 15 chapters</h3>' +
      '<p class="rv small muted" style="margin-bottom:8px">Five parts, fifteen chapters — then the 30-Day Discipline Challenge and the Practical Workbook.</p>' +
      '<ol class="chaplist rv">' +
        '<li><span class="ch-n">1</span><span><strong>The Knowing–Doing Gap</strong><em>Part I · The Trader\u2019s Mind</em></span></li>' +
        '<li><span class="ch-n">2</span><span><strong>The Brain Was Not Built for Markets</strong><em>Part I · The Trader\u2019s Mind</em></span></li>' +
        '<li><span class="ch-n">3</span><span><strong>Money Is Never Just Money</strong><em>Part I · The Trader\u2019s Mind</em></span></li>' +
        '<li><span class="ch-n">4</span><span><strong>Overtrading: The Addiction to Action</strong><em>Part II · The Destructive Cycle</em></span></li>' +
        '<li><span class="ch-n">5</span><span><strong>Revenge Trading: Fighting the Market</strong><em>Part II · The Destructive Cycle</em></span></li>' +
        '<li><span class="ch-n">6</span><span><strong>FOMO and Impulsive Entries</strong><em>Part II · The Destructive Cycle</em></span></li>' +
        '<li><span class="ch-n">7</span><span><strong>Fear and Greed: The Two Master Emotions</strong><em>Part II · The Destructive Cycle</em></span></li>' +
        '<li><span class="ch-n">8</span><span><strong>Overconfidence and the Danger of Winning</strong><em>Part II · The Destructive Cycle</em></span></li>' +
        '<li><span class="ch-n">9</span><span><strong>The Mathematics of Damage</strong><em>Part III · The Cost of One More Trade</em></span></li>' +
        '<li><span class="ch-n">10</span><span><strong>The Psychological Aftermath</strong><em>Part III · The Cost of One More Trade</em></span></li>' +
        '<li><span class="ch-n">11</span><span><strong>Risk Management as Emotional Protection</strong><em>Part IV · Building the Disciplined Trader</em></span></li>' +
        '<li><span class="ch-n">12</span><span><strong>Your Personal Trading Rules</strong><em>Part IV · Building the Disciplined Trader</em></span></li>' +
        '<li><span class="ch-n">13</span><span><strong>The Revenge Trading Prevention Framework</strong><em>Part IV · Building the Disciplined Trader</em></span></li>' +
        '<li><span class="ch-n">14</span><span><strong>Emotional Control and Process Focus</strong><em>Part IV · Building the Disciplined Trader</em></span></li>' +
        '<li><span class="ch-n">15</span><span><strong>Journaling and Review: Your Behavioural Mirror</strong><em>Part V · The Transformation</em></span></li>' +
      '</ol>' +
      '<ul class="inclist rv" style="margin-top:22px">' +
        '<li>' + CHECK_SVG + '<span><strong>30-Day Discipline Challenge:</strong> Awareness, Structure, Control, Consistency — one task a day.</span></li>' +
        '<li>' + CHECK_SVG + '<span><strong>Practical Workbook:</strong> Pre-Trade Checklist, Post-Trade Checklist, Personal Trading Rules.</span></li>' +
      '</ul>' +
      '<h3 class="rv" style="font-size:24px;margin:34px 0 8px">Who it is for</h3>' +
      '<p class="rv">Beginner, intraday, options, forex and crypto traders who struggle with overtrading, revenge trading, FOMO and emotional decisions.</p>' +
      '<h3 class="rv" style="font-size:24px;margin:34px 0 8px">Details</h3>' +
      '<div class="rv">' + specRows([["Author","Mohd Faij"],["Publisher","VINFAYZ · The Trader\u2019s Code"],["Format","Digital PDF eBook"],["Pages","114 pages · 6 × 9 in"],["Structure","15 chapters · 5 parts · Workbook · 30-Day Challenge"],["Language","English"],["Delivery","Instant download + copy by email after payment"]]) + '</div>' +
    '</div></div></div></section>' +
  '<section class="samples-sec"><div class="wrap pad">' +
    '<div class="samples-head"><span class="kicker center rv">Sample pages</span><h2 class="h-lg rv" style="margin-top:14px">Look inside the book</h2><p class="rv">Three real pages from the eBook, exactly as they appear in the PDF. Tap any page to read it full-screen — the viewer has + / − zoom controls for the small print.</p></div>' +
    '<div class="samples-grid">' +
      '<figure class="sample-fig rv"><button class="sample-page" type="button" data-sample="0" aria-label="Enlarge sample page: The Revenge Cycle, page 36"><picture><source srcset="assets/sample-revenge-cycle.webp" type="image/webp"><img src="assets/sample-revenge-cycle.jpg" alt="Sample page 36 of The Cost of One More Trade — The Revenge Cycle diagram from Chapter 5, Revenge Trading" width="1800" height="2700" loading="lazy"></picture></button><figcaption class="sample-cap"><span class="sc-title">The Revenge Cycle</span><span class="sc-meta">Page 36 · Chapter 5 — Revenge Trading</span><span class="sc-open">Tap to read →</span></figcaption></figure>' +
      '<figure class="sample-fig rv"><button class="sample-page" type="button" data-sample="1" aria-label="Enlarge sample page: The Mathematics of Damage, page 58"><picture><source srcset="assets/sample-mathematics-of-damage.webp" type="image/webp"><img src="assets/sample-mathematics-of-damage.jpg" alt="Sample page 58 of The Cost of One More Trade — The Mathematics of Damage from Chapter 9, with a chart comparing two traders on the same strategy" width="1800" height="2700" loading="lazy"></picture></button><figcaption class="sample-cap"><span class="sc-title">The Mathematics of Damage</span><span class="sc-meta">Page 58 · Chapter 9 — The Mathematics of Damage</span><span class="sc-open">Tap to read →</span></figcaption></figure>' +
      '<figure class="sample-fig rv"><button class="sample-page" type="button" data-sample="2" aria-label="Enlarge sample page: Pre-Trade Checklist, page 102"><picture><source srcset="assets/sample-pre-trade-checklist.webp" type="image/webp"><img src="assets/sample-pre-trade-checklist.jpg" alt="Sample page 102 of The Cost of One More Trade — the Pre-Trade and Post-Trade Checklists from the Practical Workbook" width="1800" height="2700" loading="lazy"></picture></button><figcaption class="sample-cap"><span class="sc-title">Pre-Trade Checklist</span><span class="sc-meta">Page 102 · The Practical Workbook</span><span class="sc-open">Tap to read →</span></figcaption></figure>' +
    '</div>' +
    '<p class="samples-note rv">Sample pages from the eBook. Charts use hypothetical data for illustration.</p>' +
  '</div></section>' +
  '<section style="background:var(--cream);border-top:1px solid var(--line-soft)"><div class="wrap pad">' +
    '<div style="text-align:center;max-width:600px;margin:0 auto 40px"><span class="kicker center rv">Reader reviews</span><h2 class="h-lg rv" style="margin:14px 0 8px">Verified buyers, in their words</h2>' +
    '<p class="rv small muted" style="margin-top:10px">[Reader counter — placeholder. A real, verified count of readers will appear here once it is verified. No number is shown yet.]</p></div>' +
    '<div class="cards">' + reviewsHTML() + '</div>' +
    '<div class="rv" style="margin-top:44px">' + '<div class="addon-note" style="max-width:820px;margin:0 auto"><strong>Complete the shelf:</strong> add <a href="/product/price-matrix" style="text-decoration:underline;font-weight:700">The Price Matrix</a> for just ₹79 at checkout (both books ₹228). <button class="btn btn-gold magnetic" data-add="book2" style="margin-left:10px;padding:10px 20px;min-height:44px">Add Both Books</button></div></div>' +
    '<div class="rv author-strip" style="max-width:820px;margin:44px auto 0"><div class="author-photo author-photo-sm" role="img" aria-label="VINFAYZ emblem"><picture><source srcset="assets/vinfayz-emblem-circle.webp?v=3" type="image/webp"><img src="assets/vinfayz-emblem-circle.png?v=3" alt="VINFAYZ emblem" width="84" height="84" loading="lazy"></picture></div><div><span class="kicker">About the author</span><h3 style="font-size:22px;margin:8px 0 6px">Mohd Faij</h3><p class="small muted">Data analyst, author of both VINFAYZ books and founder of VINFAYZ (The Trader\u2019s Code). He writes about trading psychology — overtrading, revenge trading, FOMO — and the discipline systems that help traders act on what they already know. <a href="/about" style="font-weight:700;color:var(--gold-deep);text-decoration:underline">Read more about VINFAYZ →</a></p></div></div>' +
  '</div></section>';
}

function viewProduct2(){
  return '<section><div class="wrap pad-sm"><div class="pd-grid">' +
    '<div class="pd-cover rv"><picture><source srcset="assets/book2-cover.webp" type="image/webp"><img src="assets/book2-cover.jpg" alt="The Price Matrix — front cover" width="720" height="1080"></picture></div>' +
    '<div>' +
      '<span class="kicker rv">Price Action · VINFAYZ</span>' +
      '<h1 class="h-xl rv" style="margin:16px 0 8px">The Price Matrix</h1>' +
      '<p class="rv" style="font-family:var(--serif);font-style:italic;font-size:20px;color:var(--muted)">Decode Market Behaviour. Master the Language of Price.</p>' +
      '<div class="rv price" style="margin:22px 0 4px"><span class="now">₹79</span><span class="small muted">as an add-on with The Cost of One More Trade · ₹228 combined</span></div>' +
      '<p class="rv small muted" style="margin-bottom:24px">Bundle-only for now — add with Book 1 · Prices in INR</p>' +
      '<p class="rv" style="margin-bottom:20px">A 98-page field guide to reading price itself: 30 candlestick formations, bullish and bearish patterns, and the market psychology behind them — with professional chart illustrations, hypothetical case studies, a mistake file and a self-test with an answer key.</p>' +
      '<div class="rv addon-note" style="margin-bottom:22px"><strong>Bundle-only for now — add with Book 1.</strong> The Price Matrix is not sold on its own yet — its standalone price is not set. Add it together with Book 1 and pay ₹228 total at the secure checkout.</div>' +
      '<p class="rv small muted" style="margin-bottom:6px">Digital product — one copy per purchase.</p>' +
      '<div class="rv" style="display:flex;gap:12px;flex-wrap:wrap;margin:26px 0 14px"><button class="btn btn-gold magnetic" data-add="book2">Add with Book 1 — ₹228 Total</button><a class="btn btn-ghost magnetic" href="/product/cost-of-one-more-trade">See Book 1 First</a></div>' +
      trustBadgesHTML() +
      '<p class="rv small muted">Secure checkout via Razorpay · UPI &amp; cards · Delivered as a PDF after payment.</p>' +
      '<hr class="divider" style="margin:34px 0 26px">' +
      '<h3 class="rv" style="font-size:24px;margin-bottom:16px">Inside the book</h3>' +
      '<ul class="inclist rv">' +
        '<li>' + CHECK_SVG + '<span><strong>30 candlestick formations</strong> — bullish and bearish patterns, explained with chart illustrations.</span></li>' +
        '<li>' + CHECK_SVG + '<span><strong>Market psychology &amp; price action</strong> — what the formations reveal about buyers and sellers.</span></li>' +
        '<li>' + CHECK_SVG + '<span><strong>6 hypothetical case studies</strong> to practise reading real chart situations.</span></li>' +
        '<li>' + CHECK_SVG + '<span><strong>The Mistake File &amp; Field Guide</strong> — common errors and quick-reference cheat sheets.</span></li>' +
        '<li>' + CHECK_SVG + '<span><strong>25-question test with answer key</strong> — check what you have actually learned.</span></li>' +
        '<li>' + CHECK_SVG + '<span><strong>23 figures at true 300 dpi</strong> — crisp, professional chart illustrations throughout.</span></li>' +
      '</ul>' +
      '<h3 class="rv" style="font-size:24px;margin:34px 0 8px">Details</h3>' +
      '<div class="rv">' + specRows([["Publisher","VINFAYZ"],["Format","Digital PDF eBook"],["Pages","98 pages"],["Language","English"],["Price","₹79 as an add-on with Book 1 (₹228 combined)"],["Delivery","PDF delivered after payment, with your order"]]) + '</div>' +
    '</div></div></div></section>' +
  '<section style="background:var(--cream);border-top:1px solid var(--line-soft)"><div class="wrap pad">' +
    '<div style="max-width:900px;margin:0 auto">' +
    '<span class="kicker rv">Before you add it</span><h2 class="h-lg rv" style="margin:14px 0 12px">Guarantee &amp; questions</h2>' +
    '<p class="rv"><strong style="color:var(--ink)">Our delivery guarantee:</strong> pay securely and both PDFs are delivered instantly — a download on the thank-you page plus a copy by email. If a file is not delivered and we cannot deliver it after you contact us, we will refund that payment. See the <a href="/refund" style="font-weight:700;color:var(--gold-deep);text-decoration:underline">Refund Policy</a>.</p>' +
    '<div style="margin-top:22px">' + PM_FAQS.map(function(f,i){ return faqItemHTML(f, i===0); }).join("") + '</div>' +
    '<div class="rv" style="margin-top:38px;background:#fff;border:1px solid var(--line);border-radius:16px;padding:26px">' +
      '<span class="tag" style="color:var(--gold-deep)">Verified-buyer reviews · Book 1</span>' +
      '<h3 style="font-size:22px;margin:8px 0 8px">What readers say about the book it comes with</h3>' +
      '<p class="small muted" style="margin-bottom:20px">These three verified-buyer reviews are for The Cost of One More Trade — the book The Price Matrix is added with. The Price Matrix has no reviews of its own yet.</p>' +
      '<div class="cards" style="grid-template-columns:repeat(auto-fit,minmax(230px,1fr))">' + reviewsHTML() + '</div>' +
      '<p style="margin-top:22px"><a class="btn btn-ghost magnetic" href="/product/cost-of-one-more-trade">Read Book 1\u2019s verified-buyer reviews</a></p>' +
    '</div></div>' +
  '</div></section>';
}

/* ================= v11 — VINFAYZ LIFE OS product page =================
   Facts only (from the finished template): 18 connected databases,
   23 ready templates, 16 charts, Command Center buttons, Priority Matrix,
   Build vs Quit habits, Finance Hub, daily score ring, sample data, manual
   + FAQ, free Notion. No reviews (it has none), no user counts, no income
   or savings promises, no countdowns. The Notion buyer link is NOT here —
   it is served by the backend only after a verified payment. */
var OS_FAQS = [
  { q:"Do I need a paid Notion plan?", a:"No. VINFAYZ LIFE OS works with a free Notion account — on desktop, on the web and in the Notion mobile app." },
  { q:"How do I receive it?", a:"Instantly after payment. The thank-you page shows a “Get your template” button, and the same button is in your confirmation email. Open it, click Duplicate at the top right, and choose your Notion workspace." },
  { q:"Can I remove the sample data?", a:"Yes. The template comes with example entries so you can see every chart and view working. Clear them whenever you are ready and start with your own data." },
  { q:"Is the currency in rupees?", a:"Yes. Budgets, expenses and account balances are set up in Indian rupees (₹), with a status pill for every budget category." },
  { q:"Is there a guide?", a:"Yes. A manual and an FAQ are included inside the template, so you can find your way around every page." },
  { q:"Does it promise savings or income?", a:"No. LIFE OS is an organisation tool — it helps you track tasks, habits, goals and money in one place. What you do with it is up to you; no financial result is promised." },
  { q:"Can I buy it with the books?", a:"Yes. LIFE OS can be bought on its own or in the same order as The Cost of One More Trade and The Price Matrix — every product is delivered on the same thank-you page and in the same email." }
];
function viewProductLifeOS(){
  var feats = [
    ["01","Command Center","One home page with one-click buttons — <strong>+ Task</strong>, <strong>+ Expense</strong>, <strong>+ Note</strong> and <strong>Start my day</strong> — plus your daily score ring."],
    ["02","Productivity Hub","Tasks and projects with an Eisenhower <strong>Priority Matrix</strong>, so urgent and important work is separated at a glance."],
    ["03","Build vs Quit habits","Track habits you want to build and habits you want to quit, with <strong>day streaks</strong> and <strong>best streaks</strong>."],
    ["04","Finance Hub","Budgets in ₹ with <strong>status pills</strong>, savings goals with <strong>% rings</strong>, expenses and account balances in one place."],
    ["05","Goals &amp; growth","Goals and projects, learning, journal, job applications, network and achievements — connected, not scattered."],
    ["06","Analytics","<strong>16 charts</strong> across the workspace, so your week, your habits and your spending are visible, not guessed."]
  ];
  return '<section class="os-hero"><div class="wrap pad-sm"><div class="pd-grid os-grid">' +
    '<div class="pd-side rv"><div class="pd-cover pd-os"><span class="pd-badge" aria-hidden="true">New launch</span><picture><source srcset="assets/lifeos/lifeos-hero.webp" type="image/webp"><img src="assets/lifeos/lifeos-hero.jpg" alt="VINFAYZ LIFE OS — One Workspace. Complete Control. Premium Notion template by VINFAYZ" width="720" height="900" fetchpriority="high"></picture></div>' +
    '<div class="buybox"><span class="tag" style="color:var(--gold-deep)">Notion template · Instant access</span>' +
      '<div style="margin:12px 0 2px">' + priceHTML(PRODUCTS.lifeos) + '</div>' +
      '<p class="small muted pd-save">Launch price · You save ₹600 · Yours to keep</p>' +
      '<button class="btn btn-gold magnetic" data-add="lifeos" style="width:100%;margin-top:18px">Add to Cart — ₹199</button>' +
      '<button class="btn btn-ink magnetic" data-buynow="lifeos" style="width:100%;margin-top:10px">Buy Now</button>' +
      '<ul class="trustbadges" aria-label="Why buy from VINFAYZ"><li>✓ Instant template link</li><li>✓ Secure Razorpay checkout</li><li><a href="/refund">Refund policy</a></li></ul>' +
      '<p class="small muted" style="margin-top:14px">Secure checkout via Razorpay (India) or PayPal (international) · Your “Get your template” button appears right after payment and is emailed to you.</p></div></div>' +
    '<div>' +
      '<span class="kicker rv">Notion Template · VINFAYZ</span>' +
      '<h1 class="h-xl rv" style="margin:16px 0 8px">VINFAYZ LIFE OS</h1>' +
      '<p class="rv os-subtitle" style="font-size:clamp(18px,1.7vw,22px);font-weight:700;color:var(--ink);margin:0 0 8px;letter-spacing:-.01em">The Ultimate Personal Productivity System</p>' +
      '<p class="rv" style="font-family:var(--serif);font-style:italic;font-size:20px;color:var(--muted)">One Workspace. Complete Control.</p>' +
      '<p class="rv small muted" style="margin:14px 0 20px">Premium all-in-one Notion workspace · Works with free Notion — desktop, web &amp; mobile app</p>' +
      '<p class="rv" style="margin-bottom:22px">A to-do app, a habit tracker, a budget sheet, a notes app, a journal — most people juggle five tools and keep none of them. VINFAYZ LIFE OS puts your tasks, habits, goals, money, learning and journal into one connected Notion system, with one-click buttons to add things fast and charts that show how your week is really going.</p>' +
      '<div class="os-stats rv"><div><b>18</b><span>Connected databases</span></div><div><b>23</b><span>Ready templates</span></div><div><b>16</b><span>Charts</span></div><div><b>₹0</b><span>Notion plan needed</span></div></div>' +
      '<hr class="divider" style="margin:34px 0 26px">' +
      '<h3 class="rv" style="font-size:24px;margin-bottom:10px">What\u2019s inside</h3>' +
      '<ul class="inclist rv">' +
        '<li>' + CHECK_SVG + '<span><strong>Command Center:</strong> one-click buttons — + Task, + Expense, + Note, Start my day — and a daily score ring.</span></li>' +
        '<li>' + CHECK_SVG + '<span><strong>Productivity Hub:</strong> tasks and projects with an Eisenhower Priority Matrix.</span></li>' +
        '<li>' + CHECK_SVG + '<span><strong>Habits:</strong> Build vs Quit habits with day streaks and best streaks.</span></li>' +
        '<li>' + CHECK_SVG + '<span><strong>Finance Hub:</strong> budgets in ₹ with status pills, savings goals with % rings, account balances and expenses.</span></li>' +
        '<li>' + CHECK_SVG + '<span><strong>Life areas:</strong> goals &amp; projects, learning, journal, job applications, network, achievements and analytics.</span></li>' +
        '<li>' + CHECK_SVG + '<span><strong>Ready to use:</strong> 23 templates, 16 charts, sample data you can clear, and a built-in manual + FAQ.</span></li>' +
      '</ul>' +
      '<h3 class="rv" style="font-size:24px;margin:34px 0 8px">Who it is for</h3>' +
      '<p class="rv">Students, professionals, creators, traders — anyone who wants their tasks, habits, goals and money in one calm, organised place instead of five different apps.</p>' +
      '<h3 class="rv" style="font-size:24px;margin:34px 0 8px">Details</h3>' +
      '<div class="rv">' + specRows([["Product","VINFAYZ LIFE OS — The Ultimate Personal Productivity System · Notion template"],["Includes","18 connected databases · 23 templates · 16 charts · Manual + FAQ"],["Works with","Free Notion — desktop, web and mobile app"],["Currency","Indian rupees (₹) for budgets and balances"],["Language","English"],["Delivery","Instant “Get your template” link after payment + copy by email — duplicate it into your own Notion"]]) + '</div>' +
    '</div></div></div></section>' +
  '<section class="os-gallery-sec"><div class="wrap pad">' +
    '<div class="samples-head"><span class="kicker center rv">A closer look</span><h2 class="h-lg rv" style="margin-top:14px">One system for your <span class="serif-i">whole life</span></h2><p class="rv">Tasks, habits, goals and budget on one Notion page — built to be used every day, on any device.</p></div>' +
    '<div class="os-video rv"><video autoplay muted loop playsinline preload="metadata" poster="assets/lifeos/lifeos-promo-poster.jpg" width="1080" height="1350" aria-label="VINFAYZ LIFE OS in action: tasks, habit streaks, budgets, priority matrix and charts"><source src="assets/lifeos/lifeos-promo.mp4" type="video/mp4"></video>' +
      '<div class="os-video-copy"><span class="kicker">See it in action</span><h3>Add a task. Tick a habit. Watch it all connect.</h3><ul><li>Top 3 tasks and a daily score for every day</li><li>Habit streaks that count up on their own</li><li>Budgets that turn green or red automatically</li><li>A priority matrix that sorts what matters first</li><li>Charts that fill up as you use it</li></ul></div></div>' +
    '<div class="os-gallery os-gallery-4">' +
      '<figure class="rv"><picture><source srcset="assets/lifeos/lifeos-feature-matrix.webp" type="image/webp"><img src="assets/lifeos/lifeos-feature-matrix.jpg" alt="VINFAYZ LIFE OS — Eisenhower priority matrix: Do First, Schedule, Delegate, Reconsider" width="800" height="600" loading="lazy"></picture><figcaption>Priority Matrix</figcaption></figure>' +
      '<figure class="rv"><picture><source srcset="assets/lifeos/lifeos-feature-habits.webp" type="image/webp"><img src="assets/lifeos/lifeos-feature-habits.jpg" alt="VINFAYZ LIFE OS — Build and Quit habits with day streaks and best streaks" width="800" height="600" loading="lazy"></picture><figcaption>Habit streaks</figcaption></figure>' +
      '<figure class="rv"><picture><source srcset="assets/lifeos/lifeos-feature-finance.webp" type="image/webp"><img src="assets/lifeos/lifeos-feature-finance.jpg" alt="VINFAYZ LIFE OS — Budgets with status pills and savings goals with % rings" width="800" height="600" loading="lazy"></picture><figcaption>Budgets &amp; savings</figcaption></figure>' +
      '<figure class="rv"><picture><source srcset="assets/lifeos/lifeos-feature-analytics.webp" type="image/webp"><img src="assets/lifeos/lifeos-feature-analytics.jpg" alt="VINFAYZ LIFE OS — Spending and focus charts" width="800" height="600" loading="lazy"></picture><figcaption>Analytics</figcaption></figure>' +
    '</div>' +
    '<p class="samples-note rv">Designed previews of the template with example values — the screens are illustrations, not screenshots.</p>' +
  '</div></section>' +
  '<section><div class="wrap pad">' +
    '<span class="kicker rv">Inside the workspace</span><h2 class="h-xl rv" style="margin:16px 0 12px">Everything connected, <span class="serif-i">nothing scattered.</span></h2>' +
    '<p class="lede rv" style="margin-bottom:40px">18 databases talk to each other, so a task, a habit check-in or an expense you add in one place shows up in the right chart everywhere else.</p>' +
    '<div class="featgrid os-featgrid">' + feats.map(function(f){ return '<div class="feat rv"><span class="feat-ic" aria-hidden="true">' + f[0] + '</span><h3>' + f[1] + '</h3><p>' + f[2] + '</p></div>'; }).join("") + '</div>' +
  '</div></section>' +
  '<section class="os-banner-sec"><div class="wrap pad-sm"><figure class="os-banner rv"><picture><source srcset="assets/lifeos/lifeos-cover.webp" type="image/webp"><img src="assets/lifeos/lifeos-cover.jpg" alt="VINFAYZ LIFE OS — One Workspace. Complete Control. Cover with a chess king" width="1600" height="640" loading="lazy"></picture></figure></div></section>' +
  '<section style="background:var(--cream);border-top:1px solid var(--line-soft);border-bottom:1px solid var(--line-soft)"><div class="wrap pad">' +
    '<div style="text-align:center;max-width:680px;margin:0 auto 40px"><span class="kicker center rv">How delivery works</span><h2 class="h-lg rv" style="margin:14px 0 10px">In your Notion in about a minute</h2><p class="rv muted">No file to download for this one — LIFE OS is copied straight into your own Notion account.</p></div>' +
    '<div class="steps os-steps">' +
      '<div class="step rv"><div class="n">1</div><h3 style="font-size:21px;margin-bottom:8px">Open the link</h3><p class="muted">After payment, tap <strong>Get your template</strong> on the thank-you page — or in your confirmation email.</p></div>' +
      '<div class="step rv"><div class="n">2</div><h3 style="font-size:21px;margin-bottom:8px">Click Duplicate</h3><p class="muted">On the template page, click <strong>Duplicate</strong> at the top right.</p></div>' +
      '<div class="step rv"><div class="n">3</div><h3 style="font-size:21px;margin-bottom:8px">Choose your workspace</h3><p class="muted">Pick your Notion workspace — the full LIFE OS is copied in, ready to use and yours to keep.</p></div>' +
    '</div>' +
    '<p class="rv os-tip"><strong>Tip:</strong> log in to Notion first (a free account is fine) — in your browser or the Notion app — then open the link.</p>' +
  '</div></section>' +
  '<section><div class="wrap pad" style="max-width:900px">' +
    '<span class="kicker rv">Questions</span><h2 class="h-lg rv" style="margin:14px 0 22px">LIFE OS — questions &amp; answers</h2>' +
    OS_FAQS.map(function(f,i){ return faqItemHTML(f, i===0); }).join("") +
  '</div></section>' +
  '<section style="background:var(--ink2);color:#D8D2C2"><div class="wrap pad" style="text-align:center">' +
    '<p class="rv" style="font-family:var(--serif);font-style:italic;font-size:clamp(20px,2.6vw,28px);color:var(--gold-light)">One Workspace. Complete Control.</p>' +
    '<h2 class="rv" style="color:#fff;font-size:clamp(34px,5vw,60px);margin:18px auto 14px;max-width:860px">Get VINFAYZ LIFE OS</h2>' +
    '<p class="rv os-cta-price"><b>₹199</b><s>₹799</s><span class="offbadge">75% OFF</span></p>' +
    '<p class="rv" style="max-width:560px;margin:10px auto 28px">Launch price · Instant template link · Works with free Notion</p>' +
    '<div class="rv" style="display:flex;gap:14px;justify-content:center;flex-wrap:wrap"><button class="btn btn-gold magnetic" data-buynow="lifeos">Buy Now — ₹199</button><button class="btn btn-glass magnetic" data-add="lifeos">Add to Cart</button></div>' +
  '</div></section>';
}

function collectionBlock(tag, title, desc, cards){
  return '<div style="margin-bottom:64px"><span class="tag rv" style="color:var(--gold-deep)">' + tag + '</span>' +
  '<h2 class="h-lg rv" style="margin:10px 0 8px">' + title + '</h2><p class="rv muted" style="max-width:640px;margin-bottom:30px">' + desc + '</p>' +
  '<div class="cards">' + cards + '</div></div>';
}
function viewBundle(){
  return '<section><div class="wrap pad-sm">' +
    '<span class="kicker rv">The Complete Shelf · Bundle</span>' +
    '<h1 class="h-xl rv" style="margin:16px 0 8px">Both Books Together</h1>' +
    '<p class="rv lede" style="margin-bottom:32px">Mind first, then method — The Cost of One More Trade on trading psychology, and The Price Matrix on price action, in one order. Two PDF eBooks, delivered instantly.</p>' +
    '<div class="bundle-covers rv">' +
      '<figure><picture><source srcset="assets/book1-cover.webp" type="image/webp"><img src="assets/book1-cover.jpg" alt="The Cost of One More Trade — front cover" width="720" height="1080"></picture><figcaption>The Cost of One More Trade<span>114 pages · Trading psychology · ₹149</span></figcaption></figure>' +
      '<figure><picture><source srcset="assets/book2-cover.webp" type="image/webp"><img src="assets/book2-cover.jpg" alt="The Price Matrix — front cover" width="720" height="1080"></picture><figcaption>The Price Matrix<span>98 pages · Price action · ₹79 add-on</span></figcaption></figure>' +
    '</div>' +
    '<div class="rv" style="max-width:760px;margin-top:38px">' +
      '<h3 style="font-size:24px;margin-bottom:16px">What is in the bundle</h3>' +
      '<ul class="inclist">' +
        '<li>' + CHECK_SVG + '<span><strong>Book 1 — The Cost of One More Trade:</strong> 114 pages, 15 chapters on overtrading, revenge trading and FOMO, with the Practical Workbook and the 30-Day Discipline Challenge.</span></li>' +
        '<li>' + CHECK_SVG + '<span><strong>Book 2 — The Price Matrix:</strong> 98 pages, 30 candlestick formations, 6 hypothetical case studies, the Mistake File, Field Guide and a 25-question test with answer key.</span></li>' +
        '<li>' + CHECK_SVG + '<span><strong>212 pages total</strong> · 2 PDF eBooks · English · Read on phone, tablet and computer.</span></li>' +
        '<li>' + CHECK_SVG + '<span><strong>Instant delivery:</strong> download on the thank-you page after payment, plus a copy of each PDF by email.</span></li>' +
      '</ul>' +
      '<div style="margin:28px 0 4px"><div class="price"><span class="now">₹228</span><span class="offbadge">BUNDLE</span></div></div>' +
      '<p class="small muted">₹149 + ₹79 add-on · Exactly what the secure checkout charges</p>' +
      '<div style="display:flex;gap:12px;flex-wrap:wrap;margin:24px 0 12px"><button class="btn btn-gold magnetic" data-bundle="1">Add Bundle to Cart — ₹228</button><a class="btn btn-ghost magnetic" href="/shop">Back to the Store</a></div>' +
      trustBadgesHTML() +
      '<p class="small muted">Secure checkout via Razorpay · UPI &amp; cards · Instant PDF delivery</p>' +
      '<p style="margin-top:18px">Prefer one book first? <a href="/product/cost-of-one-more-trade" style="font-weight:700;color:var(--gold-deep);text-decoration:underline">The Cost of One More Trade</a> · <a href="/product/price-matrix" style="font-weight:700;color:var(--gold-deep);text-decoration:underline">The Price Matrix</a></p>' +
    '</div>' +
  '</div></section>';
}

function viewCollections(){
  return pageHead("Collections", "Browse by intent", "Start with the mind, start with the chart, or organise your life — three collections, one store.") +
  '<section><div class="wrap pad">' +
    collectionBlock("Collection", "Trading Psychology", "For the trades you take after the plan ends. The Cost of One More Trade — overtrading, revenge trading, FOMO and the discipline system that answers them.", cardBook1()) +
    collectionBlock("Collection", "Price Action", "For reading the chart itself. The Price Matrix — 30 formations, market psychology and a field guide. Available as a ₹79 add-on with Book 1.", cardBook2()) +
    collectionBlock("Collection", "Notion Templates", "Premium Notion workspaces you duplicate into your own account. VINFAYZ LIFE OS — tasks, habits, goals, finance, learning and journal in one system. Works with free Notion.", cardLifeOS()) +
    collectionBlock("Collection", "All Books — The Complete Shelf", "Both VINFAYZ eBooks in one order: psychology first, price action second. ₹228 combined, exactly as charged at checkout.", cardBundle()) +
  '</div></section>';
}

function viewAbout(){
  return pageHead("About", "About VINFAYZ", "VINFAYZ is a digital products platform by Mohd Faij — a data analyst building practical tools for traders. It started with honest, practical eBooks on trading psychology and price action, and now includes Notion templates, beginning with VINFAYZ LIFE OS. More products are on the way.").replace('class="pagehead"','class="pagehead pagehead-tight"') +
  '<section><div class="wrap pad"><div class="grid2">' +
    '<div><span class="kicker rv">The idea</span><h2 class="h-lg rv" style="margin:14px 0 16px">Discipline first.<br><span class="serif-i">Profit is the by-product.</span></h2>' +
    '<p class="rv" style="margin-bottom:16px">Most trading losses don\u2019t come from a lack of knowledge. They come from one more trade — the trade taken after the plan said stop. VINFAYZ exists to write honestly about that moment, and to give traders simple structures — checklists, rules, challenges — that hold up when emotion doesn\u2019t.</p>' +
    '<p class="rv" style="margin-bottom:16px">VINFAYZ started with books — and it has not stopped there. The platform now brings practical digital products beyond trading too, starting with VINFAYZ LIFE OS, a Notion workspace for everyday life — all with the same honesty. No signals. No shortcuts. No promise of profit.</p>' +
    '<p class="rv" style="font-family:var(--serif);font-style:italic;font-size:20px;color:var(--ink)">“Control your mind before the market controls you.”</p></div>' +
    '<div class="rv" style="text-align:center"><div class="about-mark" role="img" aria-label="VINFAYZ emblem"><picture><source srcset="assets/vinfayz-emblem-circle.webp?v=3" type="image/webp"><img src="assets/vinfayz-emblem-circle.png?v=3" alt="VINFAYZ emblem" width="168" height="168" loading="lazy"></picture></div>' +
    '<p class="small muted" style="margin-top:18px">VINFAYZ · The Trader\u2019s Code · <a href="https://vinfayz.xyz" target="_blank" rel="noopener" style="text-decoration:underline">vinfayz.xyz</a></p><div class="social-links social-links-light" aria-label="VINFAYZ on social media" style="justify-content:center"><a href="https://www.instagram.com/vinfayz.co/" target="_blank" rel="noopener" aria-label="VINFAYZ on Instagram"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg></a><a href="https://www.facebook.com/vinfayz/" target="_blank" rel="noopener" aria-label="VINFAYZ on Facebook"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg></a><a href="https://x.com/vinfayz" target="_blank" rel="noopener" aria-label="VINFAYZ on X"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"/></svg></a></div></div>' +
  '</div>' +
  '<hr class="divider" style="margin:56px 0">' +
  '<div style="margin-bottom:56px"><span class="kicker rv">The founder</span><h2 class="h-lg rv" style="margin:14px 0 22px">Mohd Faij</h2>' +
    '<div class="author-grid rv"><div class="author-photo" role="img" aria-label="VINFAYZ emblem"><picture><source srcset="assets/vinfayz-emblem-circle.webp?v=3" type="image/webp"><img src="assets/vinfayz-emblem-circle.png?v=3" alt="VINFAYZ emblem" width="200" height="200" loading="lazy"></picture></div>' +
    '<div><p class="rv" style="margin-bottom:16px">Mohd Faij is a data analyst and the founder of VINFAYZ — a digital products platform he is building for traders. Working with data every day taught him what most trading courses miss: the market is not the hardest part to read — the trader is. That is why his work focuses on trading psychology: overtrading, revenge trading, FOMO and emotional decision-making, and the discipline systems that help traders act on what they already know.</p>' +
    '<p class="rv" style="margin-bottom:16px">He is also the author of VINFAYZ\u2019s first two books — <em>The Cost of One More Trade</em> and <em>The Price Matrix</em> — where the analyst\u2019s eye meets the trader\u2019s mind: patterns, probabilities and price behaviour on one side, patience and discipline on the other. VINFAYZ is the platform he is building under the label The Trader\u2019s Code. It started with books, added Notion templates with VINFAYZ LIFE OS, and more products are coming — all made for traders who already know the basics and keep losing to their own decisions, not to promise profits, but to give them structures (checklists, rules, challenges) that hold up when emotion doesn\u2019t.</p>' +
    '<p class="rv" style="font-family:var(--serif);font-style:italic;font-size:19px;color:var(--ink)">“Discipline first. Profit is the by-product.”</p></div></div></div>' +
  '<div><span class="kicker rv">The first products</span><h2 class="h-lg rv" style="margin:14px 0 22px">Two books and a Notion workspace</h2>' +
    '<div class="about-books">' +
      '<article class="about-book rv"><a href="/product/cost-of-one-more-trade"><picture><source srcset="assets/book1-cover.webp" type="image/webp"><img src="assets/book1-cover.jpg" alt="Cover of The Cost of One More Trade" width="400" height="600" loading="lazy"></picture></a><div><h3><a href="/product/cost-of-one-more-trade">The Cost of One More Trade</a></h3><p>114 pages on the psychology behind overtrading, revenge trading and financial losses, with a practical workbook and a 30-day discipline challenge.</p><p class="about-book-price">₹149 <s>₹499</s></p></div></article>' +
      '<article class="about-book rv"><a href="/product/price-matrix"><picture><source srcset="assets/book2-cover.webp" type="image/webp"><img src="assets/book2-cover.jpg" alt="Cover of The Price Matrix" width="400" height="600" loading="lazy"></picture></a><div><h3><a href="/product/price-matrix">The Price Matrix</a></h3><p>98 pages on candlestick formations and price behaviour — 30 formations, case studies, a mistake file and a self-test.</p><p class="about-book-price">₹79 add-on with Book 1</p></div></article>' +
      '<article class="about-book about-book-os rv"><a href="/product/vinfayz-life-os"><picture><source srcset="assets/lifeos/lifeos-thumb.webp" type="image/webp"><img src="assets/lifeos/lifeos-thumb.jpg" alt="VINFAYZ LIFE OS — Notion template" width="360" height="450" loading="lazy"></picture></a><div><h3><a href="/product/vinfayz-life-os">VINFAYZ LIFE OS</a></h3><p>A premium all-in-one Notion workspace — 18 connected databases, 23 ready templates and 16 charts for tasks, habits, goals, finance and journaling. Works with free Notion.</p><p class="about-book-price">₹199 <s>₹799</s> · Launch price</p></div></article>' +
    '</div>' +
    '<p class="rv" style="margin-top:26px"><a class="btn btn-gold magnetic" href="/shop">Browse the Shop</a></p></div>' +
  '</div></section>';
}

function viewContact(){
  return pageHead("Contact", "Talk to VINFAYZ", "Questions about an order, a missing PDF, or the books themselves — email is the fastest way to reach us.") +
  '<section><div class="wrap pad"><div class="grid2" style="align-items:start">' +
    '<div><h2 class="h-lg rv" style="margin-bottom:14px">Email us</h2>' +
    '<p class="rv" style="margin-bottom:10px">Write to <a href="mailto:hi@vinfayz.xyz" style="font-weight:800;color:var(--ink);text-decoration:underline">hi@vinfayz.xyz</a> and we will reply as soon as we can.</p>' +
    '<p class="rv muted" style="margin-bottom:26px">For delivery issues, include the email address you used at checkout so we can find your order quickly. And check your spam folder first — the delivery email sometimes lands there.</p>' +
    '<div class="rv" style="display:flex;flex-direction:column;gap:14px">' +
      '<a class="btn btn-ghost magnetic" href="https://vinfayz.xyz" target="_blank" rel="noopener" style="justify-content:flex-start">vinfayz.xyz</a>' +
      '<a class="btn btn-ghost magnetic" href="/faq" style="justify-content:flex-start">Read the FAQ first — most answers are there</a>' +
    '</div></div>' +
    '<div class="rv"><div class="summary" style="background:#fff"><h3 style="font-size:23px;margin-bottom:8px">Send a message</h3>' +
    '<p class="small muted" style="margin-bottom:20px">This form opens your own email app with your message ready to send — nothing is submitted to a server here.</p>' +
    '<form id="contactForm"><div class="field"><label for="cfName">Your name</label><input id="cfName" required autocomplete="name" placeholder="Your name"></div>' +
    '<div class="field"><label for="cfEmail">Your email</label><input id="cfEmail" type="email" required autocomplete="email" inputmode="email" placeholder="you@example.com"></div>' +
    '<div class="field"><label for="cfMsg">Message</label><textarea id="cfMsg" required placeholder="Write your message…"></textarea></div>' +
    '<button class="btn btn-gold magnetic" type="submit" style="width:100%">Open in Email App</button></form></div></div>' +
  '</div></div></section>';
}

function viewFaq(){
  return pageHead("FAQ", "Questions &amp; Answers", "Delivery, payment, formats, the LIFE OS Notion template, and honest answers about what these products can — and cannot — do.").replace('class="pagehead"','class="pagehead pagehead-tight"') +
  '<section><div class="wrap pad" style="max-width:900px">' +
    '<div class="searchbox rv" style="margin-bottom:8px;max-width:100%"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg><input id="faqSearch" type="search" placeholder="Search questions — try “Notion”, “refund”, “delivery”…" aria-label="Search frequently asked questions"></div>' +
    '<p class="small muted" id="faqCount" style="margin-bottom:14px" aria-live="polite"></p>' +
    '<div id="faqList">' + FAQS.map(function(f,i){ return faqItemHTML(f, i===0); }).join("") + '</div>' +
    '<p class="small muted" id="faqEmpty" style="display:none">No question matches that search. Try “refund”, “delivery” or “payment”.</p>' +
    '<p class="rv" style="margin-top:34px">Still stuck? Email <a href="mailto:hi@vinfayz.xyz" style="font-weight:800;color:var(--ink);text-decoration:underline">hi@vinfayz.xyz</a>.</p>' +
  '</div></section>';
}

function viewBlog(){
  var cards = Object.keys(POSTS).map(function(slug){
    var p = POSTS[slug];
    return '<article class="blogcard rv"><a class="blogthumb" href="/blog/' + slug + '" aria-label="Read: ' + p.title + '"><picture><source srcset="assets/book1-cover.webp" type="image/webp"><img src="assets/book1-cover.jpg" alt="Cover of The Cost of One More Trade — the book this article comes from" width="400" height="600" loading="lazy"></picture></a><span class="tag" style="color:var(--gold-deep)">' + p.ch + '</span>' +
    '<h3><a href="/blog/' + slug + '">' + p.title + '</a></h3>' +
    '<p class="muted small">By Mohd Faij · ' + p.mins + '</p>' +
    '<p>' + p.body.replace(/<[^>]+>/g,"").slice(0,170) + '…</p>' +
    '<p style="margin-top:auto"><a class="btn btn-ghost magnetic" href="/blog/' + slug + '">Read the Article</a></p></article>';
  }).join("");
  return pageHead("Blog / Insights", "Insights from the books", "Short essays drawn directly from the chapters of The Cost of One More Trade — no tips, no signals, just the psychology.") +
  '<section><div class="wrap pad"><div class="bloggrid">' + cards + '</div></div></section>';
}

function viewArticle(slug){
  var p = POSTS[slug];
  if(!p) return view404();
  var related = Object.keys(POSTS).filter(function(s){ return s !== slug; }).map(function(s){
    var r = POSTS[s];
    return '<a class="related-card" href="/blog/' + s + '"><picture><source srcset="assets/book1-cover.webp" type="image/webp"><img src="assets/book1-cover.jpg" alt="" width="120" height="180" loading="lazy"></picture><span><span class="tag" style="color:var(--gold-deep)">' + r.ch + '</span><strong>' + r.title + '</strong><span class="small muted">By Mohd Faij · ' + r.mins + '</span></span></a>';
  }).join("");
  return '<section><div class="wrap pad"><article class="article">' +
    '<p class="rv"><a href="/blog" style="font-weight:700;color:var(--gold-deep)">← All Insights</a></p>' +
    '<span class="tag rv" style="color:var(--gold-deep);display:block;margin:26px 0 12px">' + p.ch + '</span>' +
    '<h1 class="h-xl rv" style="margin-bottom:12px">' + p.title + '</h1>' +
    '<p class="rv muted small" style="margin-bottom:24px">By Mohd Faij · ' + p.mins + '</p>' +
    '<figure class="article-thumb rv"><picture><source srcset="assets/book1-cover.webp" type="image/webp"><img src="assets/book1-cover.jpg" alt="Cover of The Cost of One More Trade — the book this article comes from" width="400" height="600" loading="lazy"></picture><figcaption>From <em>The Cost of One More Trade</em> by Mohd Faij</figcaption></figure>' +
    '<div class="rv">' + p.body + '</div>' +
    '<div class="rv" style="background:var(--cream);border:1px solid var(--line-soft);border-radius:var(--radius);padding:30px;margin-top:44px;text-align:center">' +
      '<h3 style="font-size:24px;margin-bottom:8px">This essay comes from the book.</h3>' +
      '<p class="muted" style="margin-bottom:20px">Read all 15 chapters, the workbook and the 30-Day Discipline Challenge.</p>' +
      '<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap"><button class="btn btn-gold magnetic" data-add="book1">Get the eBook — ₹149</button><a class="btn btn-ghost magnetic" href="/product/cost-of-one-more-trade">About the Book</a></div></div>' +
    '<div class="related-row rv"><h3 style="font-size:24px;margin-bottom:18px">Related articles</h3><div class="related-grid">' + related + '</div></div>' +
  '</article></div></section>';
}

function viewCart(){
  if(cart.length === 0){
    return pageHead("Cart", "Your cart is empty", "").replace('class="pagehead"','class="pagehead pagehead-cart"') +
    '<section class="cart-section"><div class="wrap cart-pad"><div class="emptybox rv"><div class="ring">V</div>' +
    '<h2 class="h-lg" style="margin-bottom:10px">Nothing here yet</h2>' +
    '<p class="muted" style="max-width:440px;margin:0 auto 22px">Your cart is empty. Start with the bestseller — the book readers say made them think before every trade.</p>' +
    '<div class="empty-best"><a href="/product/cost-of-one-more-trade"><picture><source srcset="assets/book1-cover.webp" type="image/webp"><img src="assets/book1-cover.jpg" alt="Cover of The Cost of One More Trade" width="200" height="300" loading="lazy"></picture></a><div class="empty-best-info"><span class="tag" style="color:var(--gold-deep)">Bestseller · Trading Psychology</span><h3><a href="/product/cost-of-one-more-trade">The Cost of One More Trade</a></h3><p class="small muted">114 pages · PDF eBook · English · by Mohd Faij</p><p class="empty-best-price">₹149 <s>₹499</s> <span class="offbadge">70% OFF</span></p><button class="btn btn-gold magnetic" data-add="book1">Add Bestseller — ₹149</button></div></div>' +
    '<p style="margin-top:22px"><a href="/shop" style="font-weight:700;color:var(--gold-deep);text-decoration:underline">Browse the complete collection</a></p></div></div></section>';
  }
  var rows = cart.map(function(id){
    var p = PRODUCTS[id];
    return '<div class="cartrow"><a class="cr-cover" href="' + p.route + '"><img src="' + p.cover + '" alt="' + p.alt + '" loading="lazy" width="172" height="258"></a>' +
    '<div class="cr-info"><span class="cr-fmt">' + fmtOf(id) + '</span><h3><a href="' + p.route + '">' + p.name + '</a></h3>' +
    '<p>' + p.meta + (id==="book2" ? ' · Add-on with Book 1' : '') + '</p>' +
    '<p>Qty 1 · Digital product — one copy per purchase</p>' +
    '<button class="removebtn" data-remove="' + id + '">Remove</button></div>' +
    '<div class="cr-price"><strong>₹' + p.price + '</strong>' +
    (p.was ? '<s>₹' + p.was + '</s><span class="cr-off">' + Math.round((1 - p.price / p.was) * 100) + '% OFF</span>' : '') + '</div></div>';
  }).join("");
  var total = cartTotal();
  return pageHead("Cart", "Shopping Cart", "Review your order. Quantities are one per product — everything here is digital and delivered instantly.").replace('class="pagehead"','class="pagehead pagehead-cart"') +
  '<section class="cart-section"><div class="wrap cart-pad"><div class="splitcart">' +
    '<div class="rv"><div class="cart-items">' + rows + '</div>' +
    (inCart("book1") && !inCart("book2") ? '<div class="cart-upsell rv"><div><span class="tag" style="color:var(--gold-deep)">Complete the shelf · ₹79</span><h3>Add The Price Matrix</h3><p class="small muted">98 pages on price action — 30 candlestick formations, case studies and a self-test. Add it now and pay ₹228 total instead of ₹149.</p></div><button class="btn btn-gold magnetic" data-add="book2">Add for ₹79</button></div>' : '') +
    (!inCart("lifeos") ? '<div class="cart-upsell cart-upsell-os rv"><div><span class="tag" style="color:var(--gold-deep)">New · Notion template · ₹199</span><h3>Add VINFAYZ LIFE OS</h3><p class="small muted">The Ultimate Personal Productivity System. The all-in-one Notion workspace — tasks, habits, goals and budget in one system. 18 databases, 23 templates, 16 charts. Works with free Notion.</p></div><button class="btn btn-gold magnetic" data-add="lifeos">Add for ₹199</button></div>' : '') +
    '<div class="cart-tools"><a class="cart-continue" href="/shop">← Continue shopping</a><button class="removebtn" data-clear="1">Clear cart</button></div>' +
    '<div class="cart-assure"><h4>Delivery guarantee</h4><p>If your PDF or template link doesn\u2019t arrive after payment, tell us and we\u2019ll resend it — and if we still can\u2019t deliver it, we refund that payment.</p><p class="cart-assure-links"><a href="/refund">Read the Refund Policy</a><a href="/faq">Delivery FAQ</a><a href="mailto:hi@vinfayz.xyz">hi@vinfayz.xyz</a></p></div></div>' +
    '<aside class="summary summary-dark rv"><div class="sum-head"><h3>Order Summary</h3><span class="sum-secure">Secure</span></div>' +
      cart.map(function(id){ return '<div class="line"><span>' + PRODUCTS[id].name + '</span><span>₹' + PRODUCTS[id].price + '</span></div>'; }).join("") +
      (cartSavings() ? '<div class="line sum-save"><span>Launch saving</span><span>− ₹' + cartSavings() + '</span></div>' : '') +
      '<div class="line total"><span>Total</span><span>₹' + total + '</span></div>' +
      '<p class="sum-note">No tax or shipping — digital delivery. This total matches what you pay at checkout. Nothing is charged on this page — payment happens only on Razorpay (buyers in India) or PayPal (international buyers).</p>' +
      '<p class="sum-delivery">' + (inCart("lifeos") ? 'Your order is emailed to you after payment — and is ready instantly on the thank-you page (PDF downloads and the Notion template link).' : 'PDFs are emailed to you after payment — and download instantly on the thank-you page.') + '</p>' +
      '<a class="btn btn-gold magnetic sum-cta" href="/checkout">Continue to Checkout</a>' +
      '<div class="paymarks" aria-label="Accepted payments"><span class="paymark">Razorpay</span><span class="paymark">PayPal</span><span class="paymark">Card</span><span class="paymark">UPI</span></div>' +
      '<p class="sum-lock"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg> Secure checkout — payment is processed on our Razorpay (India) or PayPal (international) checkout page; this site never sees your card details.</p>' +
      '<ul class="sum-trust"><li>' + (inCart("lifeos") && cart.length === 1 ? 'Template link ready instantly after payment' : 'Instant access after payment') + '</li><li>A copy is emailed to you automatically</li><li>This site never sees your card details</li></ul></aside>' +
  '</div></div></section>';
}

function viewCheckout(){
  if(cart.length === 0){
    return pageHead("Checkout", "Nothing to check out yet", "") +
    '<section><div class="wrap pad"><div class="emptybox rv"><div class="ring">V</div>' +
    '<h2 class="h-lg" style="margin-bottom:10px">Your cart is empty</h2>' +
    '<p class="muted" style="max-width:440px;margin:0 auto 26px">Add a product first — checkout takes under a minute from there.</p>' +
    '<a class="btn btn-gold magnetic" href="/shop">Browse the Store</a></div></div></section>';
  }
  var total = cartTotal();
  var both = inCart("book1") && inCart("book2");
  return pageHead("Checkout", "Review &amp; Secure Checkout", "One last look — then pay safely with Razorpay, right here.") +
  '<section class="ck-section"><div class="wrap pad">' +
  '<ol class="ck-progress rv" aria-label="Checkout progress"><li class="done"><span class="ckp-n">01</span><span class="ckp-t">Cart</span></li><li class="now" aria-current="step"><span class="ckp-n">02</span><span class="ckp-t">Review</span></li><li><span class="ckp-n">03</span><span class="ckp-t">Secure payment</span></li><li><span class="ckp-n">04</span><span class="ckp-t">Instant delivery</span></li></ol>' +
  '<div class="ck-mobile-summary rv" data-goto-buy aria-label="Order total — tap to go to the secure checkout button"><span>' + cart.length + (cart.length === 1 ? ' item' : ' items') + ' · Total to pay</span><strong>₹' + total + '</strong><span class="ck-ms-go">Proceed ↓</span></div>' +
  '<div class="splitcheckout">' +
    '<div class="rv"><div class="ck-orderhead"><h3>Your order</h3><span class="ck-count">' + cart.length + (cart.length === 1 ? ' item' : ' items') + ' · Digital delivery</span></div>' +
      '<div class="ck-items">' +
      cart.map(function(id){ var p = PRODUCTS[id]; return '<div class="ck-item"><a class="ck-cover" href="' + p.route + '"><img src="' + p.cover + '" alt="' + p.alt + '" loading="lazy" width="172" height="258"></a><div class="ck-info"><span class="ck-fmt">' + fmtOf(id) + '</span><h3><a href="' + p.route + '">' + p.name + '</a></h3><p>' + p.meta + (id==="book2" ? ' · Add-on with Book 1' : '') + '</p></div><div class="ck-price"><strong>₹' + p.price + '</strong>' + (p.was ? '<s>₹' + p.was + '</s><span class="ck-off">' + Math.round((1 - p.price / p.was) * 100) + '% OFF</span>' : '') + '</div></div>'; }).join("") +
      '</div>' +
      '<p class="ck-edit"><a href="/cart">← Edit cart</a><span>Quantities are one per product — digital, yours to keep.</span></p>' +
      '<h3 class="ck-howtitle">What happens next</h3>' +
      '<div class="ck-steps">' +
        '<div class="ck-step"><div class="n">1</div><h4>Pay securely</h4><p>Pay in the secure Razorpay window — UPI, cards or net banking — then return here automatically. This site never sees or stores your card details.</p></div>' +
        '<div class="ck-step"><div class="n">2</div><h4>' + (inCart("lifeos") ? 'Instant access' : 'Download instantly') + '</h4><p>' + (inCart("lifeos") ? (cartHasBook() ? 'The thank-you page right after payment has your Download button' + (cart.length > 2 ? 's' : '') + ' and the “Get your template” button for LIFE OS.' : 'The thank-you page right after payment has your “Get your template” button — open it and click Duplicate.') : 'The thank-you page right after payment has your Download button.') + '</p></div>' +
        '<div class="ck-step"><div class="n">3</div><h4>Copy in your inbox</h4><p>' + (inCart("lifeos") ? 'The same links are emailed to the address you enter at checkout.' : 'The same PDF is emailed to the address you enter at checkout.') + '</p></div>' +
      '</div></div>' +
    '<aside class="summary summary-dark ck-buy rv"><div class="sum-head"><h3><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.6"/><circle cx="17" cy="20" r="1.6"/><path d="M2 3h3l2.6 12.4a1.5 1.5 0 0 0 1.5 1.1h8.6a1.5 1.5 0 0 0 1.5-1.2L21 7H6"/></svg> Summary</h3><span class="sum-secure"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l8 3v6c0 5-3.5 9.3-8 11-4.5-1.7-8-6-8-11V5z"/><path d="M9 12l2 2 4-4"/></svg> Razorpay secured</span></div>' +
      '<div class="ck-buy-covers">' + cart.map(function(id){ return '<div class="ck-buy-item"><img src="' + PRODUCTS[id].cover + '" alt="' + PRODUCTS[id].alt + '" loading="lazy"><div class="ck-buy-meta"><strong>' + PRODUCTS[id].name + '</strong><span>by VINFAYZ</span></div></div>'; }).join("") + '</div>' +
      '<ul class="ck-buy-why"><li>Instant access after payment — no waiting</li><li>Also emailed to you, with your ' + (inCart("lifeos") ? 'links' : 'download links') + '</li><li>Secure payment via Razorpay — UPI, cards &amp; netbanking</li></ul>' +
      cart.map(function(id){ return '<div class="line"><span>' + PRODUCTS[id].name + '</span><span>₹' + PRODUCTS[id].price + '</span></div>'; }).join("") +
      (cartSavings() ? '<div class="line sum-save"><span>Launch saving' + (inCart("book1") && !inCart("lifeos") ? ' (₹499 → ₹149)' : (inCart("lifeos") && !inCart("book1") ? ' (₹799 → ₹199)' : '')) + '</span><span>− ₹' + cartSavings() + '</span></div>' : '') +
      '<div class="line total"><span>Total to pay</span><span>₹' + total + '</span></div>' +
      '<div class="ck-redirect"><strong><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg> Pay securely, return instantly</strong><span>Enter your first name and email, then pay in the secure Razorpay window. Your ' + (inCart("lifeos") && cart.length === 1 ? 'template link' : 'order') + ' appears on screen straight away and a copy is emailed to you — so check your email address carefully.</span></div>' +
      '<div class="sum-compact"><span>Order total · ' + cart.length + (cart.length === 1 ? ' item' : ' items') + '</span><strong>₹' + total + '</strong></div>' +
      '<p class="sum-guarantee">Covered by our delivery guarantee — see the <a href="/refund">Refund Policy</a> for when refunds apply and how they are processed.</p>' +
      '<a class="btn btn-gold magnetic sum-cta" data-pay="1" href="/checkout">Get Instant Access — ₹' + total + ' →</a>' +
      '<div class="sum-paymethods"><span><svg class="pm-ic" viewBox="0 0 32 32" width="18" height="18" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#fff"/><path fill="#0E2A47" d="M7 6h6a5 5 0 0 1 0 10h-1.5l4 9h-3.8l-3.2-9H10.5V25H7z"/></svg> Razorpay</span><span><svg class="pm-ic" viewBox="0 0 32 32" width="18" height="18" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#fff"/><path fill="#009CDE" d="M12 7h6a5 5 0 0 1 0 10h-2.5V25H12z"/><path fill="#003087" d="M7 6h6a5 5 0 0 1 0 10h-2.5V25H7z"/></svg> PayPal</span><span><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg> Card</span><span><svg class="ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2L4.5 13.5H11L9.5 22 19 10h-6.5z"/></svg> UPI</span></div>' +
      '<p class="sum-note">You\u2019ll pay securely with Razorpay (UPI, cards and net banking). Your ' + (inCart("lifeos") ? (cartHasBook() ? 'PDF and template link appear' : 'template link appears') : 'PDF appears') + ' on screen instantly after payment, and a copy is emailed to you.</p>' +
      (!cartHasBook() ? '' : both
        ? '<p class="sum-note"><strong>Both books included.</strong> The Cost of One More Trade and The Price Matrix are both in this order — ' + (inCart("lifeos") ? '₹228 for the two books, plus ₹199 for VINFAYZ LIFE OS: your total is ₹' + total + ', exactly what the secure checkout will charge.' : 'your total is ₹228, exactly what the secure checkout will charge.') + '</p>'
        : '<p class="sum-note"><strong>Want both books?</strong> Add The Price Matrix from the Shop — with both books in your cart, the two books together are ₹228.</p>') +
      '<p class="sum-help">After paying, see <a href="/confirmation">how delivery works</a>. Questions? <a href="mailto:hi@vinfayz.xyz">hi@vinfayz.xyz</a></p></aside>' +
  '</div></div></section>';
}

function viewConfirmation(){
  return pageHead("After You Pay", "Order Confirmation &amp; Delivery", "Here is exactly what happens after a successful payment — no surprises, no waiting for shipping.") +
  '<section><div class="wrap pad">' +
    '<div class="steps">' +
      '<div class="step rv"><div class="n">1</div><h3 style="font-size:21px;margin-bottom:8px">Instant download</h3><p class="muted">Immediately after payment, the thank-you page shows a Download button for your PDF. Save it somewhere safe.</p></div>' +
      '<div class="step rv"><div class="n">2</div><h3 style="font-size:21px;margin-bottom:8px">A copy by email</h3><p class="muted">The same PDF is emailed to the address you entered at checkout, so you always have a second copy.</p></div>' +
      '<div class="step rv"><div class="n">3</div><h3 style="font-size:21px;margin-bottom:8px">Read anywhere</h3><p class="muted">The PDF opens on your phone, tablet or computer. Your order details and download link are in that email — check inbox and spam.</p></div>' +
    '</div>' +
    '<div class="rv os-confirm" style="max-width:760px;margin:48px auto 0">' +
      '<span class="tag" style="color:var(--gold-deep)">Bought VINFAYZ LIFE OS?</span>' +
      '<h3 style="font-size:23px;margin:8px 0 10px">Your Notion template is a link, not a file</h3>' +
      '<p class="muted">The thank-you page and your confirmation email show a <strong>Get your template</strong> button. Open it, click <strong>Duplicate</strong> at the top right, and choose your Notion workspace. Tip: log in to Notion first — a free account is fine.</p>' +
    '</div>' +
    '<div class="rv" style="max-width:760px;margin:48px auto 0;text-align:center">' +
      '<h2 class="h-lg" style="margin-bottom:12px">Didn\u2019t get your PDF or template link?</h2>' +
      '<p class="muted" style="margin-bottom:24px">Check your inbox and spam folder for the delivery email first. Still nothing? Write to us and we will sort it out.</p>' +
      '<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap"><a class="btn btn-gold magnetic" href="mailto:hi@vinfayz.xyz">Email hi@vinfayz.xyz</a><a class="btn btn-ghost magnetic" href="/faq">Read the FAQ</a></div>' +
      '<p class="small muted" style="margin-top:28px">This page explains the delivery process. Your official order confirmation is the email you receive after payment, together with the thank-you page at checkout.</p>' +
    '</div>' +
  '</div></section>';
}

function legalWrap(title, inner){
  return pageHead("VINFAYZ Policies", title, "") +
  '<section><div class="wrap pad"><div class="legal rv"><p class="legal-meta">VINFAYZ · vinfayz.xyz · Last updated 5 December 2026 · Questions: <a href="mailto:hi@vinfayz.xyz">hi@vinfayz.xyz</a></p>' + inner + '</div></div></section>';
}
function viewPrivacy(){
  return legalWrap("Privacy Policy",
    '<p>VINFAYZ (vinfayz.xyz) sells digital products — eBooks and Notion templates. This policy explains, in plain language, what information is collected when you buy from us and how it is used.</p>' +
    '<h3>What this website collects</h3><p>This website itself does not run accounts. The only personal information you give us directly is your email address if you ask for the free sample, and your first name and email address at checkout.</p>' +
    '<h3>Free sample</h3><p>If you ask for the free sample of The Cost of One More Trade, we collect your email address only to send you the sample PDF. We do not add you to a mailing list, and we do not send marketing emails.</p>' +
    '<h3>What is collected at checkout</h3><p>Checkout and payment are handled by this website together with our payment providers — Razorpay (buyers in India, in Indian rupees) and PayPal (international buyers, in US dollars). To process your order and deliver your eBook or template, we collect your first name and email address. Payment details (UPI, card or bank details) are entered in the provider\u2019s secure payment window and processed by that provider — we never see or store them. We keep your name, email, order and payment reference so we can deliver your purchase, support you and keep records.</p>' +
    '<h3>How your email is used</h3><p>Your email address is used only to deliver your purchase (PDF downloads or the Notion template link) and to send order-related emails (such as your delivery copy). We do not sell your information to anyone.</p>' +
    '<h3>Notion templates</h3><p>VINFAYZ LIFE OS is delivered as a link to a Notion page that you duplicate into your own Notion account. Your use of Notion, and anything you store in your copy of the template, is governed by Notion\u2019s own terms and privacy policy — VINFAYZ cannot see your copy or what you put in it.</p>' +
    '<h3>Cookies and storage</h3><p>This site stores your shopping cart in your own browser (local storage) so it is still there when you come back; the cart itself never leaves your device. Analytics (Google Analytics and the Meta Pixel) run only if you accept the consent banner — if you decline, no analytics runs at all. Your consent choice is stored in your own browser. Cookies set by our payment providers are governed by those providers\u2019 own policies.</p>' +
    '<h3>Contact</h3><p>Questions about your privacy or your data? Email <a href="mailto:hi@vinfayz.xyz" style="text-decoration:underline;font-weight:700">hi@vinfayz.xyz</a>.</p>');
}
function viewTerms(){
  return legalWrap("Terms &amp; Conditions",
    '<p>By purchasing from VINFAYZ (vinfayz.xyz), you agree to these terms.</p>' +
    '<h3>Products</h3><p>VINFAYZ sells digital products: PDF eBooks and Notion templates. The Cost of One More Trade (114 pages) is priced at ₹149 (regular price ₹499). The Price Matrix (98 pages) is available as a ₹79 add-on with The Cost of One More Trade (₹228 combined). VINFAYZ LIFE OS (a Notion template) is priced at ₹199 (regular price ₹799) and can be bought on its own or with the books. All prices are in Indian rupees (INR). International buyers may pay in US dollars via PayPal instead — $2 for Book 1, $1 for The Price Matrix add-on, $3 for both books together, and $3 for VINFAYZ LIFE OS.</p>' +
    '<h3>Delivery</h3><p>Delivery is digital and instant: after a successful payment, your PDF is available to download on the thank-you page and a copy is sent to the email address you entered at checkout. For VINFAYZ LIFE OS, the thank-you page and the email give you a “Get your template” link to a Notion page — you click Duplicate to copy the template into your own Notion account. A Notion account is needed to use it; the free Notion plan is enough. No physical product is shipped — there is nothing to post.</p>' +
    '<h3>Educational content only</h3><p>All VINFAYZ content is educational. It is not financial advice, a signal service or a trading strategy with guaranteed outcomes. No profit or trading result is promised or implied. Trading involves risk; decisions and their consequences remain yours.</p>' +
    '<h3>Use of the products</h3><p>Your purchase is for your personal use. You may not copy, resell, share publicly or redistribute the PDF files, the Notion template, the template link or their content. You may duplicate VINFAYZ LIFE OS into your own Notion workspace and edit your copy freely for your own use.</p>' +
    '<h3>Ordering &amp; payment</h3><p>You can pay on this website through our payment providers — Razorpay (buyers in India, in Indian rupees) or PayPal (international buyers, in US dollars). Enter your first name and email, pay in the provider\u2019s secure payment window, and your order is confirmed on screen after a successful payment, together with a delivery email to the address you entered.</p>' +
    '<h3>Payments</h3><p>Payments are processed securely by our payment providers, Razorpay and PayPal. We do not see or store your card, UPI or bank details.</p>' +
    '<h3>Governing law</h3><p>These terms are governed by the laws of India. Any dispute arising from a purchase on this website is subject to the courts of India.</p>' +
    '<h3>If delivery fails</h3><p>Check your inbox and spam folder first — the delivery email sometimes lands there. If your PDF or template link still has not arrived, email <a href="mailto:hi@vinfayz.xyz" style="text-decoration:underline;font-weight:700">hi@vinfayz.xyz</a> with the email address you used at checkout and we will resend it. If we cannot deliver your file, the Refund Policy below applies.</p>' +
    '<h3>Refunds</h3><p>Refunds are governed by our <a href="/refund" style="text-decoration:underline;font-weight:700">Refund Policy</a> — in short: duplicate charges are refunded, and a file that was not delivered and cannot be delivered after you contact us is refunded.</p>' +
    '<h3>Changes to these terms</h3><p>We may update these terms from time to time. The version published on this page at the moment of your purchase is the version that applies to that purchase.</p>' +
    '<h3>Contact</h3><p>For any question about these terms, email <a href="mailto:hi@vinfayz.xyz" style="text-decoration:underline;font-weight:700">hi@vinfayz.xyz</a>.</p>');
}
function viewRefund(){
  return legalWrap("Refund Policy",
    '<p>VINFAYZ products are digital — eBooks are PDF downloads and VINFAYZ LIFE OS is a Notion template delivered as a Duplicate link — and both are delivered instantly after payment. This policy explains when a refund is possible.</p>' +
    '<h3>When we will refund</h3><p>If you were charged twice for the same order (a duplicate payment), or if your purchased file was not delivered and we cannot deliver it after you contact us, we will refund that payment.</p>' +
    '<h3>Before asking for a refund</h3><p>Most delivery problems are simple: the delivery email lands in spam, or a different email address was entered at checkout. Please check your inbox and spam folder first, then email <a href="mailto:hi@vinfayz.xyz" style="text-decoration:underline;font-weight:700">hi@vinfayz.xyz</a> — in almost every case we can resend your PDF or template link immediately.</p>' +
    '<h3>Other cases</h3><p>Because PDFs and the Notion template are delivered instantly and can be kept (or duplicated) after delivery, refunds for other reasons are considered at the owner\u2019s discretion. Write to us, explain the situation honestly, and we will review it fairly.</p>' +
    '<h3>How refunds are processed</h3><p>Approved refunds are returned to the original payment method through the payment provider you paid with (Razorpay or PayPal), in the currency you paid in, and in line with that provider\u2019s processing timelines.</p>');
}

function view404(){
  return '<section><div class="wrap pad"><div class="emptybox rv"><div class="ring">?</div>' +
  '<h1 class="h-lg" style="margin-bottom:10px">Page not found</h1>' +
  '<p class="muted" style="max-width:440px;margin:0 auto 24px">The link may be old or mistyped. The books, however, are very real — search the store or start with the bestseller.</p>' +
  '<form id="nfSearchForm" class="nf-search"><div class="searchbox"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg><input id="nfSearch" type="search" placeholder="Search products — try “revenge” or “candlestick”…" aria-label="Search products"></div><button class="btn btn-ink magnetic" type="submit">Search</button></form>' +
  '<div class="nf-best"><picture><source srcset="assets/book1-cover.webp" type="image/webp"><img src="assets/book1-cover.jpg" alt="Cover of The Cost of One More Trade" width="120" height="180" loading="lazy"></picture><div><span class="tag" style="color:var(--gold-deep)">Bestseller</span><h3 style="font-size:21px;margin:4px 0 4px"><a href="/product/cost-of-one-more-trade">The Cost of One More Trade</a></h3><p class="small muted">114 pages · ₹149 <s>₹499</s></p></div><a class="btn btn-gold magnetic" href="/product/cost-of-one-more-trade">View Bestseller</a></div>' +
  '<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:26px"><a class="btn btn-ghost magnetic" href="/">Back to Home</a><a class="btn btn-ghost magnetic" href="/shop">Browse the Books</a></div></div></div></section>';
}
/* ================= ROUTER ================= */
var TITLES = {
  "": ["VINFAYZ — Digital Products Platform | Trading eBooks & Notion Templates","VINFAYZ digital store: The Cost of One More Trade (₹149), The Price Matrix (₹79 add-on) and the VINFAYZ LIFE OS Notion template (₹199). Instant delivery."],
  "shop": ["Store — VINFAYZ Digital Products Platform","The complete VINFAYZ catalogue: trading psychology and price action eBooks, and the VINFAYZ LIFE OS Notion template. Instant delivery."],
  "product/cost-of-one-more-trade": ["The Cost of One More Trade — VINFAYZ","114 pages, 15 chapters, workbook and 30-Day Discipline Challenge. ₹149 (was ₹499). Instant PDF download."],
  "product/price-matrix": ["The Price Matrix — VINFAYZ","98 pages, 30 candlestick formations and price action. ₹79 as an add-on with The Cost of One More Trade."],
  "product/vinfayz-life-os": ["VINFAYZ LIFE OS — The Ultimate Personal Productivity System | VINFAYZ","All-in-one Notion workspace: 18 connected databases, 23 templates, 16 charts. Works with free Notion. ₹199 launch price (was ₹799). Instant template link."],
  "product/bundle": ["Both Books Together — VINFAYZ","The Complete Shelf: The Cost of One More Trade plus The Price Matrix — 212 pages, two PDF eBooks for ₹228. Instant delivery."],
  "collections": ["Collections — VINFAYZ","Trading Psychology, Price Action and Notion Templates collections from VINFAYZ."],
  "about": ["About — VINFAYZ","VINFAYZ and The Trader's Code, by Mohd Faij. Discipline first. Profit is the by-product."],
  "contact": ["Contact — VINFAYZ","Contact VINFAYZ at hi@vinfayz.xyz."],
  "faq": ["FAQ — VINFAYZ","Delivery, payment, formats and honest answers about VINFAYZ eBooks and the LIFE OS Notion template."],
  "blog": ["Insights — VINFAYZ Blog","Essays from The Cost of One More Trade: the knowing–doing gap, revenge trading, the mathematics of damage, the 30-day challenge."],
  "cart": ["Cart — VINFAYZ","Your VINFAYZ shopping cart."],
  "checkout": ["Checkout — VINFAYZ","Review your order, then pay securely with Razorpay."],
  "confirmation": ["Order Confirmation & Delivery — VINFAYZ","How your VINFAYZ eBook is delivered after payment: instant download plus a copy by email."],
  "privacy": ["Privacy Policy — VINFAYZ","How VINFAYZ handles your information."],
  "terms": ["Terms & Conditions — VINFAYZ","Terms for purchasing VINFAYZ digital products — eBooks and Notion templates."],
  "refund": ["Refund Policy — VINFAYZ","VINFAYZ refund policy for digital products — eBook downloads and Notion templates."]
};
/* ================= CLEAN-URL ROUTER (History API) =================
   Routes are real paths (/shop, /product/..., /about, ...) — the
   server rewrite (.htaccess) serves index.html for every clean URL,
   and this router renders the matching view without a reload.
   Legacy hash links (#/shop, from old bookmarks/ads) are normalised
   to the clean URL on load. The ?order=...&k=... payment return and
   ?payfail=... are query params, not routes — they are read by the
   checkout overlay (premium-checkout.js), not by this router. */
function currentRoute(){
  var p = location.pathname.replace(/^\/+|\/+$/g, "");
  if(p === "index.html") p = "";
  return p;
}
function normalizeLegacyHash(){
  /* Old links used #/shop etc. Convert them once to the clean path,
     keeping any query string (?order=...&k=...). In-page anchors
     like #showcase are left alone. */
  try{
    var h = location.hash || "";
    if(h.indexOf("#/") === 0){
      var r = h.slice(2).replace(/^\/+|\/+$/g, "");
      history.replaceState(null, "", "/" + r + location.search);
    }
  }catch(e){}
}
function navigate(path){
  try{ history.pushState(null, "", path); }catch(e){ location.href = path; return; }
  render();
}
/* Intercept clicks on internal clean links so navigation stays
   inside the SPA (no full reload). Plain links only — links with a
   data-* handler (data-pay, data-add, data-buynow, data-goto,
   data-scrollto, data-sample, data-lb, ...) keep their own
   behaviour, as do external links, mailto:, file downloads and
   /api/ links. */
document.addEventListener("click", function(e){
  var a = e.target && e.target.closest ? e.target.closest('a[href^="/"]') : null;
  if(!a) return;
  var href = a.getAttribute("href") || "";
  if(href.indexOf("//") === 0) return;
  if(a.target === "_blank") return;
  if(a.hasAttribute("data-pay") || a.hasAttribute("data-add") || a.hasAttribute("data-bundle") || a.hasAttribute("data-buynow") || a.hasAttribute("data-goto") || a.hasAttribute("data-scrollto") || a.hasAttribute("data-sample") || a.hasAttribute("data-lb") || a.hasAttribute("data-shelf") || a.hasAttribute("data-spot") || a.hasAttribute("data-spotnav")) return;
  if(/\.(pdf|jpg|jpeg|png|webp|avif|mp4|xml|txt|zip)$/i.test(href)) return;
  if(href.indexOf("/api/") === 0) return;
  if(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  navigate(href);
}, false);
/* Per-route meta (canonical + Open Graph + Twitter). The og:image is
   the single 1200x630 brand image for every route — social crawlers
   read the static tags, and a static SPA serves one HTML file, so a
   per-page preview image would need server rendering. */
var OG_IMAGE = "https://vinfayz.xyz/assets/og-image.jpg";
function setMeta(sel, attr, val){
  var el = document.querySelector(sel);
  if(el) el.setAttribute(attr, val);
}
function updateRouteMeta(r, meta){
  var url = r === "" ? "https://vinfayz.xyz/" : "https://vinfayz.xyz/" + r;
  setMeta('link[rel="canonical"]', "href", url);
  setMeta('meta[property="og:url"]', "content", url);
  setMeta('meta[property="og:title"]', "content", meta[0]);
  setMeta('meta[property="og:description"]', "content", meta[1]);
  setMeta('meta[property="og:image"]', "content", OG_IMAGE);
  setMeta('meta[name="twitter:title"]', "content", meta[0]);
  setMeta('meta[name="twitter:description"]', "content", meta[1]);
  setMeta('meta[name="twitter:image"]', "content", OG_IMAGE);
}
var pendingSearch = "";
function render(){
  var r = currentRoute();
  if(r === "collections"){ navigate("/shop"); return; }
  if(r === "shop") catFilter = "all";
  var app = document.getElementById("app");
  if(!app) return;
  var html, navKey = r;
  if(r === "") html = viewHome();
  else if(r === "shop") html = viewShop();
  else if(r === "product/cost-of-one-more-trade") html = viewProduct1();
  else if(r === "product/price-matrix") html = viewProduct2();
  else if(r === "product/vinfayz-life-os"){ html = viewProductLifeOS(); navKey = "lifeos"; }
  else if(r === "product/bundle") html = viewBundle();
  else if(r === "collections") html = viewCollections();
  else if(r === "about") html = viewAbout();
  else if(r === "contact") html = viewContact();
  else if(r === "faq") html = viewFaq();
  else if(r === "blog") html = viewBlog();
  else if(r.indexOf("blog/") === 0){ html = viewArticle(r.slice(5)); navKey = "blog"; }
  else if(r === "cart") html = viewCart();
  else if(r === "checkout") html = viewCheckout();
  else if(r === "confirmation") html = viewConfirmation();
  else if(r === "privacy") html = viewPrivacy();
  else if(r === "terms") html = viewTerms();
  else if(r === "refund") html = viewRefund();
  else html = view404();
  app.innerHTML = html;
  /* Meta Pixel — ViewContent on product pages (SPA: fires on every route change). */
  if(r === "product/cost-of-one-more-trade") trackPixel("ViewContent", {content_ids:["book1"], content_type:"product", value:149, currency:"INR"});
  else if(r === "product/price-matrix") trackPixel("ViewContent", {content_ids:["book2"], content_type:"product", value:79, currency:"INR"});
  else if(r === "product/bundle") trackPixel("ViewContent", {content_ids:["book1","book2"], content_type:"product", value:228, currency:"INR"});
  else if(r === "product/vinfayz-life-os") trackPixel("ViewContent", {content_ids:["lifeos"], content_type:"product", value:199, currency:"INR"});
  if(r === "product/cost-of-one-more-trade") trackGA4("view_item", {currency:"INR", value:149, items:[{item_id:"book1", item_name:"The Cost of One More Trade", price:149}]});
  else if(r === "product/price-matrix") trackGA4("view_item", {currency:"INR", value:79, items:[{item_id:"book2", item_name:"The Price Matrix", price:79}]});
  else if(r === "product/vinfayz-life-os") trackGA4("view_item", {currency:"INR", value:199, items:[{item_id:"lifeos", item_name:"VINFAYZ LIFE OS", price:199}]});
  else if(r === "product/bundle") trackGA4("view_item", {currency:"INR", value:228, items:[{item_id:"book1", item_name:"The Cost of One More Trade", price:149},{item_id:"book2", item_name:"The Price Matrix", price:79}]});
  var meta = TITLES[r] || (r.indexOf("blog/") === 0 && POSTS[r.slice(5)] ? [POSTS[r.slice(5)].title + " — VINFAYZ Insights", POSTS[r.slice(5)].ch] : ["VINFAYZ", "VINFAYZ — trading psychology eBooks by Mohd Faij."]);
  document.title = meta[0];
  var md = document.querySelector('meta[name="description"]');
  if(md) md.setAttribute("content", meta[1]);
  updateRouteMeta(r, meta);
  document.querySelectorAll(".navlinks a").forEach(function(a){
    a.classList.toggle("active", a.getAttribute("data-nav") === navKey || (r === "" && a.getAttribute("data-nav") === "home"));
  });
  var mmEl = document.getElementById("mobileMenu"); if(mmEl) mmEl.classList.remove("open");
  var bgEl = document.getElementById("burgerBtn"); if(bgEl) bgEl.setAttribute("aria-expanded","false");
  document.body.style.overflow = "";
  if(r === "checkout"){
    /* Buy lands DIRECTLY on the buy panel — never the top of the page.
       The customer should see the price and the Pay button immediately,
       not have to hunt for them. (v6: the old code scrolled to 0,0 on
       every route change, so after clicking Buy the customer was dropped
       at the top and had to scroll down to find the Pay button.) */
    var bp = document.querySelector(".ck-buy");
    if(bp) setTimeout(function(){ bp.scrollIntoView({ behavior:"smooth", block:"center" }); }, 80);
  } else {
    window.scrollTo(0,0);
  }
  initViewFX();
  if(pendingSearch){
    var pq = pendingSearch; pendingSearch = "";
    var si = document.getElementById("shopSearch");
    if(si){ si.value = pq; catQuery = pq.toLowerCase(); applyCatalog(); }
  }
  updateCartBadge();
  if(typeof updateBottomNav === "function") updateBottomNav();
  if(typeof updateMobileBar === "function") setTimeout(updateMobileBar, 60);
}
window.addEventListener("popstate", render);

/* ================= VIEW EFFECTS ================= */
var revealObserver = null;
function initViewFX(){
  /* reveal on scroll — the hero copy is held back while the intro
     curtain is up, so its entrance is never wasted behind the
     loader; it is revealed (staggered) the moment the intro lifts */
  var els = document.querySelectorAll(".rv");
  var heroEls = document.querySelectorAll(".hero-copy .rv");
  var heroHeld = document.body.classList.contains("intro-lock") && heroEls.length > 0;
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)){
    els.forEach(function(e){ e.classList.add("in"); });
  } else {
    if(revealObserver) revealObserver.disconnect();
    revealObserver = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add("in"); revealObserver.unobserve(en.target); } });
    }, { threshold: .12 });
    els.forEach(function(e){
      if(heroHeld && e.closest && e.closest(".hero-copy")) return; /* held for the intro */
      revealObserver.observe(e);
    });
    if(heroHeld){
      var heroRevealed = false;
      var revealHero = function(){
        if(heroRevealed) return; heroRevealed = true;
        heroEls.forEach(function(e, i){ setTimeout(function(){ e.classList.add("in"); }, 250 + i * 90); });
      };
      window.addEventListener("vinfayz:intro-done", revealHero, { once:true });
      setTimeout(revealHero, 1400); /* failsafe: the hero can never stay hidden */
    }
  }
  /* hero extras */
  var book = document.getElementById("book3d");
  if(book) initTilt(book);
  var canvas = document.getElementById("chartCanvas");
  if(canvas) initChart(canvas);
  initCounters();
  initShowcase();
  initHeroSpot();
  initShelf();
  refreshDynCart();
  initPdTilt();
  initPdImg();
  initSpotImg();
  /* Hero copy entrance: driven by the CSS reveal (.rv -> .in), which
     initViewFX holds back until the intro curtain lifts — no GSAP
     needed here, so the entrance works even if the CDN is slow. */
}
function initTilt(book){
  if(window.matchMedia("(pointer: coarse)").matches) { book.style.transform = "rotateY(-11deg) rotateX(3deg)"; return; }
  var wrap = book.parentElement;
  function base(){ book.style.transform = "rotateY(-11deg) rotateX(3deg)"; }
  base();
  wrap.addEventListener("mousemove", function(e){
    var r = wrap.getBoundingClientRect();
    var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    book.style.transform = "rotateY(" + (-11 + x * 14) + "deg) rotateX(" + (3 - y * 10) + "deg)";
  });
  wrap.addEventListener("mouseleave", base);
  /* gentle float */
  if(window.gsap && !window.matchMedia("(prefers-reduced-motion: reduce)").matches){
    gsap.to(book, { y:-10, duration:2.6, yoyo:true, repeat:-1, ease:"sine.inOut" });
  }
}
function initChart(canvas){
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var ctx = canvas.getContext("2d");
  var W, H, pts = [], t = 0;
  function size(){
    W = canvas.width = canvas.offsetWidth * (window.devicePixelRatio || 1);
    H = canvas.height = canvas.offsetHeight * (window.devicePixelRatio || 1);
    pts = [];
    var n = 90;
    for(var i = 0; i < n; i++){ pts.push(.55 + Math.sin(i * .32) * .12 + Math.sin(i * .07) * .16 + (Math.random() - .5) * .05 - i * .0018); }
  }
  size(); window.addEventListener("resize", size);
  (function draw(){
    if(!document.body.contains(canvas)) return;
    t += .012;
    ctx.clearRect(0, 0, W, H);
    ctx.beginPath();
    pts.forEach(function(p, i){
      var x = (i / (pts.length - 1)) * W;
      var y = (p + Math.sin(t + i * .22) * .012) * H;
      if(i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = "rgba(184,146,31,.55)"; ctx.lineWidth = 2 * (window.devicePixelRatio || 1); ctx.stroke();
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
    ctx.fillStyle = "rgba(212,175,55,.07)"; ctx.fill();
    requestAnimationFrame(draw);
  })();
}


/* ================= PLATFORM DYNAMICS (counters, showcase, catalog filter) ================= */
function initCounters(){
  /* Hero numbers are final from the first paint: the values written in the
     HTML are the real ones (2 products · 212 pages · 15 chapters · 30
     formations). Nothing counts up through wrong intermediate numbers —
     this only re-asserts the final value. */
  document.querySelectorAll("[data-count]").forEach(function(el){
    el.textContent = el.getAttribute("data-count");
  });
}
function playShowcaseVideo(){
  var v = document.getElementById("scVideo");
  if(!v) return;
  if(v.paused || v.ended){
    var p = v.play();
    if(p && p.catch) p.catch(function(){});
  }
}
function initShowcase(){
  var box = document.getElementById("showcase");
  if(!box) return;
  var v = document.getElementById("scVideo");
  if(!v) return;
  var overlay = document.getElementById("scOverlay");
  function sync(){ box.classList.toggle("playing", !v.paused && !v.ended); }
  v.addEventListener("play", sync);
  v.addEventListener("pause", sync);
  v.addEventListener("ended", sync);
  sync();
  if(overlay) overlay.addEventListener("click", playShowcaseVideo);
}
var catFilter = "all", catQuery = "";
function applyCatalog(){
  document.querySelectorAll("[data-catalog]").forEach(function(grid){
    var visible = 0;
    grid.querySelectorAll(":scope > div[data-cat]").forEach(function(item){
      var okCat = catFilter === "all" || item.getAttribute("data-cat") === catFilter;
      var okQ = !catQuery || (item.getAttribute("data-name") || "").indexOf(catQuery) !== -1;
      var show = okCat && okQ;
      item.classList.toggle("hide", !show);
      if(show) visible++;
    });
    var wrap = grid.parentElement;
    var empty = wrap ? wrap.querySelector("[data-catalog-empty]") : null;
    if(empty) empty.style.display = visible ? "none" : "block";
    var meta = wrap ? wrap.querySelector("[data-search-meta]") : null;
    if(meta){
      if(catQuery){
        meta.style.display = "flex";
        var c = meta.querySelector("[data-search-count]");
        if(c) c.textContent = visible + (visible === 1 ? " result" : " results") + " for “" + catQuery + "”";
      } else {
        meta.style.display = "none";
      }
    }
  });
}

/* ================= DYNAMIC HOMEPAGE (hero spotlight, shelf options, live cart) ================= */
var spotIdx = 0, spotTimer = null;
function spotGo(i){
  var slides = document.querySelectorAll(".hspot-slide");
  if(!slides.length) return;
  spotIdx = ((i % slides.length) + slides.length) % slides.length;
  slides.forEach(function(s, k){ s.classList.toggle("on", k === spotIdx); });
  document.querySelectorAll("[data-spot]").forEach(function(d, k){ d.classList.toggle("on", k === spotIdx); });
}
function restartSpotTimer(){
  if(spotTimer) clearInterval(spotTimer);
  spotTimer = null;
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if(!document.querySelector(".hspot-slide")) return;
  spotTimer = setInterval(function(){
    if(!document.querySelector(".hspot-slide")){ clearInterval(spotTimer); spotTimer = null; return; }
    spotGo(spotIdx + 1);
  }, 5200);
}
function initHeroSpot(){
  if(spotTimer){ clearInterval(spotTimer); spotTimer = null; }
  spotIdx = 0;
  var spot = document.getElementById("heroSpot");
  if(!spot) return;
  spotGo(0);
  restartSpotTimer();
  spot.addEventListener("mouseenter", function(){ if(spotTimer) clearInterval(spotTimer); });
  spot.addEventListener("mouseleave", restartSpotTimer);
  spot.addEventListener("focusin", function(){ if(spotTimer) clearInterval(spotTimer); });
  spot.addEventListener("focusout", restartSpotTimer);
  initSpotTilt(spot);
}
/* Spotlight 3D book — pointer tilt. The book leans toward the cursor
   (fine pointers only); idle float / shine / glow live in CSS. */
function initSpotTilt(spot){
  if(!window.matchMedia("(hover:hover) and (pointer:fine)").matches) return;
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  spot.querySelectorAll(".hspot-cover").forEach(function(cover){
    var books = cover.querySelectorAll(".book3d");
    if(!books.length) return;
    cover.addEventListener("pointermove", function(e){
      var r = cover.getBoundingClientRect();
      if(!r.width || !r.height) return;
      var dx = ((e.clientX - r.left) / r.width) - 0.5;
      var dy = ((e.clientY - r.top) / r.height) - 0.5;
      books.forEach(function(b){
        var base = parseFloat(b.getAttribute("data-ry") || "-18");
        b.style.setProperty("--ry", (base + dx * 26).toFixed(2) + "deg");
        b.style.setProperty("--rx", (4 - dy * 16).toFixed(2) + "deg");
      });
    });
    cover.addEventListener("pointerleave", function(){
      books.forEach(function(b){
        b.style.removeProperty("--ry");
        b.style.removeProperty("--rx");
      });
    });
  });
}
/* Product-page 3D book — pointer tilt (fine pointers only). Mirrors the homepage spotlight tilt: the book leans toward the cursor. */
function initPdImg(){
  /* The 3D book stays hidden until its cover image is fully loaded.
     On a cold (first) load the image arrives after the page renders;
     showing the book before that leaves a half-loaded cover, which
     reads as a yellowish line on top of the book. On refresh the
     image is cached (img.complete), so the book appears instantly. */
  var scene = document.querySelector(".pd-3d .bk-scene");
  if(!scene) return;
  var img = scene.querySelector("img");
  var show = function(){ scene.classList.add("pd-ready"); };
  if(!img){ show(); return; }
  if(img.complete && img.naturalWidth > 0){ show(); return; }
  img.addEventListener("load", show, { once:true });
  img.addEventListener("error", show, { once:true });
  setTimeout(show, 3000); /* failsafe: never leave the book hidden */
}
function initSpotImg(){
  /* Same gate as initPdImg, for the homepage spotlight books: each 3D book
     stays hidden until its cover image is fully loaded. On a cold (first)
     load the image arrives after the page renders; showing the book before
     that leaves a half-loaded cover, which reads as a yellowish line on top
     of the book. On refresh the image is cached (img.complete), so the book
     appears instantly. */
  var scenes = document.querySelectorAll(".hspot .bk-scene");
  if(!scenes.length) return;
  scenes.forEach(function(scene){
    var img = scene.querySelector("img");
    var show = function(){ scene.classList.add("bk-ready"); };
    if(!img){ show(); return; }
    if(img.complete && img.naturalWidth > 0){ show(); return; }
    img.addEventListener("load", show, { once:true });
    img.addEventListener("error", show, { once:true });
    setTimeout(show, 3000); /* failsafe: never leave the book hidden */
  });
}
function initPdTilt(){
  if(!window.matchMedia("(hover:hover) and (pointer:fine)").matches) return;
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var cover = document.querySelector(".pd-3d");
  if(!cover) return;
  var book = cover.querySelector(".book3d");
  if(!book) return;
  cover.addEventListener("pointermove", function(e){
    var r = cover.getBoundingClientRect();
    if(!r.width || !r.height) return;
    var dx = ((e.clientX - r.left) / r.width) - 0.5;
    var dy = ((e.clientY - r.top) / r.height) - 0.5;
    var base = parseFloat(book.getAttribute("data-ry") || "-18");
    book.style.setProperty("--ry", (base + dx * 26).toFixed(2) + "deg");
    book.style.setProperty("--rx", (4 - dy * 16).toFixed(2) + "deg");
  });
  cover.addEventListener("pointerleave", function(){
    book.style.removeProperty("--ry");
    book.style.removeProperty("--rx");
  });
}
var shelfSel = "book1";
var SHELF = {
  book1: { lines:[["The Cost of One More Trade","₹149"]], total:149, save:"You save ₹350 vs the ₹499 regular price.", addLabel:"Add Book 1 — ₹149" },
  bundle: { lines:[["The Cost of One More Trade","₹149"],["The Price Matrix (add-on)","₹79"]], total:228, save:"You save ₹350 · exactly what the secure checkout charges.", addLabel:"Add Both Books — ₹228" }
};
function renderShelf(){
  document.querySelectorAll("[data-shelf]").forEach(function(c){
    var on = c.getAttribute("data-shelf") === shelfSel;
    c.classList.toggle("on", on);
    c.setAttribute("aria-checked", String(on));
  });
  var s = SHELF[shelfSel];
  var lines = document.getElementById("shelfLines");
  if(lines) lines.innerHTML = s.lines.map(function(l){ return '<div class="ss-line"><span>' + l[0] + '</span><span>' + l[1] + '</span></div>'; }).join("");
  var tot = document.getElementById("shelfTotal"); if(tot) tot.textContent = "₹" + s.total;
  var save = document.getElementById("shelfSave"); if(save) save.textContent = s.save;
  var addBtn = document.getElementById("shelfAddBtn"); if(addBtn) addBtn.textContent = s.addLabel;
}
function initShelf(){ if(document.getElementById("shelfLines")) renderShelf(); }
function refreshDynCart(){
  document.querySelectorAll("[data-dyn-cart]").forEach(function(el){
    if(cart.length === 0){ el.innerHTML = "Your cart is empty — pick an option and add it."; return; }
    var names = cart.map(function(id){ return PRODUCTS[id].name; }).join(" + ");
    el.innerHTML = '<strong style="color:#fff">In your cart:</strong> ' + names + ' · <strong style="color:var(--gold-light)">₹' + cartTotal() + '</strong> &nbsp;<a href="/cart" style="color:var(--gold-light);text-decoration:underline;font-weight:700">View cart</a>';
  });
}

/* ================= SAMPLE PAGE LIGHTBOX ================= */
var SAMPLE_PAGES = [
  { src:"assets/sample-revenge-cycle.webp", title:"The Revenge Cycle", meta:"Page 36 · Chapter 5 — Revenge Trading", alt:"Sample page 36 of The Cost of One More Trade — The Revenge Cycle diagram from Chapter 5, Revenge Trading" },
  { src:"assets/sample-mathematics-of-damage.webp", title:"The Mathematics of Damage", meta:"Page 58 · Chapter 9 — The Mathematics of Damage", alt:"Sample page 58 of The Cost of One More Trade — The Mathematics of Damage from Chapter 9, with a chart comparing two traders on the same strategy" },
  { src:"assets/sample-pre-trade-checklist.webp", title:"Pre-Trade Checklist", meta:"Page 102 · The Practical Workbook", alt:"Sample page 102 of The Cost of One More Trade — the Pre-Trade and Post-Trade Checklists from the Practical Workbook" }
];
var lbIdx = 0, lbZoom = 1;
function lbSetZoom(z){
  lbZoom = Math.min(2.5, Math.max(1, Math.round(z * 100) / 100));
  var img = document.getElementById("lbImg");
  if(!img) return;
  var stage = img.parentElement, lbl = document.getElementById("lbZoomLabel");
  img.style.width = (lbZoom * 100) + "%";
  img.style.maxWidth = lbZoom > 1 ? "none" : "";
  img.style.maxHeight = lbZoom > 1 ? "none" : "";
  if(stage) stage.style.maxWidth = Math.min(Math.round(window.innerWidth * 0.94), Math.round(560 * lbZoom)) + "px";
  if(lbl) lbl.textContent = Math.round(lbZoom * 100) + "%";
}
function lbRender(){
  var p = SAMPLE_PAGES[lbIdx], img = document.getElementById("lbImg"), cap = document.getElementById("lbCap");
  if(!img || !cap) return;
  img.onerror = function(){ var j = p.src.replace(/\.webp$/, ".jpg"); if(img.src.indexOf(j) === -1){ img.onerror = null; img.src = j; } };
  img.src = p.src; img.alt = p.alt;
  cap.innerHTML = "";
  cap.appendChild(document.createTextNode(p.title + " — " + (lbIdx + 1) + " / " + SAMPLE_PAGES.length));
  var s = document.createElement("span"); s.textContent = p.meta; cap.appendChild(s);
  lbSetZoom(1);
}
function openLightbox(i){
  lbIdx = i; lbRender();
  var lb = document.getElementById("pageLightbox");
  if(lb){ lb.classList.add("open"); document.body.style.overflow = "hidden"; }
}
function closeLightbox(){
  var lb = document.getElementById("pageLightbox");
  if(lb){ lb.classList.remove("open"); document.body.style.overflow = ""; }
}
function lbGo(i){ lbIdx = (i + SAMPLE_PAGES.length) % SAMPLE_PAGES.length; lbRender(); }
document.addEventListener("keydown", function(e){
  var lb = document.getElementById("pageLightbox");
  if(!lb || !lb.classList.contains("open")) return;
  if(e.key === "Escape") closeLightbox();
  else if(e.key === "ArrowRight") lbGo(lbIdx + 1);
  else if(e.key === "ArrowLeft") lbGo(lbIdx - 1);
});

/* ================= GLOBAL INTERACTIONS ================= */
document.addEventListener("click", function(e){
  /* v6: the mobile order-total bar is a shortcut to the Pay button */
  var gb = e.target.closest("[data-goto-buy]");
  if(gb){ e.preventDefault(); var bp = document.querySelector(".ck-buy .sum-cta") || document.querySelector(".ck-buy"); if(bp) bp.scrollIntoView({ behavior:"smooth", block:"center" }); return; }
  var clrSearch = e.target.closest("[data-clear-search]");
  if(clrSearch){
    catQuery = "";
    document.querySelectorAll("#shopSearch").forEach(function(i){ i.value = ""; });
    applyCatalog();
    var inp = document.getElementById("shopSearch"); if(inp) inp.focus();
    return;
  }
  var chip = e.target.closest("[data-filter]");
  if(chip){
    catFilter = chip.getAttribute("data-filter");
    document.querySelectorAll("[data-filter]").forEach(function(c){ c.classList.toggle("on", c === chip); });
    applyCatalog(); return;
  }
  var gt = e.target.closest("[data-goto]");
  if(gt){ e.preventDefault(); var gel = document.getElementById(gt.getAttribute("data-goto")); if(gel) gel.scrollIntoView({ behavior:"smooth", block:"start" }); return; }
  var spotDot = e.target.closest("[data-spot]");
  if(spotDot){ spotGo(parseInt(spotDot.getAttribute("data-spot"), 10)); restartSpotTimer(); return; }
  var spotNav = e.target.closest("[data-spotnav]");
  if(spotNav){ spotGo(spotIdx + parseInt(spotNav.getAttribute("data-spotnav"), 10)); restartSpotTimer(); return; }
  var shelfOpt = e.target.closest("[data-shelf]");
  if(shelfOpt){ shelfSel = shelfOpt.getAttribute("data-shelf"); renderShelf(); return; }
  var shelfAdd = e.target.closest("[data-shelf-add]");
  if(shelfAdd){ if(shelfSel === "bundle") addBundle(); else addToCart("book1"); return; }
  var shelfBuy = e.target.closest("[data-shelf-buy]");
  if(shelfBuy){
    if(shelfSel === "bundle"){ addToCart("book1", true); if(!inCart("book2")){ cart.push("book2"); updateCartBadge(); } }
    else addToCart("book1", true);
    navigate("/checkout"); return;
  }
  var st = e.target.closest("[data-scrollto]");
  if(st){ e.preventDefault(); var t = document.getElementById("showcase"); if(t){ t.scrollIntoView({ behavior:"smooth", block:"center" }); setTimeout(playShowcaseVideo, 650); } return; }
  var sample = e.target.closest("[data-sample]");
  if(sample){ openLightbox(parseInt(sample.getAttribute("data-sample"), 10)); return; }
  var lbBtn = e.target.closest("[data-lb]");
  if(lbBtn){
    var act = lbBtn.getAttribute("data-lb");
    if(act === "close") closeLightbox();
    else if(act === "zoomin") lbSetZoom(lbZoom + 0.25);
    else if(act === "zoomout") lbSetZoom(lbZoom - 0.25);
    else if(act === "zoomreset") lbSetZoom(1);
    else lbGo(lbIdx + (act === "next" ? 1 : -1));
    return;
  }
  if(e.target.id === "pageLightbox"){ closeLightbox(); return; }
  var pay = e.target.closest("[data-pay]");
  if(pay){ toast("Opening secure checkout…"); return; }
  var add = e.target.closest("[data-add]");
  if(add){ addToCart(add.getAttribute("data-add")); return; }
  var bundle = e.target.closest("[data-bundle]");
  if(bundle){ addBundle(); return; }
  var buy = e.target.closest("[data-buynow]");
  if(buy){ addToCart(buy.getAttribute("data-buynow"), true); navigate("/checkout"); return; }
  var rem = e.target.closest("[data-remove]");
  if(rem){ removeFromCart(rem.getAttribute("data-remove")); return; }
  var clr = e.target.closest("[data-clear]");
  if(clr){ clearCart(); toast("Cart cleared."); return; }
  var faqBtn = e.target.closest(".faqitem > button");
  if(faqBtn){
    var item = faqBtn.parentElement, ans = item.querySelector(".ans"), open = item.classList.contains("open");
    /* single-open accordion: opening one question closes all the others */
    document.querySelectorAll(".faqitem.open").forEach(function(other){
      if(other === item) return;
      other.classList.remove("open");
      var ob = other.querySelector(":scope > button"), oa = other.querySelector(".ans");
      if(ob) ob.setAttribute("aria-expanded", "false");
      if(oa) oa.style.maxHeight = "0px";
    });
    item.classList.toggle("open", !open);
    faqBtn.setAttribute("aria-expanded", String(!open));
    ans.style.maxHeight = !open ? ans.scrollHeight + "px" : "0px";
    return;
  }
});
document.addEventListener("submit", function(e){
  if(e.target.id === "nfSearchForm"){
    e.preventDefault();
    var nfEl = document.getElementById("nfSearch");
    var nq = nfEl ? nfEl.value.trim() : "";
    pendingSearch = nq;
    if(currentRoute() === "shop"){ pendingSearch = ""; var si2 = document.getElementById("shopSearch"); if(si2){ si2.value = nq; catQuery = nq.toLowerCase(); applyCatalog(); } }
    else navigate("/shop");
    return;
  }
  if(e.target.id === "contactForm"){
    e.preventDefault();
    var cfN = document.getElementById("cfName"), cfE = document.getElementById("cfEmail"), cfM = document.getElementById("cfMsg");
    var name = cfN ? cfN.value.trim() : "";
    var email = cfE ? cfE.value.trim() : "";
    var msg = cfM ? cfM.value.trim() : "";
    var body = encodeURIComponent(msg + "\n\n— " + name + (email ? " (" + email + ")" : ""));
    window.location.href = "mailto:hi@vinfayz.xyz?subject=" + encodeURIComponent("Message from " + name + " — VINFAYZ website") + "&body=" + body;
    toast("Opening your email app — your message is addressed to hi@vinfayz.xyz.");
  }
});
document.addEventListener("input", function(e){
  if(e.target.id === "faqSearch"){
    var fq = e.target.value.trim().toLowerCase(), shown = 0;
    document.querySelectorAll("#faqList .faqitem").forEach(function(it){
      var hit = !fq || it.textContent.toLowerCase().indexOf(fq) !== -1;
      it.style.display = hit ? "" : "none";
      if(hit) shown++;
    });
    var fe = document.getElementById("faqEmpty"); if(fe) fe.style.display = shown ? "none" : "block";
    var fc = document.getElementById("faqCount"); if(fc) fc.textContent = fq ? (shown + (shown === 1 ? " question" : " questions") + " for “" + e.target.value.trim() + "”") : "";
    return;
  }
  if(e.target.id === "shopSearch"){ catQuery = e.target.value.trim().toLowerCase(); applyCatalog(); }
});
/* ================= BOOT — RENDER FIRST =================
   The store renders BEFORE any of the optional UI wiring below
   (burger menu, mobile buy bar, magnetic hover, smooth scroll).
   Every element lookup in that wiring is null-guarded, so a
   missing decorative element is skipped silently and can never
   throw, abort the script, and leave #app blank on refresh. */
normalizeLegacyHash();
render();

/* ================= OPTIONAL UI WIRING (all guarded) ================= */
/* ================= FREE-SAMPLE LEAD FORMS (hero / footer / popup) ==========
   One delegated submit handler for every <form class="leadform">.
   Posts {email, source} to api/lead.php, which saves the signup and
   emails the real free-sample PDF. The form never promises a download
   that does not exist — the PDF is a real file in assets/. */
document.addEventListener("submit", function(e){
  var f = e.target && e.target.closest ? e.target.closest("form.leadform") : null;
  if(!f) return;
  e.preventDefault();
  var input = f.querySelector('input[type="email"]');
  var status = f.querySelector(".lead-status");
  var btn = f.querySelector('button[type="submit"]');
  var email = input ? input.value.trim() : "";
  function say(msg, ok){ if(status){ status.textContent = msg; status.className = "lead-status" + (ok ? " ok" : " err"); } }
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ say("Please enter a valid email address.", false); if(input) input.focus(); return; }
  if(btn) btn.disabled = true;
  say("Sending your sample…", false);
  fetch("api/lead.php", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({email:email, source:f.getAttribute("data-source") || "website"})})
  .then(function(r){ return r.json().then(function(j){ if(!r.ok) throw new Error((j && j.error) || "Could not send the sample. Please try again later."); return j; }); })
  .then(function(){
    say("Done — your free sample is on its way to " + email + ". Check your inbox (and spam folder).", true);
    if(input) input.value = "";
    try{ sessionStorage.setItem("vinfayz_lead_done", "1"); }catch(err){}
    hideLeadPopup();
  })
  .catch(function(err){ say(err && err.message ? err.message : "Could not send the sample. Please try again later.", false); })
  .finally(function(){ if(btn) btn.disabled = false; });
});
/* ---- Exit-intent popup: shows the free-sample form once per session,
   only on desktop (fine pointer + wide viewport), when the mouse
   leaves the top of the viewport. Never on mobile, never twice. ---- */
var leadPopupShown = false;
function hideLeadPopup(){
  var p = document.getElementById("leadPopup");
  if(p) p.classList.remove("open");
}
function showLeadPopup(){
  return; /* Exit-intent popup DISABLED 2026-11-20 — user asked for no popup. The hero + footer lead forms still work. */
  if(leadPopupShown) return;
  try{ if(sessionStorage.getItem("vinfayz_lead_done") === "1") return; }catch(err){}
  try{ if(sessionStorage.getItem("vinfayz_lead_popup") === "1") return; }catch(err){}
  if(!window.matchMedia("(hover:hover) and (pointer:fine)").matches) return;
  if(window.innerWidth < 900) return;
  var p = document.getElementById("leadPopup");
  if(!p) return;
  leadPopupShown = true;
  try{ sessionStorage.setItem("vinfayz_lead_popup", "1"); }catch(err){}
  p.classList.add("open");
}
document.addEventListener("mouseout", function(e){
  if(!e.relatedTarget && e.clientY <= 8) showLeadPopup();
});
(function(){
  var p = document.getElementById("leadPopup");
  if(!p) return;
  var x = p.querySelector(".lead-popup-x");
  if(x) x.addEventListener("click", hideLeadPopup);
  p.addEventListener("click", function(e){ if(e.target === p) hideLeadPopup(); });
  document.addEventListener("keydown", function(e){ if(e.key === "Escape") hideLeadPopup(); });
})();
function closeMobileMenu(){
  var m = document.getElementById("mobileMenu"); if(m) m.classList.remove("open");
  var b = document.getElementById("burgerBtn"); if(b) b.setAttribute("aria-expanded","false");
  document.body.style.overflow = "";
}
var burgerBtn = document.getElementById("burgerBtn");
if(burgerBtn) burgerBtn.addEventListener("click", function(){
  var m = document.getElementById("mobileMenu");
  if(!m) return;
  var open = m.classList.toggle("open");
  burgerBtn.setAttribute("aria-expanded", String(open));
  document.body.style.overflow = open ? "hidden" : "";
});
var mobileCloseBtn = document.getElementById("mobileClose");
if(mobileCloseBtn) mobileCloseBtn.addEventListener("click", closeMobileMenu);
document.querySelectorAll("#mobileMenu a").forEach(function(a){ a.addEventListener("click", closeMobileMenu); });
window.addEventListener("scroll", function(){
  var hdr = document.getElementById("siteHeader");
  if(hdr) hdr.classList.toggle("scrolled", window.scrollY > 24);
  var h = document.documentElement;
  var max = h.scrollHeight - h.clientHeight;
  var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
  var bar = document.getElementById("progressBar");
  if(bar) bar.style.width = pct + "%";
  updateMobileBar();
}, { passive:true });
/* Sticky "Buy now" bar on mobile product pages (Book 1, Book 2,
   Bundle). The price/label follow the page the visitor is on. */
var MB_INFO = {
  "product/cost-of-one-more-trade": {label:"Get the eBook →", price:"₹149", was:"₹499", note:"70% OFF · Save ₹350", add:"book1"},
  "product/price-matrix": {label:"Add with Book 1 →", price:"₹228", was:"", note:"Both books · ₹79 add-on", add:"book2"},
  "product/bundle": {label:"Get Both Books →", price:"₹228", was:"", note:"Both books · Save ₹350", add:"bundle"},
  "product/vinfayz-life-os": {label:"Get LIFE OS →", price:"₹199", was:"₹799", note:"75% OFF · Save ₹600", add:"lifeos"}
};
function mobileBarRouteOK(){
  return !!MB_INFO[currentRoute()];
}
function updateMobileBar(){
  var el = document.getElementById("mobileBuyBar");
  if(!el) return;
  var info = MB_INFO[currentRoute()];
  if(info){
    var pr = el.querySelector(".mb-price");
    if(pr){
      var sm = pr.querySelector("small"); if(sm) sm.textContent = info.note;
      var b = pr.querySelector("b"); if(b) b.textContent = info.price;
      var sEl = pr.querySelector("s"); if(sEl) sEl.textContent = info.was;
    }
    var btn = document.getElementById("mbAddBtn");
    if(btn) btn.textContent = info.label;
  }
  var ok = mobileBarRouteOK() && window.scrollY > 480 && window.innerWidth <= 820;
  el.classList.toggle("show", ok);
  document.body.classList.toggle("has-mb", mobileBarRouteOK() && window.innerWidth <= 820);
}
var mbAddBtn = document.getElementById("mbAddBtn");
if(mbAddBtn) mbAddBtn.addEventListener("click", function(){
  var info = MB_INFO[currentRoute()];
  if(!info) return;
  if(info.add === "bundle"){ addBundle(); }
  else { addToCart(info.add); }
});
window.addEventListener("resize", updateMobileBar);

/* ================= MOBILE BOTTOM NAV (all guarded) =================
   Static shell markup (#mobileBottomNav); this wiring only adds
   behaviour. Every lookup is null-guarded and the active state is
   refreshed from render() on every route change, so a missing
   bottom-nav element is skipped silently and can never blank
   the page. */
function updateBottomNav(){
  var nav = document.getElementById("mobileBottomNav");
  if(!nav) return;
  var r = currentRoute();
  var key = r === "" ? "home" : r;
  if(r.indexOf("product/") === 0) key = "shop";
  nav.querySelectorAll("[data-mbn]").forEach(function(a){
    a.classList.toggle("active", a.getAttribute("data-mbn") === key);
  });
}
function mbnScrollToShowcase(){
  var tries = 0;
  (function attempt(){
    var t = document.getElementById("showcase");
    if(t){
      t.scrollIntoView({ behavior:"smooth", block:"center" });
      setTimeout(function(){ if(typeof playShowcaseVideo === "function") playShowcaseVideo(); }, 650);
      return;
    }
    tries++;
    if(tries < 20) setTimeout(attempt, 120);
  })();
}
var mbnPlayBtn = document.getElementById("mbnPlay");
if(mbnPlayBtn) mbnPlayBtn.addEventListener("click", function(){
  if(currentRoute() === ""){ mbnScrollToShowcase(); return; }
  navigate("/");
  mbnScrollToShowcase();
});
var mbnSearchBtn = document.getElementById("mbnSearch");
if(mbnSearchBtn) mbnSearchBtn.addEventListener("click", function(){
  function focusSearch(){
    var inp = document.getElementById("shopSearch");
    if(!inp) return false;
    inp.scrollIntoView({ behavior:"smooth", block:"center" });
    inp.focus();
    return true;
  }
  if(currentRoute() === "shop"){ focusSearch(); return; }
  navigate("/shop");
  var tries = 0;
  (function attempt(){
    if(focusSearch()) return;
    tries++;
    if(tries < 20) setTimeout(attempt, 120);
  })();
});
updateBottomNav();

/* ================= SMART FAQ CHAT (all guarded) =================
   Static FAQ widget: answers ONLY from the verified VINFAYZ facts
   below — never invents a price, a promise or trading advice, and
   never gives trading advice. The markup is static shell HTML
   (#chatFab / #chatPanel); this wiring runs after the BOOT render
   above and every lookup is null-guarded, so a missing chat
   element is skipped silently and can never blank the page.
   Order lookup: a buyer who paid can paste their order ID (VZ…)
   plus the email they paid with — the chat checks it against
   api/order-lookup.php and shows the download links. */
(function(){
  var fab = document.getElementById("chatFab");
  var panel = document.getElementById("chatPanel");
  var msgs = document.getElementById("chatMsgs");
  var form = document.getElementById("chatForm");
  var input = document.getElementById("chatInput");
  var closeBtn = document.getElementById("chatClose");
  var chipsBox = document.getElementById("chatChips");
  if(!fab || !panel || !msgs || !form || !input) return;
  var greeted = false;
  var pendingLookup = null; /* {order: string|null} — waiting for the other half */

  var ANSWERS = {
    greeting: "Hello! Welcome to VINFAYZ. Ask me about our eBooks, the VINFAYZ LIFE OS Notion template, prices, delivery or refunds — or tap one of the questions below.",
    lifeos: "VINFAYZ LIFE OS — The Ultimate Personal Productivity System — is a premium all-in-one Notion template: 18 connected databases, 23 ready templates and 16 charts — a Command Center with one-click buttons (+ Task, + Expense, + Note, Start my day), a Priority Matrix, Build vs Quit habit streaks, a Finance Hub with budgets in ₹, savings rings and account balances, plus goals, learning, journal and more. Launch price ₹199 (regular ₹799, 75% OFF). It works with free Notion — no paid plan needed.",
    lifeosPlan: "No — VINFAYZ LIFE OS works with a free Notion account, on desktop, the web and the Notion mobile app. You do not need a paid Notion plan.",
    lifeosDelivery: "VINFAYZ LIFE OS is delivered as a Notion link, not a file. Right after payment, the thank-you page shows a “Get your template” button, and the same button is in your confirmation email. Open it, click Duplicate at the top right, and choose your Notion workspace. Tip: log in to Notion first — a free account is fine.",
    price: "The Cost of One More Trade is ₹149 (regular ₹499, struck through — 70% OFF, you save ₹350). The Price Matrix is a ₹79 add-on with it, so both books together cost ₹228. VINFAYZ LIFE OS, our Notion template, is ₹199 (regular ₹799 — 75% OFF) and can be bought alone or with the books.",
    priceMatrix: "The Price Matrix is a 98-page PDF eBook on candlestick patterns (30 patterns), price action and market behaviour. It costs ₹79 only as an add-on with The Cost of One More Trade (₹228 combined) — it is not sold separately yet, and no standalone price is set.",
    book1: "The Cost of One More Trade is a 114-page PDF eBook in English on trading psychology — overtrading, revenge trading, FOMO and emotional decisions. It has 15 chapters in 5 parts, plus a 30-Day Discipline Challenge and a Practical Workbook. Price: ₹149 (regular ₹499).",
    contents: "Inside The Cost of One More Trade (114 pages, 15 chapters in 5 parts): the psychology of overtrading, the revenge-trading cycle, FOMO, the mathematics of damage, pre-trade checklists, a 30-Day Discipline Challenge and a Practical Workbook with journaling pages. The Price Matrix (98 pages) covers 30 candlestick patterns, 6 case studies, a mistake file and a 25-question test with an answer key.",
    buy: "Add the book to your cart, then go to checkout — you pay in a secure Razorpay window (UPI, cards, net banking and wallets), and the book appears on screen and in your email. All prices are in Indian rupees (INR).",
    razorpay: "We accept UPI, credit and debit cards, net banking and wallets — all through Razorpay's secure payment window. This website never sees or stores your card details. Prices are in Indian rupees (INR): The Cost of One More Trade ₹149, The Price Matrix ₹79 add-on, both together ₹228.",
    delivery: "After payment, the thank-you page shows a Download button for your PDF, and a copy is also emailed to the address you entered at checkout. For VINFAYZ LIFE OS you get a “Get your template” button instead — open it and click Duplicate. Please check your inbox and your spam folder.",
    refund: "Where a refund is approved under our Refund Policy — for example a duplicate charge, or a file that was not delivered and cannot be delivered after you contact support — it is returned to your original payment method through our payment provider, Razorpay, in line with its processing timelines. See the full Refund Policy in the footer.",
    contact: "For help, tap “Message our team” below and we will reply to your email — or email us directly at hi@vinfayz.xyz. You can also browse the FAQ page from the menu at the top.",
    profit: "Our books are educational content about trading psychology and price behaviour. No profit or trading result is promised, and no book promises anyone will make money.",
    orderAsk: "Sure — paste your order ID (it starts with VZ and is in your delivery email) and the email address you paid with, and I will look up your order.",
    orderNeedEmail: "Got it — now please send the email address you used at checkout, so I can match it to that order.",
    orderNeedId: "Please paste your order ID (it starts with VZ and is in your delivery email).",
    orderFail: "I could not find a paid order with that order ID and email. Please check the order ID (it starts with VZ, in your delivery email) and the email you used at checkout — or email hi@vinfayz.xyz and we will resend your eBook.",
    fallback: "I can only answer questions about VINFAYZ products, prices, delivery and refunds, so I don't have an answer for that one. Please email hi@vinfayz.xyz or see the FAQ page for more help."
  };
  var DEFAULT_CHIPS = ["What is the price?","How do I get the PDF after paying?","What is VINFAYZ LIFE OS?","What is The Price Matrix?","How do I buy?","What is the refund policy?","How do I contact support?"];
  var FOLLOW = {
    price: ["How do I buy?","What is VINFAYZ LIFE OS?","What is the refund policy?"],
    lifeos: ["How do I get LIFE OS after paying?","Do I need Notion paid?","How do I buy?"],
    lifeosDelivery: ["What is VINFAYZ LIFE OS?","How do I buy?","How do I contact support?"],
    lifeosPlan: ["What is VINFAYZ LIFE OS?","How do I get LIFE OS after paying?","How do I buy?"],
    priceMatrix: ["How do I buy?","What is the price?","What is inside the book?"],
    book1: ["What is the price?","How do I buy?","What is inside the book?"],
    contents: ["What is the price?","How do I buy?","What is The Price Matrix?"],
    buy: ["What is the price?","How do I get the PDF after paying?","What is the refund policy?"],
    razorpay: ["How do I buy?","What is the price?","What is the refund policy?"],
    delivery: ["How do I contact support?","What is the refund policy?","How do I buy?"],
    refund: ["How do I contact support?","What is the price?"],
    contact: ["What is the price?","How do I buy?"],
    fallback: ["What is the price?","How do I buy?","How do I contact support?"]
  };
  var INTENTS = [
    {key:"priceMatrix", words:["price matrix","pricematrix"], w:3},
    {key:"lifeos", words:["life os","lifeos","notion","template","templates","habit tracker","budget tracker","planner","workspace"], w:3},
    {key:"contents", words:["inside","contents","chapter","workbook","challenge","30 day","what is inside","whats inside","pages","language","english"], w:2},
    {key:"refund", words:["refund","money back","return","duplicate","charged twice"], w:3},
    {key:"razorpay", words:["upi","razorpay","payment method","how to pay","pay with","netbanking","net banking","wallet","credit card","debit card"], w:2},
    {key:"buy", words:["buy","purchase","checkout","check out","pay","payment","order","how do i buy","how to buy"], w:2},
    {key:"delivery", words:["pdf","download","deliver","delivery","receive","not received","didnt get","did not get","email"], w:2},
    {key:"price", words:["price","cost","how much","149","499","228","79","discount","offer","70"], w:2},
    {key:"book1", words:["cost of one more trade","book 1","first book","overtrading","revenge","fomo","psychology"], w:2},
    {key:"contact", words:["contact","support","help","talk","speak"], w:2},
    {key:"greeting", words:["hello","hi","hey","namaste","namaskar"], w:1}
  ];
  var OID_RE = /\bVZ\d{12}[0-9a-f]{6}\b/i;
  var EMAIL_RE = /[^\s@]+@[^\s@]+\.[^\s@]+/;
  var ORDERISH_RE = /my order|track|order status|where.*my.*(order|book)|download again|i paid|paid but|payment done/;

  function norm(raw){
    return " " + String(raw || "").toLowerCase().replace(/['\u2019]/g,"").replace(/\u20B9/g,"").replace(/[^a-z0-9]+/g," ").replace(/\s+/g," ").replace(/^\s+|\s+$/g,"") + " ";
  }
  function escHtml(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
  function escAttr(s){return escHtml(s).replace(/'/g,"&#39;");}

  /* Trading-advice guard — MUST stay before every other matcher.
     The bot never gives trading advice; a trading-advice question
     must never be answered with checkout instructions: it gets the
     plain no-answer fallback instead. */
  function isTradingAdvice(t){
    if(/ which stock | which share | which trade | should i buy | should i sell | stock tip | trading tip | buy today | sell today /.test(t)) return true;
    if(/ signals? /.test(t)) return true;
    if(/( stock | shares | nifty | sensex )/.test(t) && /( buy | sell )/.test(t)) return true;
    if(/( buy | sell )/.test(t) && /( stock | shares )/.test(t)) return true;
    if(/ recommend\w* /.test(t) && /( stock | shares | trade | trading | market | invest\w* | nifty | sensex | crypto | forex | options? | futures? )/.test(t)) return true;
    return false;
  }
  function scoreIntent(t){
    var best=null, bestScore=0, i, j, s;
    for(i=0;i<INTENTS.length;i++){
      s=0;
      for(j=0;j<INTENTS[i].words.length;j++){
        if(t.indexOf(" "+INTENTS[i].words[j]+" ")!==-1) s+=INTENTS[i].w;
      }
      if(s>bestScore){bestScore=s;best=INTENTS[i].key;}
    }
    return bestScore>0?best:null;
  }
  function faqAnswer(raw){
    var t = norm(raw);
    if(isTradingAdvice(t)) return "fallback";
    if(/ price matrix | pricematrix /.test(t)) return "priceMatrix";
    if(/ profit | guarantee | guaranteed | make money | earn money | get rich /.test(t)) return "profit";
    if(/ life os | lifeos | notion | template | templates /.test(t)){
      if(/ get | receive | deliver | delivery | duplicate | link | access | after pay | after paying | download | email | paid | free | plan /.test(t)) return /( free | paid | plan )/.test(t) && !/( get | receive | deliver | delivery | duplicate | link | access | download | email )/.test(t) ? "lifeosPlan" : "lifeosDelivery";
      return "lifeos";
    }
    var intent = scoreIntent(t);
    if(intent) return intent;
    return "fallback";
  }
  function addMsg(text, who){
    var d = document.createElement("div");
    d.className = "chat-msg " + who;
    d.textContent = text;
    msgs.appendChild(d);
    msgs.scrollTop = msgs.scrollHeight;
  }
  function addHtml(html, who){
    var d = document.createElement("div");
    d.className = "chat-msg " + who;
    d.innerHTML = html;
    msgs.appendChild(d);
    msgs.scrollTop = msgs.scrollHeight;
  }
  function showTyping(){
    var tp = document.createElement("div");
    tp.className = "chat-msg bot typing";
    tp.innerHTML = "<i></i><i></i><i></i>";
    msgs.appendChild(tp);
    msgs.scrollTop = msgs.scrollHeight;
    return tp;
  }
  function hideTyping(tp){ if(tp && tp.parentNode) tp.parentNode.removeChild(tp); }
  function reply(text){
    var tp = showTyping();
    setTimeout(function(){ hideTyping(tp); addMsg(text, "bot"); }, 500);
  }
  function setChips(list){
    if(!chipsBox) return;
    var arr = list || DEFAULT_CHIPS;
    chipsBox.innerHTML = arr.map(function(q){
      return '<button class="chat-chip" type="button" data-q="' + escAttr(q) + '">' + escHtml(q) + '</button>';
    }).join("");
  }
  function lookupOrder(order, email){
    var tp = showTyping();
    fetch("api/order-lookup.php", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({order:order, email:email})})
    .then(function(r){ return r.json().then(function(j){ if(!r.ok) throw new Error(j.error || "not found"); return j; }); })
    .then(function(j){
      hideTyping(tp);
      var links = j.downloads.map(function(d){
        return '<a href="' + escAttr(d.url) + '" target="_blank" rel="noopener">' + (d.type === "notion" ? "Get your template — " : "Download ") + escHtml(d.name) + '</a>';
      }).join(" &middot; ");
      addHtml("Your order <b>" + escHtml(j.order) + "</b> is paid. Your link" + (j.downloads.length > 1 ? "s" : "") + ": " + links + ". A copy was also emailed to " + escHtml(j.email) + ".", "bot");
      setChips(["What is the refund policy?","How do I contact support?"]);
    })
    .catch(function(){
      hideTyping(tp);
      addMsg(ANSWERS.orderFail, "bot");
      setChips(["How do I contact support?","What is the refund policy?"]);
    });
  }
  function ask(text){
    var q = String(text || "").trim();
    if(!q) return;
    addMsg(q, "user");
    var t = norm(q);
    if(isTradingAdvice(t)){ reply(ANSWERS.fallback); setChips(FOLLOW.fallback); return; }
    var oid = (q.match(OID_RE) || [])[0] || null;
    var em = (q.match(EMAIL_RE) || [])[0] || null;
    var orderish = ORDERISH_RE.test(q.toLowerCase());
    if(pendingLookup){
      if(oid) pendingLookup.order = oid;
      if(em){
        var o = pendingLookup.order; pendingLookup = null;
        if(o) return lookupOrder(o, em);
        reply(ANSWERS.orderNeedId); setChips(["How do I contact support?"]); return;
      }
      if(oid){ reply(ANSWERS.orderNeedEmail); return; }
      if(orderish){ reply(pendingLookup.order ? ANSWERS.orderNeedEmail : ANSWERS.orderAsk); return; }
      pendingLookup = null; /* user moved on — answer normally */
    } else if(oid || orderish){
      pendingLookup = {order: oid};
      if(oid && em){ pendingLookup = null; return lookupOrder(oid, em); }
      if(oid){ reply(ANSWERS.orderNeedEmail); return; }
      reply(ANSWERS.orderAsk); return;
    }
    var key = faqAnswer(q);
    reply(ANSWERS[key]);
    setChips(FOLLOW[key] || DEFAULT_CHIPS);
  }
  var chatOpen = false;
  function openChat(){
    if(chatOpen) return;
    chatOpen = true;
    panel.hidden = false;
    fab.classList.add("chat-open");
    fab.setAttribute("aria-expanded", "true");
    /* MacBook-style spring: the panel must be visible (un-hidden) before
       the .open class is added, so the scale/fade transition can run. */
    requestAnimationFrame(function(){ panel.classList.add("open"); });
    if(!greeted){
      greeted = true;
      addMsg(ANSWERS.greeting, "bot");
    }
    checkWhatsApp();
    if(input) input.focus();
  }
  function closeChat(){
    if(!chatOpen) return;
    chatOpen = false;
    /* shrink + fade first; hide only after the transition finishes (320ms) */
    panel.classList.remove("open");
    fab.classList.remove("chat-open");
    fab.setAttribute("aria-expanded", "false");
    setTimeout(function(){ panel.hidden = true; }, 300);
  }
  function isOpen(){ return chatOpen; }

  fab.addEventListener("click", function(){
    if(isOpen()) closeChat(); else openChat();
  });
  if(closeBtn) closeBtn.addEventListener("click", closeChat);
  form.addEventListener("submit", function(e){
    e.preventDefault();
    ask(input.value);
    input.value = "";
    input.focus();
  });
  if(chipsBox) chipsBox.addEventListener("click", function(e){
    var chip = e.target && e.target.closest ? e.target.closest("[data-q]") : null;
    if(chip) ask(chip.getAttribute("data-q"));
  });
  /* ---- "Message our team" support form (v9.1) ----
     Inline form inside the panel: posts JSON to api/support.php,
     which saves the message and emails it to the team. This wiring
     never touches the FAQ answers above — chips, bot replies and
     the trading-advice guard are unchanged. */
  var supBtn = document.getElementById("chatSupportBtn");
  var supForm = document.getElementById("chatSupportForm");
  var supStatus = document.getElementById("chatSupportStatus");
  var supCancel = document.getElementById("chatSupportCancel");
  var supSend = document.getElementById("chatSupportSend");
  var supName = document.getElementById("chatSupportName");
  var supEmail = document.getElementById("chatSupportEmail");
  var supMsg = document.getElementById("chatSupportMsg");
  var supHp = document.getElementById("chatSupportHp");
  var waBtn = document.getElementById("chatWaBtn");
  var waChecked = false;
  function setSupStatus(text, kind){
    if(!supStatus) return;
    supStatus.textContent = text || "";
    supStatus.className = "chat-support-status" + (kind ? " " + kind : "");
    /* keep an error visible even if the form is scrolled */
    if(kind === "err" && text && supStatus.scrollIntoView) supStatus.scrollIntoView({block:"nearest"});
  }
  function toggleSupForm(show){
    if(!supForm) return;
    supForm.hidden = !show;
    /* hide the quick-reply chips while the form is open, so the whole
       form (name, email, message, Send) fits without nested scrolling */
    if(chipsBox) chipsBox.hidden = show;
    if(show){ setSupStatus(""); if(supName) supName.focus(); }
    if(supBtn) supBtn.setAttribute("aria-expanded", show ? "true" : "false");
  }
  /* WhatsApp button: shown only when a number is configured on the
     server. Fetched once, the first time the panel opens. */
  function checkWhatsApp(){
    if(waChecked || !waBtn) return;
    waChecked = true;
    fetch("api/support.php", {method:"GET", headers:{"Accept":"application/json"}})
    .then(function(r){ return r.json(); })
    .then(function(j){
      var n = String((j && j.whatsapp) || "").replace(/\D/g, "");
      if(!n) return;
      waBtn.href = "https://wa.me/" + n + "?text=" + encodeURIComponent("Hello VINFAYZ, I need help with my order.");
      waBtn.hidden = false;
      /* Floating WhatsApp button (bottom-left) — same number, same
         rule: it stays hidden until a number is configured. */
      var waFloat = document.getElementById("waFloat");
      if(waFloat){ waFloat.href = waBtn.href; waFloat.hidden = false; }
    })
    .catch(function(){ /* WhatsApp stays hidden — the form still works */ });
  }
  if(supBtn) supBtn.addEventListener("click", function(){
    if(!supForm) return;
    toggleSupForm(supForm.hidden);
  });
  if(supCancel) supCancel.addEventListener("click", function(){ toggleSupForm(false); });
  if(supForm) supForm.addEventListener("submit", function(e){
    e.preventDefault();
    var name = supName ? supName.value.trim() : "";
    var email = supEmail ? supEmail.value.trim() : "";
    var message = supMsg ? supMsg.value.trim() : "";
    if(name.length < 2){ setSupStatus("Please enter your name.", "err"); if(supName) supName.focus(); return; }
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ setSupStatus("Please enter a valid email address.", "err"); if(supEmail) supEmail.focus(); return; }
    if(message.length < 10){ setSupStatus("Please write a little more (at least 10 characters).", "err"); if(supMsg) supMsg.focus(); return; }
    if(supSend) supSend.disabled = true;
    setSupStatus("Sending…", "");
    fetch("api/support.php", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({name:name, email:email, message:message, website: supHp ? supHp.value : ""})})
    .then(function(r){ return r.json().then(function(j){ if(!r.ok) throw new Error((j && j.error) || "Could not send your message. Please try again later."); return j; }); })
    .then(function(){
      toggleSupForm(false);
      supForm.reset();
      addMsg("Thanks, " + name + " — your message is sent. We will reply to " + email + " as soon as we can.", "bot");
      setChips(["What is the refund policy?","How do I buy?"]);
    })
    .catch(function(err){
      setSupStatus(err && err.message ? err.message : "Could not send your message. Please try again later.", "err");
    })
    .finally(function(){ if(supSend) supSend.disabled = false; });
  });
  /* tapping anywhere outside the panel (and not on the button) closes it.
     Use composedPath() as well as contains(): a click on a quick-reply
     chip replaces the chips (setChips) while the event is still bubbling,
     which detaches the clicked chip from the panel — panel.contains()
     would then wrongly read false and close the panel. The event path
     is fixed at dispatch, so it still lists the panel. */
  document.addEventListener("click", function(e){
    if(!isOpen()) return;
    var path = (e.composedPath && e.composedPath()) || [];
    for(var i = 0; i < path.length; i++){
      if(path[i] === panel || path[i] === fab) return;
    }
    if(panel.contains(e.target) || fab.contains(e.target)) return;
    closeChat();
  });
  document.addEventListener("keydown", function(e){
    if(e.key === "Escape" && isOpen()) closeChat();
  });
})();

/* smooth scroll (Lenis) + GSAP registration, with graceful fallback.
   The CDN scripts are deferred, so they may load after this runs —
   retry once on window load so smooth scroll still activates. */
var smoothInitDone = false;
function initSmooth(){
  if(smoothInitDone) return;
  try{
    if(window.Lenis && !window.matchMedia("(prefers-reduced-motion: reduce)").matches){
      var lenis = new Lenis({ duration: 1.05, smoothWheel: true });
      function raf(time){ lenis.raf(time); requestAnimationFrame(raf); }
      requestAnimationFrame(raf);
      window.scrollTo = function(){ lenis.scrollTo(0, { immediate:true }); };
      smoothInitDone = true;
    }
    if(window.gsap && window.ScrollTrigger){ gsap.registerPlugin(ScrollTrigger); }
  }catch(err){ /* native scrolling remains fully functional */ }
}
initSmooth();
window.addEventListener("load", initSmooth);

/* premium opening intro — the store already rendered at BOOT above,
   so the intro can never block or blank the page content */
(function(){
  var loader = document.getElementById("loader");
  if(!loader){ document.body.classList.remove("intro-lock"); return; }
  var fill = document.getElementById("introFill");
  var pctEl = document.getElementById("introPct");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finished = false, pageLoaded = false, start = Date.now();
  var MIN_SHOW = reduce ? 40 : 500;
  function finishIntro(){
    if(finished) return;
    finished = true;
    try{ sessionStorage.setItem("vinfayz_intro_seen", "1"); }catch(e){}
    if(fill) fill.style.transform = "scaleX(1)";
    if(pctEl) pctEl.textContent = "100%";
    setTimeout(function(){
      loader.classList.add("done");
      document.body.classList.remove("intro-lock");
      /* the curtain has lifted — tell the hero entrance to play now */
      try{ window.dispatchEvent(new Event("vinfayz:intro-done")); }catch(e){}
      setTimeout(function(){ loader.classList.add("gone"); if(loader.parentNode) loader.parentNode.removeChild(loader); }, 350);
    }, reduce ? 0 : 40);
  }
  function maybeFinish(){
    if(finished || !pageLoaded) return;
    var wait = MIN_SHOW - (Date.now() - start);
    if(wait <= 0) finishIntro();
    else setTimeout(maybeFinish, wait + 10);
  }
  /* progress counter: eases to 90%, completes once the page has loaded */
  (function tick(){
    if(finished) return;
    var elapsed = Date.now() - start;
    var raw = Math.min(elapsed / 450, 1);
    var eased = 1 - Math.pow(1 - raw, 3);
    var pct = Math.round(eased * (pageLoaded ? 100 : 90));
    if(fill) fill.style.transform = "scaleX(" + (pct / 100) + ")";
    if(pctEl){ var t = pct + "%"; if(pctEl.textContent !== t) pctEl.textContent = t; }
    if(pageLoaded && pct >= 100){ maybeFinish(); return; }
    requestAnimationFrame(tick);
  })();
  if(document.readyState === "complete"){ pageLoaded = true; maybeFinish(); }
  window.addEventListener("load", function(){ pageLoaded = true; maybeFinish(); });
  loader.addEventListener("click", finishIntro);
  var skip = document.getElementById("introSkip");
  if(skip) skip.addEventListener("click", function(e){ e.stopPropagation(); finishIntro(); });
  setTimeout(finishIntro, 1200); /* absolute failsafe — the intro never traps the page */
})();
/* ================= ULTRA PREMIUM AMBIENCE =================
   A soft gold/violet light that follows the cursor, and a
   spotlight highlight that tracks the mouse across premium
   cards. Desktop fine pointers only; fully disabled for
   reduced-motion users. Purely decorative — no behaviour,
   price or checkout logic lives here. */
(function(){
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(pointer: fine)").matches;
  if(!fine || reduce) return;
  /* ambient light follower */
  var glow = document.createElement("div");
  glow.setAttribute("aria-hidden", "true");
  glow.style.cssText = "position:fixed;top:0;left:0;width:640px;height:640px;margin:-320px 0 0 -320px;border-radius:50%;pointer-events:none;z-index:1;background:radial-gradient(circle,rgba(212,175,55,.10),rgba(139,92,246,.05) 45%,transparent 68%);opacity:0;transition:opacity .6s ease;will-change:transform";
  document.body.appendChild(glow);
  var gx = -9999, gy = -9999, tx = -9999, ty = -9999, shown = false;
  document.addEventListener("mousemove", function(e){
    tx = e.clientX; ty = e.clientY;
    if(!shown){ shown = true; gx = tx; gy = ty; glow.style.opacity = "1"; }
    /* card spotlight tracking */
    var card = e.target && e.target.closest ? e.target.closest(".pcard,.feat,.catcard,.reviewcard,.optcard") : null;
    var lit = document.querySelectorAll(".ultra-lit");
    for(var i = 0; i < lit.length; i++){ if(lit[i] !== card) lit[i].classList.remove("ultra-lit"); }
    if(card){
      var r = card.getBoundingClientRect();
      if(r.width > 0 && r.height > 0){
        card.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100) + "%");
        card.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100) + "%");
        card.classList.add("ultra-lit");
      }
    }
  }, { passive:true });
  document.addEventListener("mouseleave", function(){ shown = false; glow.style.opacity = "0"; });
  (function loop(){
    gx += (tx - gx) * .06; gy += (ty - gy) * .06;
    glow.style.transform = "translate(" + gx + "px," + gy + "px)";
    requestAnimationFrame(loop);
  })();
})();
