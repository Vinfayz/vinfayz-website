/* VINFAYZ checkout (Razorpay + PayPal only). Collects first name + email only, offers Razorpay (INR, buyers in India — recommended) or PayPal (USD, international buyers), then shows the books / the LIFE OS template button on return.
   v11: adds VINFAYZ LIFE OS (id "lifeos", Notion template). Its buyer link is never in this file — the server returns a one-order token URL
   (api/download.php?t=…) only after a verified payment, and that URL redirects to the Notion Duplicate page. */
(function(){
'use strict';
var CK='vinfayz_cart_v1',P={book1:{n:'The Cost of One More Trade',p:149},book2:{n:'The Price Matrix',p:79},lifeos:{n:'VINFAYZ LIFE OS',p:199}},API='api/';
/* Shared price state: open() fills amt from prices.php (live/test prices)
   and success() reads it for the GA4 Purchase event. It lives here, not
   inside open(), so success() (which runs after payment, outside open())
   can see it. Seeded from P so a PayPal return (no open() call) still
   has prices. */
var USD0={book1:2,book2:1,lifeos:3},amt={},usdAmt={};Object.keys(USD0).forEach(function(k){usdAmt[k]=USD0[k]});Object.keys(P).forEach(function(k){amt[k]=P[k].p});
function cart(){try{var c=JSON.parse(localStorage.getItem(CK))||[];return c.filter(function(v,i){return P[v]&&c.indexOf(v)===i})}catch(e){return[]}}
function el(t,c,h){var n=document.createElement(t);if(c)n.className=c;if(h!=null)n.innerHTML=h;return n}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
/* A failed fetch must never surface as a raw JSON-parse error: if the
   server answers with something that is not JSON (an empty 500, an HTML
   error page), show a friendly message instead. */
function asJson(r){return r.text().then(function(t){var j;try{j=JSON.parse(t)}catch(e){throw new Error(r.status>=500?'The checkout service hit a problem. Please try again in a moment.':'Something went wrong. Please try again.')}return j})}
function post(u,d){return fetch(API+u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)}).then(function(r){return asJson(r).then(function(j){if(!r.ok)throw new Error(j.error||'Something went wrong');return j})})}
function get(u){return fetch(API+u).then(function(r){return asJson(r).then(function(j){if(!r.ok)throw new Error(j.error||'Something went wrong');return j})})}
/* Razorpay Checkout.js loads lazily, only when the buyer picks Razorpay,
   so it never slows the page for anyone else. */
