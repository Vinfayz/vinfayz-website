(function(){
'use strict';
var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
function candleSVG(kind){
 var S={
 hammer:'<line x1="50" y1="12" x2="50" y2="78" stroke="#2FBF71" stroke-width="3"/><rect x="40" y="12" width="20" height="18" rx="2" fill="#2FBF71"/>',
 engulf:'<line x1="30" y1="26" x2="30" y2="62" stroke="#D6455B" stroke-width="3"/><rect x="22" y="34" width="16" height="20" rx="2" fill="#D6455B"/><line x1="66" y1="12" x2="66" y2="76" stroke="#2FBF71" stroke-width="3"/><rect x="56" y="18" width="20" height="50" rx="2" fill="#2FBF71"/>',
 doji:'<line x1="50" y1="8" x2="50" y2="80" stroke="#F7D774" stroke-width="3"/><rect x="36" y="42" width="28" height="4" rx="2" fill="#F7D774"/>',
 star:'<line x1="22" y1="30" x2="22" y2="76" stroke="#2FBF71" stroke-width="3"/><rect x="14" y="36" width="16" height="36" rx="2" fill="#2FBF71"/><line x1="50" y1="10" x2="50" y2="40" stroke="#F7D774" stroke-width="3"/><rect x="42" y="20" width="16" height="10" rx="2" fill="#F7D774"/><line x1="78" y1="22" x2="78" y2="70" stroke="#D6455B" stroke-width="3"/><rect x="70" y="26" width="16" height="38" rx="2" fill="#D6455B"/>'};
 return '<svg viewBox="0 0 100 90" aria-hidden="true">'+S[kind]+'</svg>';}
function ornaments(host){
 if(host.querySelector('.pc-ornaments'))return;
 var c=[[8,12,'#2FBF71',40],[92,8,'#D6455B',34],[4,70,'#D6455B',30],[96,76,'#2FBF71',44],[50,-2,'#F7D774',26],[48,102,'#2FBF71',28]],h='';
 c.forEach(function(a){h+='<g class="cd"><rect x="'+(a[0]-.4)+'%" y="'+(a[1]-6)+'%" width="2" height="'+(a[3]*.9)+'" fill="'+a[2]+'" opacity=".55"/><rect x="'+(a[0]-1.4)+'%" y="'+a[1]+'%" width="'+14+'" height="'+(a[3]*.5)+'" rx="2" fill="'+a[2]+'" opacity=".5"/></g>'});
 var d=document.createElement('div');d.className='pc-ornaments';d.innerHTML='<svg preserveAspectRatio="none">'+h+'</svg>';host.insertBefore(d,host.firstChild);}
/* terminal */
var SCRIPT=[
 ['<span class="p">vinfayz@traders-code</span>:<span class="dim">~</span>$ risk --account 100000 --risk 1% --stop 40',0],
 ['<span class="dim">› loading rules…</span> <span class="ok">ok</span>',350],
 ['Max risk per trade ........ <span class="ok">₹1,000</span>',250],
 ['Position size ............. <span class="ok">25 units</span>',250],
 ['',150],
 ['<span class="p">vinfayz@traders-code</span>:<span class="dim">~</span>$ checklist --pre-trade',500],
 ['<span class="ok">[✔]</span> emotional state is green',300],
 ['<span class="ok">[✔]</span> stop-loss set from the market, not feelings',300],
 ['<span class="ok">[✔]</span> inside daily loss &amp; trade limit',300],
 ['<span class="bad">[✘]</span> trading to win back a loss',420],
 ['<span class="bad">ENTRY BLOCKED</span> — <span class="dim">walk away. The cost of one more trade is real.</span>',380],
 ['',200],
 ['<span class="p">vinfayz@traders-code</span>:<span class="dim">~</span>$ <span class="cur"></span>',300]];
function runTerm(body){
 var i=0;body.innerHTML='';
 (function step(){
  if(i>=SCRIPT.length){setTimeout(function(){runTerm(body)},6500);return}
  var l=SCRIPT[i++];setTimeout(function(){var d=document.createElement('div');d.innerHTML=l[0]||'&nbsp;';
   var cur=body.querySelector('.cur');if(cur&&cur.parentNode)cur.parentNode.remove();body.appendChild(d);step()},reduce?0:l[1]);})();}
function chart(cv,stats){
 var ctx=cv.getContext('2d'),W,H,dpr=Math.min(devicePixelRatio||1,2),cs=[],price=100,t=0;
 function size(){W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}
 size();addEventListener('resize',size);
 function mk(){var o=price,c=o+(Math.random()-.46)*5,hi=Math.max(o,c)+Math.random()*2.5,lo=Math.min(o,c)-Math.random()*2.5;price=c;return{o:o,c:c,h:hi,l:lo}}
 for(var k=0;k<46;k++)cs.push(mk());
 var eq=100000,n=0;
 function draw(){
  ctx.clearRect(0,0,W,H);var min=1e9,max=-1e9;cs.forEach(function(c){min=Math.min(min,c.l);max=Math.max(max,c.h)});
  var pad=14,sy=function(v){return H-pad-(v-min)/(max-min)*(H-pad*2)},cw=W/cs.length;
  ctx.strokeStyle='rgba(255,255,255,.05)';ctx.lineWidth=1;for(var g=1;g<5;g++){var y=H/5*g;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
  cs.forEach(function(c,i){var up=c.c>=c.o,col=up?'#2FBF71':'#D6455B',x=i*cw+cw/2;ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=1.4;
   ctx.beginPath();ctx.moveTo(x,sy(c.h));ctx.lineTo(x,sy(c.l));ctx.stroke();var top=sy(Math.max(c.o,c.c)),hh=Math.max(2,Math.abs(sy(c.o)-sy(c.c)));ctx.fillRect(x-cw*.3,top,cw*.6,hh)});
  var last=cs[cs.length-1],ly=sy(last.c);ctx.setLineDash([4,4]);ctx.strokeStyle='#F7D774';ctx.beginPath();ctx.moveTo(0,ly);ctx.lineTo(W,ly);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle='#F7D774';ctx.fillRect(W-58,ly-10,58,20);ctx.fillStyle='#111';ctx.font='700 11px monospace';ctx.fillText(last.c.toFixed(2),W-52,ly+4);}
 draw();
 if(!reduce)setInterval(function(){cs.shift();cs.push(mk());n++;
  eq+=(Math.random()-.35)*180;stats.eq.textContent='₹'+Math.round(eq).toLocaleString('en-IN');
  stats.sc.textContent=(88+Math.round(Math.sin(n/4)*6))+'%';stats.tr.textContent=Math.max(1,Math.round(3+Math.sin(n/3)*2))+' / 5';draw()},900);}
function buildTerm(){
 var s=document.createElement('section');s.className='pterm-sec';s.id='pterm';
 s.innerHTML='<div class="wrap"><div class="pterm-head prv"><small>THE VINFAYZ TERMINAL</small><h2>Where discipline is <span class="serif-i" style="font-style:italic;color:#F7D774">enforced</span>, not hoped for.</h2><p>A live look at the rules inside the books — risk sizing, pre-trade checklists and the revenge-trade blocker.</p></div>'+
 '<div class="pterm"><div class="pwin"><div class="pbar"><i></i><i></i><i></i><span>traders-code — zsh — 96×28</span></div><div class="pbody" id="ptBody"></div></div>'+
 '<div class="pwin"><div class="pbar"><i></i><i></i><i></i><span>PRICE ACTION · LIVE SIMULATION</span></div><div class="pchart"><canvas id="ptCv"></canvas></div>'+
 '<div class="pstatrow"><div><small>EQUITY (SIM)</small><b class="g" id="ptEq">₹1,00,000</b></div><div><small>DISCIPLINE</small><b class="ok" id="ptSc">90%</b></div><div><small>TRADES TODAY</small><b id="ptTr">3 / 5</b></div></div></div></div>'+
 '<div class="pgal prv">'+[['hammer','Hammer','Rejection at support'],['engulf','Bullish Engulfing','Buyers take control'],['doji','Doji','Indecision'],['star','Evening Star','Trend exhaustion']].map(function(a){return '<div>'+candleSVG(a[0])+'<span>'+a[1]+'</span><em>'+a[2]+'</em></div>'}).join('')+'</div></div>';
 return s;}
function enhance(){
 var hs=document.querySelector('.hspot');if(hs)ornaments(hs);
 var tk=document.querySelector('.ticker');
 if(tk&&!document.getElementById('pterm')&&document.querySelector('.phero')){
  var s=buildTerm();tk.parentNode.insertBefore(s,tk.nextSibling);
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;
   e.target.classList.add('in');if(e.target.classList.contains('pwin')&&!e.target.dataset.on){e.target.dataset.on=1;
    if(e.target.querySelector('#ptBody'))runTerm(e.target.querySelector('#ptBody'));
    if(e.target.querySelector('#ptCv'))chart(e.target.querySelector('#ptCv'),{eq:document.getElementById('ptEq'),sc:document.getElementById('ptSc'),tr:document.getElementById('ptTr')});}
   io.unobserve(e.target)})},{threshold:.2});
  s.querySelectorAll('.pwin,.prv').forEach(function(n){io.observe(n)});}}
var app=document.getElementById('app');
if(app){new MutationObserver(function(){enhance()}).observe(app,{childList:true});}
document.readyState!=='loading'?enhance():addEventListener('DOMContentLoaded',enhance);
setTimeout(enhance,600);
})();