var rzpLoaded=null;
function loadRzp(){if(rzpLoaded)return rzpLoaded;rzpLoaded=new Promise(function(res,rej){var sc=document.createElement('script');sc.src='https://checkout.razorpay.com/v1/checkout.js';sc.async=true;sc.onload=function(){res()};sc.onerror=function(){rej(new Error('Razorpay could not be loaded. Please check your connection and try again, or try PayPal.'))};document.head.appendChild(sc)});return rzpLoaded}
var ov,paid=false,purchaseFired=false;
/* Meta Pixel — guarded: never throws if fbq is blocked or not loaded. */
function px(ev,params){try{if(typeof fbq==='function')fbq('track',ev,params||{})}catch(e){}}
/* GA4 helper — guarded: no-op until consent is granted and GA4 is loaded. */
function ga(ev,params){try{if(typeof trackGA4==='function')trackGA4(ev,params)}catch(e){}}
/* Navigate via the SPA router when it exists; fall back to a real page load. */
function go(p){try{if(typeof navigate==='function'){navigate(p);return}}catch(e){} location.href=p}
function close(){if(!ov)return;ov.remove();ov=null;document.body.style.overflow='';if(paid){try{localStorage.removeItem(CK)}catch(e){}if(window.clearCart)try{clearCart()}catch(e){}go('/') }paid=false}
function shell(){ov=el('div','pco-ov');ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.innerHTML='<div class="pco-card"></div>';document.body.appendChild(ov);document.body.style.overflow='hidden';ov.addEventListener('mousedown',function(e){if(e.target===ov&&!paid)close()});return ov.firstChild}
function open(){
 var items=cart();var osOnly=items.length===1&&items[0]==='lifeos',what=osOnly?'your template link':(items.indexOf('lifeos')>-1?'your order':'your eBook');if(!items.length){go('/shop');return}
 var c=shell(),method='razorpay',focused=false;amt={};usdAmt={};Object.keys(USD0).forEach(function(k){usdAmt[k]=USD0[k]});items.forEach(function(i){amt[i]=P[i].p});
 function sym(){return method==='paypal'?'$':'₹'}
 function payLabel(){var t=items.reduce(function(a,i){return a+(method==='paypal'?usdAmt[i]:amt[i])},0);return method==='paypal'?'Pay $'+t+' with PayPal':'Pay ₹'+t+' securely'}
 function render(){
  /* keep what the customer already typed when the modal re-renders
     (prices fetch, or switching payment method) */
  var keepFirst='',keepEmail='',oldF=c.querySelector('form');
  if(oldF){keepFirst=oldF.first.value;keepEmail=oldF.email.value}
  var isPP=method==='paypal';
  var total=items.reduce(function(a,i){return a+(isPP?usdAmt[i]:amt[i])},0);
  var totPP=items.reduce(function(a,i){return a+usdAmt[i]},0),totIN=items.reduce(function(a,i){return a+amt[i]},0);
  var lines=items.map(function(i){return '<div class="pco-line"><span>'+P[i].n+'</span><b>'+sym()+(isPP?usdAmt[i]:amt[i])+'</b></div>'}).join('');
  c.innerHTML='<button class="pco-x" aria-label="Close">×</button><div class="pco-body"><small class="pco-k">SECURE CHECKOUT</small><h3>Complete your order</h3>'+
  '<div class="pco-sum">'+lines+'<div class="pco-line tot"><span>Total</span><b>'+sym()+total+'</b></div></div>'+
  '<div class="pco-methods" role="group" aria-label="Choose how to pay">'+
  '<button type="button" class="pco-method'+(isPP?'':' sel')+'" data-method="razorpay"><b><svg class="pco-ic" viewBox="0 0 32 32" width="26" height="26" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#fff"/><path fill="#0E2A47" d="M7 6h6a5 5 0 0 1 0 10h-1.5l4 9h-3.8l-3.2-9H10.5V25H7z"/></svg>Razorpay <i class="pco-rec">Recommended</i></b><span>UPI · Cards · Net banking — for buyers in India</span><em>₹'+totIN+'</em></button>'+
  '<button type="button" class="pco-method'+(isPP?' sel':'')+'" data-method="paypal"><b><svg class="pco-ic" viewBox="0 0 32 32" width="26" height="26" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#fff"/><path fill="#009CDE" d="M12 7h6a5 5 0 0 1 0 10h-2.5V25H12z"/><path fill="#003087" d="M7 6h6a5 5 0 0 1 0 10h-2.5V25H7z"/></svg>PayPal</b><span>PayPal balance · Cards — for international buyers</span><em>$'+totPP+'</em></button></div>'+
  '<form class="pco-form" novalidate><label>First name<input name="first" autocomplete="given-name" required></label>'+
  '<label>Email — '+what+' is sent here<input name="email" type="email" autocomplete="email" inputmode="email" required></label>'+
  '<p class="pco-err" role="alert"></p><button class="btn btn-gold pco-pay" type="submit">'+payLabel()+'</button>'+
  '<p class="pco-note">'+(isPP?'Pay with your PayPal account or a card — secured by PayPal. You will return here right after payment and '+what+' appears on screen and in your email.':'UPI · Cards · Net banking · Wallets — secured by Razorpay. You will return here right after payment and '+what+' appears on screen and in your email.')+'</p>'+(osOnly?'<p class="pco-disclaimer">Digital Notion template. Works with free Notion. No financial result is promised.</p>':'<p class="pco-disclaimer">Educational content only. No profit or trading result is promised. Trading involves substantial risk of loss.</p>')+'</form></div>';
  c.querySelector('.pco-x').onclick=close;
  Array.prototype.forEach.call(c.querySelectorAll('.pco-method'),function(m){m.onclick=function(){method=m.getAttribute('data-method');render()}});
  var f=c.querySelector('form'),err=c.querySelector('.pco-err'),btn=c.querySelector('.pco-pay');
  if(keepFirst)f.first.value=keepFirst;if(keepEmail)f.email.value=keepEmail;
  if(!focused){focused=true;setTimeout(function(){f.first.focus()},50)}
  function fail(m){err.textContent=m;btn.disabled=false;btn.textContent=payLabel()}
  window.addEventListener('pageshow',function(e){if(e.persisted)fail('')});
  f.onsubmit=function(e){e.preventDefault();err.textContent='';
   var d={first:f.first.value.trim(),email:f.email.value.trim(),items:items};
   if(!d.first)return fail('Please enter your first name.');
   if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email))return fail('Please enter a valid email address.');
   if(method==='paypal'){
    /* Meta Pixel — InitiateCheckout, value/currency of the SELECTED method. */
    px('InitiateCheckout',{content_ids:items.slice(),content_type:'product',value:items.reduce(function(a,i){return a+usdAmt[i]},0),currency:'USD'});
    ga('begin_checkout',{currency:'USD',value:items.reduce(function(a,i){return a+usdAmt[i]},0),items:items.map(function(id){return{item_id:id,item_name:P[id].n,price:usdAmt[id]}})});
    btn.disabled=true;btn.textContent='Taking you to PayPal…';
    post('paypal-create-order.php',d).then(function(r){
     if(!r.approval_url)throw new Error('PayPal did not return an approval link. Please try Razorpay.');
     location.href=r.approval_url}).catch(function(x){fail(x.message)});
    return}
   /* Razorpay (INR, default). The server creates the Razorpay order and
      returns its id + the Key ID; Checkout.js opens on top of this page.
      On success the handler verifies the payment server-side — the
      books only appear after verification, never on the handler alone. */
   px('InitiateCheckout',{content_ids:items.slice(),content_type:'product',value:items.reduce(function(a,i){return a+amt[i]},0),currency:'INR'});
   ga('begin_checkout',{currency:'INR',value:items.reduce(function(a,i){return a+amt[i]},0),items:items.map(function(id){return{item_id:id,item_name:P[id].n,price:amt[id]}})});
   btn.disabled=true;btn.textContent='Opening secure payment…';
   post('razorpay-create-order.php',d).then(function(r){
    if(!r.key_id||!r.razorpay_order_id)throw new Error('Razorpay could not start the payment. Please try PayPal.');
    return loadRzp().then(function(){return r})}).then(function(r){
    var rzp=new Razorpay({key:r.key_id,amount:r.amount_paise,currency:'INR',name:'VINFAYZ',description:osOnly?'VINFAYZ LIFE OS':'VINFAYZ order',order_id:r.razorpay_order_id,prefill:{name:d.first,email:d.email},theme:{color:'#0e0e16'},
     modal:{ondismiss:function(){fail('Payment not completed — nothing was charged. You can try again whenever you are ready.')}},
     handler:function(resp){
      btn.disabled=true;btn.textContent='Verifying your payment…';
      post('razorpay-verify.php',{order:r.order,razorpay_order_id:resp.razorpay_order_id,razorpay_payment_id:resp.razorpay_payment_id,razorpay_signature:resp.razorpay_signature}).then(success).catch(function(x){fail(x.message)})}});
    rzp.on('payment.failed',function(){fail('Your payment could not be completed. Nothing was delivered — please try again, or try PayPal.')});
    rzp.open()}).catch(function(x){fail(x.message)})}}
 render();
 get('prices.php').then(function(r){if(r&&r.prices){items.forEach(function(i){if(r.prices[i]!=null)amt[i]=Number(r.prices[i]);if(r.usd&&r.usd[i]!=null)usdAmt[i]=Number(r.usd[i])});render()}}).catch(function(){});
}
function success(r){
 if(!ov)shell();paid=true;try{localStorage.removeItem(CK)}catch(e){}
 /* Meta Pixel — Purchase, fired once per verified order. */
 if(!purchaseFired&&r&&r.amount!=null){purchaseFired=true;px('Purchase',{value:Number(r.amount),currency:r.currency||'INR',content_ids:(r.downloads||[]).map(function(d){return d.id}),content_type:'product'});ga('purchase',{transaction_id:r.order||'',currency:r.currency||'INR',value:Number(r.amount),items:(r.downloads||[]).map(function(d){var p=(r.currency==='USD'?usdAmt[d.id]:amt[d.id])||0;return{item_id:d.id,item_name:d.name,price:p}})})}
 var c=ov.firstChild;c.classList.add('pco-success');
 var COVER={book1:'assets/book1-cover.webp',book2:'assets/book2-cover.webp'};
 var META={book1:'114 pages · PDF · 3.4 MB',book2:'98 pages · PDF · 1.2 MB'};
 var dls=r.downloads||[],bookDl=dls.filter(function(d){return d.type!=='notion'&&d.id!=='lifeos'}),osDl=dls.filter(function(d){return d.type==='notion'||d.id==='lifeos'});
 var books=bookDl.map(function(d){
  return '<div class="pco-book"><img src="'+(COVER[d.id]||'assets/book1-cover.webp')+'" onerror="this.onerror=null;this.src=this.src.replace(/\.webp$/,&quot;.jpg&quot;)" alt="'+esc(d.name)+' cover" loading="lazy" width="120" height="180"><div class="pco-bookinfo"><b>'+esc(d.name)+'</b><span>'+(META[d.id]||'eBook')+'</span></div><a class="btn btn-gold pco-dl" href="'+esc(d.url)+'" download>Download</a></div>'}).join('');
 /* LIFE OS: the template button + 3 steps. d.url is the server's one-order token link; it redirects to the Notion page. */
 var osHtml=osDl.map(function(d){
  return '<div class="pco-os"><div class="pco-os-top"><img src="assets/lifeos/lifeos-thumb.webp" onerror="this.onerror=null;this.src=&quot;assets/lifeos/lifeos-thumb.jpg&quot;" alt="VINFAYZ LIFE OS" loading="lazy" width="72" height="90"><div class="pco-bookinfo"><b>'+esc(d.name)+'</b><span>Notion template · works with free Notion</span></div></div>'
  +'<a class="btn btn-gold pco-dl pco-os-btn" href="'+esc(d.url)+'" target="_blank" rel="noopener">Get your template →</a>'
  +'<ol class="pco-os-steps"><li><b>Open the link</b> — the button above.</li><li><b>Click Duplicate</b> at the top right of the page.</li><li><b>Choose your workspace</b> — LIFE OS is copied into your Notion.</li></ol>'
  +'<p class="pco-os-tip">Tip: log in to Notion first (a free account is fine). This link is also in your email and does not expire.</p></div>'}).join('');
 var amtHtml=(r.amount!=null)?'<div class="pco-amt"><span>Amount paid</span><b>'+(r.currency==='USD'?'$':'₹')+esc(String(r.amount))+'</b></div>':'';
 var mailed=r.emailed?'<div class="pco-mailed"><span class="ok">✓</span> A copy was also emailed to <b>'+esc(r.email)+'</b></div>':'<div class="pco-mailed"><span class="bad">!</span> The email could not be sent — please use the '+(osDl.length&&!bookDl.length?'template button above':'buttons above (download links work for 24 hours)')+'.</div>';
 var nItems=dls.length,unit=bookDl.length&&!osDl.length?(nItems>1?' books':' book'):(nItems>1?' products':' product');
 var sumline='<div class="pco-sumline">Order <b>'+esc(r.order)+'</b> · '+nItems+unit+'</div>';
 c.innerHTML='<div class="pco-brand"><div class="pco-check" aria-hidden="true"><svg viewBox="0 0 52 52" aria-hidden="true"><circle class="ck-circle" cx="26" cy="26" r="24"/><path class="ck-tick" d="M15 27l7.5 7.5L37 19"/></svg></div><div class="pco-word">VINFAYZ</div><div class="pco-tag">Discipline first. Profit is the by-product.</div><h3>Order Complete</h3>'+amtHtml+sumline+'</div>'
 +'<div class="pco-term"><div class="pbar"><i></i><i></i><i></i><span>vinfayz — order complete</span></div><div class="pbody pco-out"></div></div>'
 +(osDl.length?'<div class="pco-dlhead">Your template — add it to Notion</div><div class="pco-books">'+osHtml+'</div>':'')
 +(bookDl.length?'<div class="pco-dlhead">'+(bookDl.length>1?'Your eBooks':'Your eBook')+' — download now</div><div class="pco-books">'+books+'</div>':'')
 +mailed
 +'<div class="pco-foot"><button class="btn btn-glass pco-fin" type="button">Back to store</button></div>';
 var out=c.querySelector('.pco-out'),mail=r.emailed?'<span class="ok">sent</span> to '+esc(r.email):'<span class="bad">could not send</span> — use the buttons below';
 var L=['<span class="p">$</span> verify --payment','<span class="ok">✔ payment verified</span>','order <span class="dim">'+esc(r.order)+'</span>'];
 if(bookDl.length)L.push('<span class="p">$</span> unlock --books '+bookDl.length,'<span class="ok">✔ '+bookDl.length+(bookDl.length>1?' books':' book')+' unlocked</span>');
 if(osDl.length)L.push('<span class="p">$</span> unlock --template lifeos','<span class="ok">✔ VINFAYZ LIFE OS template ready</span>');
 L.push('<span class="p">$</span> mail --to you','email '+mail,'','<span class="p">Thank you. Discipline first. Profit is the by-product.</span>');var i=0;
 (function s(){if(i>=L.length){c.classList.add('pco-done');return}out.appendChild(el('div','',L[i++]||'&nbsp;'));setTimeout(s,120)})();
 c.querySelector('.pco-fin').onclick=close}
function notice(msg){var c=shell();c.innerHTML='<button class="pco-x" aria-label="Close">×</button><div class="pco-body"><small class="pco-k">PAYMENT</small><h3>Payment not completed</h3><p class="pco-note" style="text-align:left;font-size:14px">'+msg+'</p><button class="btn btn-gold pco-pay" type="button">OK</button></div>';c.querySelector('.pco-x').onclick=close;c.querySelector('.pco-pay').onclick=close}
function onReturn(){
 var q=new URLSearchParams(location.search);
 if(!q.has('order')&&!q.has('payfail'))return;
 var clean=location.pathname;try{history.replaceState(null,'',clean)}catch(e){}
 if(q.has('order')){get('status.php?o='+encodeURIComponent(q.get('order'))+'&k='+encodeURIComponent(q.get('k')||'')).then(success).catch(function(){notice('We could not load your order. If money was deducted, email hi@vinfayz.xyz with your transaction ID and we will send your order.')})}
 else notice('Your payment was not completed, so nothing has been delivered. If money was deducted from your account, email hi@vinfayz.xyz with the transaction details.');}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('[data-pay]');if(!a)return;e.preventDefault();e.stopImmediatePropagation();open()},true);
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&ov&&!paid)close()});
document.readyState!=='loading'?onReturn():addEventListener('DOMContentLoaded',onReturn);
})();
