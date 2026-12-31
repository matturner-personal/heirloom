'use strict';
{
const WORDS=['','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
const G={you:'Told by the family',ok:'Supported by a record',pr:'Probable, needs checking',un:'Unproven'};
const P={};ROWS.forEach(([id,n,sex,b,d,bp,dp,f,m,c,s,note])=>{const o={id,n,sex,b,d,bp,dp,f,m,c,s,note,L:d==='L'};if(o.L||d==='?')o.d='';P[id]=o});
Object.entries(FACTS).forEach(([id,[n,...f]])=>{if(n)P[id].note=n;P[id].facts=f});
const PIC=Object.fromEntries(Object.entries(PICTURES).map(([k,v])=>[k,v.map(([f,c])=>[f+'.webp',c])]));
const ME='iris',M=MARRIAGES,S=Object.fromEntries(Object.entries(SOURCES).map(([k,v])=>[k,[v]]));
const parents=p=>[p.f,p.m].filter(Boolean);
const kids=id=>Object.values(P).filter(q=>parents(q).includes(id)).map(q=>q.id);
const spouses=id=>{const a=M.filter(m=>m[0]===id||m[1]===id).map(m=>[m[0]===id?m[1]:m[0],m[2]]);kids(id).forEach(k=>{if(k!==ME)parents(P[k]).forEach(x=>{if(x!==id&&!a.some(y=>y[0]===x))a.push([x,''])})});return a};
const cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
const yr=s=>(s.match(/1[6-9]\d\d|20\d\d/)||[''])[0],e=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const span=p=>p.L?(p.b?'born '+p.b:'living'):yr(p.b)||yr(p.d)?(yr(p.b)||'?')+'–'+(yr(p.d)||'?'):'dates unknown';
const $=i=>document.getElementById(i);
// ancestors
const nodes=[];function grow(id,depth,br){const n={id,depth,br,k:[]};nodes.push(n);n.k=parents(P[id]).map(x=>grow(x,depth+1,depth?br:x===P[ME].m?'j':'c'));n.w=n.k.length?Math.max(1,n.k.reduce((a,x)=>a+x.w,0)):1;return n}
const root=grow(ME,0,'');
nodes.forEach(n=>{if(n.depth&&!REL[n.id]){const d=n.depth,s=P[n.id].sex==='f'?'mother':'father';REL[n.id]=d===1?cap(s):d===2?'Grand'+s:d===3?'Great-grand'+s:(d===4?'Great-great':(d-2)+'× great')+'-grand'+s}});
const GENS=Math.max(...nodes.map(n=>n.depth))+1,FIRST=Math.min(...Object.values(P).map(p=>+yr(p.b)).filter(Boolean)),NOW=new Date().getFullYear();
// pan + zoom
function pz(svg,min,max,cb){const v={x:0,y:0,k:1},pt=new Map();let moved=0,last,vx=0,vy=0,glide=0,anim=0,tprev=0;const ap=()=>cb(v);
 const halt=()=>{if(glide)cancelAnimationFrame(glide);if(anim)cancelAnimationFrame(anim);glide=anim=0};
 v.halt=halt;
 v.zoom=(f,x,y)=>{const k=Math.min(max,Math.max(min,v.k*f)),r=k/v.k;x??=svg.clientWidth/2;y??=svg.clientHeight/2;v.x=x-(x-v.x)*r;v.y=y-(y-v.y)*r;v.k=k;ap()};
 v.to=(x,y,k,ms=520)=>{halt();k=Math.min(max,Math.max(min,k));const x0=v.x,y0=v.y,k0=v.k,t0=performance.now();
  if(Math.abs(k-k0)<1e-4&&Math.hypot(x-x0,y-y0)<1){v.x=x;v.y=y;v.k=k;return ap()}
  const st=t=>{const u=Math.min(1,(t-t0)/ms),e2=1-Math.pow(1-u,3);
   v.k=k0*Math.pow(k/k0,e2);v.x=x0+(x-x0)*e2;v.y=y0+(y-y0)*e2;ap();
   anim=u<1?requestAnimationFrame(st):0};
  anim=requestAnimationFrame(st)};
 v.zoomTo=(f,x,y,ms=320)=>{const k=Math.min(max,Math.max(min,v.k*f)),r=k/v.k;x??=svg.clientWidth/2;y??=svg.clientHeight/2;
  v.to(x-(x-v.x)*r,y-(y-v.y)*r,k,ms)};
 const mid=()=>{const a=[...pt.values()],x=a.reduce((s,p)=>s+p[0],0)/a.length,y=a.reduce((s,p)=>s+p[1],0)/a.length;return[x,y,a.length>1?Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]):0]};
 const loc=ev=>{const r=svg.getBoundingClientRect();return[ev.clientX-r.left,ev.clientY-r.top]};
 const SLOP=12;let st0=null,cur0=null,multi=0,drag=0;
 svg.addEventListener('pointerdown',ev=>{halt();if(!pt.size){moved=0;vx=vy=0;st0=loc(ev);cur0=st0;multi=0;drag=0}pt.set(ev.pointerId,loc(ev));if(pt.size>1){multi=1;drag=1}last=mid();tprev=performance.now()});
 addEventListener('pointermove',ev=>{if(!pt.has(ev.pointerId))return;pt.set(ev.pointerId,loc(ev));cur0=loc(ev);const m=mid(),nw=performance.now(),dt=Math.max(8,nw-tprev),dx=m[0]-last[0],dy=m[1]-last[1];moved+=Math.hypot(dx,dy)+Math.abs(m[2]-last[2]);if(!drag&&!multi&&moved<=SLOP){last=m;tprev=nw;return}if(!drag){drag=1;const sx=m[0]-st0[0],sy=m[1]-st0[1];v.x+=sx;v.y+=sy}else{v.x+=dx;v.y+=dy}vx=vx*.6+(dx/dt)*.4;vy=vy*.6+(dy/dt)*.4;if(m[2]&&last[2])v.zoom(m[2]/last[2],m[0],m[1]);last=m;tprev=nw;ap()});
 const up=ev=>{if(!pt.delete(ev.pointerId))return;if(pt.size){last=mid();return}
  if(Math.hypot(vx,vy)<.3)return;
  let lx=vx*15,ly=vy*15,t0=performance.now();
  const g=t=>{const f=Math.pow(.94,Math.min(4,(t-t0)/16.7));t0=t;v.x+=lx;v.y+=ly;lx*=f;ly*=f;ap();
   glide=Math.hypot(lx,ly)>.4?requestAnimationFrame(g):0};
  glide=requestAnimationFrame(g)};
 addEventListener('pointerup',up);addEventListener('pointercancel',up);
 svg.addEventListener('wheel',ev=>{ev.preventDefault();v.zoom(Math.exp(-ev.deltaY*.0016),...loc(ev))},{passive:false});
 v.tap=()=>moved<18||(!multi&&st0&&cur0&&Math.hypot(cur0[0]-st0[0],cur0[1]-st0[1])<16);v.set=(x,y,k)=>{v.x=x;v.y=y;v.k=k;ap()};return v}
// fan
const RI=102,TH=96,rad=d=>d?RI+(d-1)*TH:0;let cur=ME;
{let a=-Math.PI*.98;const W=root.k.map(x=>x.w**.72+1.2),T=W.reduce((s,x)=>s+x);const lay=(n,a0,a1)=>{n.a0=a0;n.a1=a1;let t=a0;const s=n.k.reduce((q,x)=>q+x.w**.85,0);n.k.forEach(c=>{const z=(a1-a0)*c.w**.85/s;lay(c,t,t+z);t+=z})};
 root.a0=0;root.a1=2*Math.PI;root.k.forEach((c,i)=>{const z=2*Math.PI*W[i]/T;lay(c,a+.012,a+z-.012);a+=z});}
function short(p){let s=p.n.split(', née ')[0].replace(/ \(the elder\)| \(surname lost\)/,'').replace(/"[^"]+" /,'');const m=s.match(/\(([^)]+)\)/);if(m)s=m[1]+' '+s.split(' ').pop();const w=s.split(' ');return[w[0],p.n.includes(', née ')?p.n.split(', née ')[1]:w.length>1?w[w.length-1]:'']}

function drawFan(){let h='',t='';nodes.forEach(n=>{const p=P[n.id];if(!n.depth){h+=`<circle class="sl" r="${RI-3}" data-id="${ME}" fill="var(--paper)"/>`;t+=`<text y="-42" class="nm" style="fill:var(--top);font-size:20px">Iris</text><text y="-25" style="fill:#6B5340">Wren</text>`;[['callum','Callum','husband',-41],['wilf','Wilf','son',41]].forEach(([i,n,w,x])=>{h+=`<circle class="sl" cx="${x}" cy="31" r="37" data-id="${i}" fill="var(--bg)" stroke="var(--bark)"><title>${e(P[i].n)}</title></circle>`;t+=`<text x="${x}" y="31" class="nm" style="font-size:15px">${n}${P[i].facts?'<tspan style="fill:var(--hot)"> ★</tspan>':''}</text><text x="${x}" y="46">${w}</text>`});return}
 const r0=rad(n.depth),r1=r0+TH-2,{a0,a1}=n,pt=(r,a)=>(r*Math.cos(a)).toFixed(1)+' '+(r*Math.sin(a)).toFixed(1),big=a1-a0>Math.PI?1:0;
 h+=`<path class="sl ${/pr|un|an|dna/.test(p.c)?'un':''}" data-id="${n.id}" fill="var(--${n.br})" d="M${pt(r0,a0)}A${r0} ${r0} 0 ${big} 1 ${pt(r0,a1)}L${pt(r1,a1)}A${r1} ${r1} 0 ${big} 0 ${pt(r1,a0)}Z"><title>${e(p.n)}</title></path>`;
 const am=(a0+a1)/2,rm=(r0+r1)/2,arc=(a1-a0)*rm;let d=am*180/Math.PI,tr=`translate(${pt(rm,am)})`;if(arc<105){if(Math.cos(am)<0)d+=180;tr+=` rotate(${d.toFixed(1)})`}
 n.tr=tr;n.arc=arc;n.cap=Math.max(1,Math.min(4,Math.floor(arc/13)));});
 $('fan').innerHTML=`<g><g id="fp">${h}</g><g id="ft"></g></g>`;drawFanText()}

let LOD=-1;
// a fine step, so labels redraw often while zooming instead of at a few hard jumps
function lodFor(k){return Math.round(Math.log2(Math.max(.02,k))*5)}
let curK=.5;
function drawFanText(){
 const o=[],K=curK||.5;
 const tier=K<.62?1:K<1.05?2:K<1.75?3:4;
 const tiny=20*K<7;$('fan').classList.toggle('tiny',tiny);
 if(tiny)o.push(`<text y="${(4.5/K).toFixed(1)}" class="nm" style="fill:var(--top);font-size:${(14/K).toFixed(1)}px">Iris</text>`); // from far away: just her name
 else{
  o.push(`<text y="-42" class="nm" style="fill:var(--top);font-size:20px">Iris</text><text y="-25" style="fill:#6B5340">Wren</text>`);
  [['callum','Callum','husband',-41],['wilf','Wilf','son',41]].forEach(([i,nn,w,x])=>{
   o.push(`<text x="${x}" y="31" class="nm" style="font-size:15px;fill:var(--ink)">${nn}${P[i].facts?'<tspan style="fill:var(--hot)"> \u2605</tspan>':''}</text>`+(tier>1?`<text x="${x}" y="46" style="fill:var(--soft)">${w}</text>`:''))});
 }
 nodes.forEach(n=>{if(!n.depth)return;const p=P[n.id];
  const nmv=short(p),y=span(p);
  const dl=y==='dates unknown'?'':y;
  const pl=tier>=4&&p.bp&&PL[p.bp]?PL[p.bp].n.split(',')[0]:'';
  const rows=[[nmv[0],'nm'],[nmv[1],''],[dl,'yr'],[pl,'yr']].filter(x=>x[0]);
  const z=n.arc<34?.82:1,lt=/pr|un|an|dna/.test(p.c)?' lt':'';
  // one line is 12 world units; on screen that is 12*K*z pixels
  const show=12*K*z>=7.2?rows.slice(0,Math.min(tier,n.cap)):[];
  if(show.length){
   const lh=12,y0=-(show.length-1)*lh/2+4;
   o.push(`<g transform="${n.tr} scale(${z})">`+show.map((x,i)=>
    `<text class="${x[1]}${lt}" y="${(y0+i*lh).toFixed(1)}">${e(x[0])}${i===0&&p.facts?'<tspan style="fill:var(--hot)"> \u2605</tspan>':''}${i===0&&PIC[n.id]?'<tspan style="opacity:.5"> \u25c9</tspan>':''}</text>`).join('')+'</g>');
   return}
  // not enough room for a name yet: show initials, sized to the slice
  const ini=((nmv[0]||'')[0]||'')+((nmv[1]||'')[0]||'');
  if(!ini||K<.2)return;
  const fs=Math.min(n.arc*.62,22);
  if(fs*K<6.2)return;
  o.push(`<g transform="${n.tr}"><text class="ini${lt}" y=""${(fs*.35).toFixed(1)}" style="font-size:${fs.toFixed(1)}px">${e(ini)}</text></g>`)});
 $('ft').innerHTML=o.join('')}
drawFan();
const fz=pz($('fan'),.06,5,v=>{$('fan').firstChild.setAttribute('transform',`translate(${v.x} ${v.y}) scale(${v.k})`);curK=v.k;const L=lodFor(v.k);if(L!==LOD){LOD=L;$('fan').classList.toggle('lod0',L===0);drawFanText()}else if(L===0)drawFanText()});
const maxR=()=>rad(Math.max(...nodes.map(n=>n.depth)))+TH;
const homeFan=()=>{const w=$('fan').clientWidth,h=$('fan').clientHeight;if(!w)return;(fz.ready?fz.to:fz.set)(w/2,h/2,Math.min(w,h)/(2*maxR()*1.04));fz.ready=1};
function focusN(ns,pad=1.12){const w=$('fan').clientWidth,h=$('fan').clientHeight,X=[],Y=[];ns.forEach(n=>{for(let i=0;i<5;i++)for(const r of[rad(n.depth),rad(n.depth)+TH]){const a=n.a0+(n.a1-n.a0)*i/4;X.push(r*Math.cos(a));Y.push(r*Math.sin(a))}});const x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y),k=Math.min(1.7,Math.min(w/(x1-x0),h/(y1-y0))/pad);(fz.ready?fz.to:fz.set)(w/2-(x0+x1)/2*k,h/2-(y0+y1)/2*k,k)}
$('branches').innerHTML=[['','Whole tree','--top'],['j',"Her mother’s side",'--j'],['c',"Her father’s side",'--c']].map(b=>`<button data-b="${b[0]}"><i style="background:var(${b[2]})"></i>${b[1]}</button>`).join('');
$('branches').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;const k=b.dataset.b;if(!k){close();const w=$('fan').clientWidth,h=$('fan').clientHeight;focusN(nodes.slice(1),1.03)}else focusN(nodes.filter(n=>n.br===k),1.05)};
const mark=ids=>document.querySelectorAll('#fan .sl').forEach(x=>x.classList.toggle('on',ids.includes(x.dataset.id)));
$('fan').addEventListener('click',ev=>{const s=ev.target.closest('.sl');if(s&&fz.tap())open(s.dataset.id)});
// sheet
const chip=(id,x)=>`<button data-p="${id}">${e(P[id].n)}${P[id].facts?' <span class="star" aria-label="has a story">★</span>':''}${PIC[id]?' <span class="cam" aria-label="has a photograph">\u25c9</span>':''}<small>${e(x||span(P[id]))}</small></button>`;
function open(id){const p=P[id];if(!p)return;
 const back=trail.includes(id)&&trail[trail.length-1]!==id;
 const leaf=liftLeaf();
 cur=id;pushTrail(id);lastRead=id;const par=parents(p),sib=[...new Set(par.flatMap(kids))].filter(x=>x!==id),sp=spouses(id),ch=kids(id),pl=k=>PL[k]?.n;
 const row=(t,d,k)=>d||k?`<dt>${t}</dt><dd>${e([d,pl(k)].filter(Boolean).join(', '))}</dd>`:'';
 const sec=(t,l)=>l.length?`<h3>${t}</h3><div class="chips">${l.join('')}</div>`:'';
 const sur=(p.n.split(', née ')[0].replace(/ \(the elder\)/,'').trim().split(/\s+/).pop()||'Wren').replace(/[(),]/g,'');
 const plates=PIC[id]?`<div class="pics">${PIC[id].map(([f,c],i)=>`<figure><span class="mt"><img src="img/${f}" alt="${c.replace(/"/g,'&quot;')}" loading="lazy"></span><figcaption>${c}</figcaption></figure>`).join('')}</div>`:'';
 const story=p.facts&&p.facts.length?`<p class="lede">${e(p.facts[0])}</p>`:'';
 const rest=p.facts&&p.facts.length>1?`<div class="facts"><h3>Good to know</h3><ul>${p.facts.slice(1).map(x=>`<li>${e(x)}</li>`).join('')}</ul></div>`:'';
 $('sheet').innerHTML=`<div class="phead"><button class="bk" aria-label="Back">←</button>`+
  `<div class="rhead"><span>${e(sur)}</span><span>${e(REL[id]||'')}</span></div></div>`+
  `<div class="rule"></div><div class="trail" id="trail"></div>`+
  `<h2>${e(p.n)}</h2>`+
  `<dl>${row('Born',p.b,p.bp)}${row('Died',p.d,p.dp)}</dl>`+
  story+plates+rest+
  `${p.note?`<p>${e(p.note)}</p>`:''}<span class="tag">${G[p.c]}</span>`+
 sec('Parents',par.map(x=>chip(x)))+sec('Partner',sp.filter((x,i,z)=>z.findIndex(y=>y[0]===x[0])===i).map(x=>chip(x[0],x[1]?(/^\D*\d/.test(x[1])?'married '+x[1]:x[1]):'')))+sec('Children',ch.map(x=>chip(x)))+sec('Brothers and sisters',sib.map(x=>chip(x,parents(P[x]).filter(y=>par.includes(y)).length<2?'half-sibling':'')))+
 `<h3>Sources</h3>${p.s.split(' ').map(k=>`<p>${S[k][1]?`<a href="${S[k][1]}" target="_blank" rel="noopener">${e(S[k][0])}</a>`:S[k][0]}</p>`).join('')}`;
 $('sheet').innerHTML+='<div class="folio">\u2767</div>';
 drawTrail();show();mark([id]);$('sheet').scrollTop=0;dropLeaf(leaf,back?-1:1)}

// ---------- turning a leaf ----------
// The page you were reading is cloned, lifted off the spine and rotated away,
// uncovering the new page that is already sitting underneath.
const RMo2=matchMedia('(prefers-reduced-motion:reduce)');
function liftLeaf(){
 const sh=$('sheet');
 if(sh.hidden||RMo2.matches)return null;
 const leaf=sh.cloneNode(true);
 leaf.id='leaf';leaf.hidden=false;leaf.removeAttribute('aria-live');
 const cast=document.createElement('div');cast.id='leafcast';
 const shine=document.createElement('div');shine.id='leafsh';
 sh.parentNode.appendChild(cast);sh.parentNode.appendChild(leaf);leaf.appendChild(shine);
 leaf.scrollTop=sh.scrollTop;
 return leaf}
const D=640;
function dropLeaf(leaf,dir){
 if(!leaf)return;
 const sh=$('sheet');
 const fwd=dir>=0,sg=fwd?-1:1;
 leaf.style.transformOrigin=fwd?'left center':'right center';
 // slow to lift, quick through the middle, easing down flat again
 const ease='cubic-bezier(.30,.06,.26,1)';
 const a=leaf.animate([
   {transform:'rotateY(0deg) translateZ(0px) skewY(0deg)',
    boxShadow:'0 0 0 rgba(36,28,21,0)',opacity:1,offset:0},
   {transform:`rotateY(${sg*16}deg) translateZ(9px) skewY(${sg*.5}deg)`,
    boxShadow:`${sg*-8}px 0 26px rgba(36,28,21,.16)`,opacity:1,offset:.18},
   {transform:`rotateY(${sg*42}deg) translateZ(16px) skewY(${sg*.9}deg)`,
    boxShadow:`${sg*-18}px 0 42px rgba(36,28,21,.25)`,opacity:1,offset:.44},
   {transform:`rotateY(${sg*66}deg) translateZ(15px) skewY(${sg*.7}deg)`,
    boxShadow:`${sg*-20}px 0 46px rgba(36,28,21,.26)`,opacity:1,offset:.68},
   {transform:`rotateY(${sg*81}deg) translateZ(8px) skewY(${sg*.3}deg)`,
    boxShadow:`${sg*-13}px 0 34px rgba(36,28,21,.17)`,opacity:1,offset:.86},
   {transform:`rotateY(${sg*89}deg) translateZ(2px) skewY(0deg)`,
    boxShadow:'0 0 0 rgba(36,28,21,0)',opacity:0,offset:1}],
  {duration:D,easing:ease});
 const shine=leaf.querySelector('#leafsh');
 if(shine)shine.animate([{opacity:0},{opacity:.30,offset:.28},{opacity:.58,offset:.6},
   {opacity:.52,offset:.86},{opacity:0}],{duration:D,easing:'linear'});
 const c=$('leafcast');
 if(c){c.style.transformOrigin=fwd?'left center':'right center';
  c.animate([{transform:'scaleX(.04)',opacity:.95},
             {transform:'scaleX(.55)',opacity:.8,offset:.45},
             {transform:'scaleX(1)',opacity:0}],{duration:D+70,easing:ease})}
 const done=()=>{leaf.remove();c&&c.remove()};
 a.onfinish=a.oncancel=done;setTimeout(done,D+360)}
let trail=[],lastRead=null;
const fname=i=>{const q=P[i];if(!q)return '';const w=q.n.replace(/["\u201c\u201d]/g,'').trim().split(/\s+/);return w[0]||q.n};
function drawTrail(){const el=$('trail');if(!el)return;
 if(trail.length<2){el.innerHTML='';return}
 const t=trail.slice(-4),lead=trail.length>4?'<i>\u2026</i>':'';
 el.innerHTML=lead+t.slice(0,-1).map(i=>`<button data-p="${i}">${e(fname(i))}</button>`).join('<i>\u203a</i>')
  +'<i>\u203a</i><b>'+e(fname(t[t.length-1]))+'</b>'}
function pushTrail(id){const at=trail.indexOf(id);
 if(at>=0)trail.length=at+1; else trail.push(id);
 if(trail.length>12)trail=trail.slice(-12)}
function drawRibbon(){const b=$('ribbon');if(!b)return;
 const on=lastRead&&P[lastRead]&&$('sheet').hidden&&$('srch').hidden&&$('lb').hidden;
 b.hidden=!on;
 if(on)b.querySelector('span').textContent=fname(lastRead)}
$('ribbon').onclick=()=>{if(lastRead)open(lastRead)};
const ROM=['','i','ii','iii','iv','v','vi','vii','viii','ix','x','xi','xii','xiii','xiv','xv','xvi','xvii','xviii','xix','xx'];
const rom=k=>ROM[k]||k;
function show(){const sh=$('sheet');const was=sh.hidden;markHist();sh.classList.remove('down');sh.style.transform='';sh.hidden=false;sh.scrollTop=0;drawRibbon();
 if(was&&!RMo2.matches)sh.animate([{transform:'translateX(40%)',boxShadow:'-20px 0 34px rgba(36,28,21,.3)'},
   {transform:'none',boxShadow:'0 0 0 rgba(36,28,21,0)'}],
   {duration:360,easing:'cubic-bezier(.25,.85,.3,1)'});
 sh.querySelectorAll('.pics img').forEach(im=>{const on=()=>im.classList.add('on');im.complete?on():im.addEventListener('load',on,{once:true})});
 document.querySelectorAll('.zoom').forEach(z=>z.classList.add('sh'))}
// drag the sheet down to dismiss it
{const sh=$('sheet');let y0=null,dy=0;
 sh.addEventListener('pointerdown',ev=>{if(innerWidth>860||sh.scrollTop>0||ev.target.closest('button,a'))return;y0=ev.clientY;dy=0});
 sh.addEventListener('pointermove',ev=>{if(y0===null)return;dy=ev.clientY-y0;
  if(dy>0){sh.style.transform=`translateY(${dy}px)`;if(dy>6)sh.setPointerCapture?.(ev.pointerId)}});
 const end=()=>{if(y0===null)return;const d=dy;y0=null;
  if(d>90)return close();
  sh.animate([{transform:`translateY(${Math.max(0,d)}px)`},{transform:'translateY(0)'}],{duration:220,easing:'cubic-bezier(.22,1,.36,1)'});
  sh.style.transform=''};
 sh.addEventListener('pointerup',end);sh.addEventListener('pointercancel',end)}
const RMo=matchMedia('(prefers-reduced-motion:reduce)');
function close(){const sh=$('sheet');
 if(sh.hidden)return;
 if(RMo.matches||innerWidth>860){sh.hidden=true;drawRibbon()}
 else{sh.classList.add('down');
  sh.animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(24px)',opacity:0}],{duration:180,easing:'ease-in'})
   .onfinish=()=>{sh.hidden=true;sh.classList.remove('down');sh.style.transform=''};}
 mark([]);document.querySelectorAll('.zoom').forEach(z=>z.classList.remove('sh'));trail=[];setTimeout(drawRibbon,240)}
$('sheet').onclick=ev=>{if(ev.target.closest('.x'))return close();
 if(ev.target.closest('.bk')){
  if(trail.length>1){trail.pop();return open(trail[trail.length-1])}
  return close()}
 const zb=ev.target.closest('[data-zoom]');
 if(zb){const z=zb.dataset.zoom;close();
  if(z.startsWith('v:'))return box(...VW[z.slice(2)]);
  const[a,b]=z.split(' ').map(Number),k=mz.k*2.8;
  return mz.to($('map').clientWidth/2-a*k,$('map').clientHeight/2-b*k,k)}
 const pb=ev.target.closest('[data-pl]');
 if(pb)return openPlace(pb.dataset.pl);
const b=ev.target.closest('[data-p]');if(b){open(b.dataset.p);const n=nodes.filter(n=>n.id===b.dataset.p);if(n.length&&!$('tree').hidden){const z=n[0],a=(z.a0+z.a1)/2,r=rad(z.depth)+(z.depth?TH/2:0),w=$('fan').clientWidth,h=$('fan').clientHeight,k=Math.max(fz.k,.9),wide=innerWidth>=760;fz.set((wide?(w-350)/2:w/2)-r*Math.cos(a)*k,(wide?h/2:h*.18)-r*Math.sin(a)*k,k)}}};
addEventListener('keydown',ev=>{if(ev.key==='Escape')close()});
// back closes the page you are reading before it leaves the app
let pushed=0;
const markHist=()=>{if(pushed)return;try{history.pushState({r:1},'');pushed=1}catch(x){}};
addEventListener('popstate',()=>{pushed=0;
 if(!$('lb').hidden)return lbClose();
 if(!$('srch').hidden)return closeSearch();
 if(!$('sheet').hidden){if(trail.length>1){trail.pop();return open(trail[trail.length-1])}return close()}});
// places: name, lon, lat, label anchor, dx, dy, region
const PL={},pls=PLACES,RG=REGIONS;
const mx=l=>l*10,my=l=>-Math.log(Math.tan(Math.PI/4+l*Math.PI/360))*1800/Math.PI;
pls.forEach(a=>PL[a[0]]={id:a[0],n:a[1],x:mx(a[2]),y:my(a[3]),an:a[4],dx:a[5],dy:a[6],r:a[7]});
const EV=[];Object.values(P).forEach(p=>{if(p.bp&&p.b)EV.push([+yr(p.b),p.bp,'Born',[p.id]]);if(p.dp&&p.d)EV.push([+yr(p.d),p.dp,'Died',[p.id]])});M.forEach(m=>m[4]&&EV.push([m[3],m[4],'Married',[m[0],m[1]]]));ARRIVALS.forEach(a=>EV.push(a));EV.push([2024,'edinburgh','Born',['wilf'],1],[2023,'halifax','Born',['asha'],1]);EV.sort((a,b)=>a[0]-b[0]);
// every country's rings; the big landmasses also carry an engraved coastal halo
const CRINGS=CN.flatMap(c=>c[1]);
const CBIG=CRINGS.filter(r=>r.length>1400);
const lakes=['-92.1 46.75,-90.8 46.95,-90.4 46.57,-88.4 47.3,-87.4 46.5,-85 46.5,-84.8 47.4,-86 48.7,-88.5 48.6,-90.5 47.6','-84.7 45.8,-83.4 45.1,-83.9 43.7,-82.5 43.05,-81.7 44,-80 44.6,-81 46,-84 46','-83.4 41.7,-81.5 41.6,-79 42.7,-80.5 42.7,-82.8 42.1','-79.7 43.25,-76.3 43.5,-76.5 44.1,-79.3 43.7','-88.48 44.19,-88.36 44.17,-88.33 44,-88.4 43.8,-88.5 43.85,-88.53 44.02'];
const lines=['-67.8 45.7,-67.45 45.6,-67.4 45.15,-66.97 44.82','-67.8 45.7,-67.79 47.07,-69.05 47.43,-70 46.7,-70.3 45.9,-71.1 45.3,-74.7 45','-64.35 45.98,-64.05 46.03'];
const pathOf=(s,z)=>'M'+s.split(',').map(q=>{const[a,b]=q.split(' ').map(Number);return mx(a).toFixed(3)+' '+my(b).toFixed(3)}).join('L')+(z?'Z':'');
const A=PL.tobermory,B=PL.lunenburg;
$('map').innerHTML=`<g id="grat"></g><g id="mg">${CBIG.map(s=>`<path class="hach h3" d="${pathOf(s,1)}"/>`).join('')}${CBIG.map(s=>`<path class="hach h2" d="${pathOf(s,1)}"/>`).join('')}${CBIG.map(s=>`<path class="hach h1" d="${pathOf(s,1)}"/>`).join('')}${CRINGS.map(s=>`<path class="land" d="${pathOf(s,1)}"/>`).join('')}${lakes.map(s=>`<path class="lake" d="${pathOf(s,1)}"/>`).join('')}${lines.map(s=>`<path class="ln" d="${pathOf(s)}"/>`).join('')}<g id="arcs"></g><path class="trip" id="trip" d="M${A.x} ${A.y}Q${(A.x+B.x)/2} ${Math.min(A.y,B.y)-170} ${B.x} ${B.y}"/></g><g id="mp"></g><g id="deco"></g>`;
const ARC=Object.values(P).filter(p=>p.bp&&p.dp&&PL[p.bp].r!=='ns'&&PL[p.dp].r==='ns').map(p=>[+yr(p.d),PL[p.bp],PL[p.dp]]);
let Y=NOW;const geoN=[['Atlantic Ocean',-38,48,.3,6],['Norwegian Sea',2,66.5,1.2,14],['North Sea',3,56.5,2,16],['Mahone Bay',-64.27,44.42,60,900],['Lunenburg County',-64.62,44.42,30,220],['Sound of Mull',-5.95,56.59,60,900],['Vestfjorden',14.3,67.95,18,260],['Roaringwater Bay',-9.45,51.52,70,900],['Canal do Faial',-28.58,38.54,120,900]];
const mz=pz($('map'),.2,400,drawPl);
const GSTEP=k=>k>=260?.1:k>=90?.25:k>=34?.5:k>=13?1:k>=5?2:k>=1.6?5:10;
const dms=(d,ns)=>{const a=Math.abs(d),w=Math.floor(a+1e-9),m=Math.round((a-w)*60);
 return (m?w+'\u00b0'+String(m).padStart(2,'0')+"'":w+'\u00b0')+(d<0?ns[1]:d>0?ns[0]:'')};
function drawGrat(v){const W=$('map').clientWidth,H=$('map').clientHeight,st=GSTEP(v.k),o=[];
 const lon0=Math.ceil(((-v.x/v.k)/10)/st)*st, lon1=((W-v.x)/v.k)/10;
 for(let g=lon0;g<=lon1;g+=st){const X=mx(g)*v.k+v.x;
  o.push(`<line class="gr" x1="${X.toFixed(1)}" y1="0" x2="${X.toFixed(1)}" y2="${H}"/>`);
  o.push(`<text class="grl" x="${(X+4).toFixed(1)}" y="13">${dms(+g.toFixed(4),'EW')}</text>`)}
 const ilat=y=>(Math.atan(Math.exp(-y*Math.PI/1800))*360/Math.PI-90);
 const latT=ilat((0-v.y)/v.k), latB=ilat((H-v.y)/v.k);
 for(let g=Math.ceil(latB/st)*st;g<=latT;g+=st){const Yp=my(g)*v.k+v.y;
  o.push(`<line class="gr" x1="0" y1="${Yp.toFixed(1)}" x2="${W}" y2="${Yp.toFixed(1)}"/>`);
  o.push(`<text class="grl" x="4" y="${(Yp-4).toFixed(1)}" opacity="${Yp>H-110?0:1}">${dms(+g.toFixed(4),'NS')}</text>`)}
 $('grat').innerHTML=o.join('')}
function drawDeco(v){const W=$('map').clientWidth,H=$('map').clientHeight;
 const latm=Math.max(.2,Math.cos((Math.atan(Math.exp(-((H/2-v.y)/v.k)*Math.PI/1800))*360/Math.PI-90)*Math.PI/180));
 const kmpx=111.32*latm/(10*v.k);
 const want=[1,2,5,10,20,50,100,200,500,1000,2000],target=96*kmpx;
 let km=want.find(x=>x>=target)||2000, px=km/kmpx;
 if(px>190){km=want[Math.max(0,want.indexOf(km)-1)];px=km/kmpx}
 const x0=W-px-72,y0=H-18;
 const cart=(v.k<.55&&W>300)?
  `<g class="cart" transform="translate(${(W*.5).toFixed(0)} ${(H*.74).toFixed(0)})">`+
  `<rect x="-124" y="-44" width="248" height="88"/>`+
  `<rect class="in" x="-118" y="-38" width="236" height="76"/>`+
  `<text class="t1" y="-14">THE WREN FAMILY</text>`+
  `<text class="t2" y="6">their places</text>`+
  `<text class="t3" y="26">${FIRST} \u2014 ${NOW}</text></g>`:'';
 $('deco').innerHTML=cart+
  `<g class="rose" transform="translate(${W-30} 42)"><circle r="15"/><path d="M0 -15L3.6 0L0 15L-3.6 0Z" class="nd"/>`+
  `<path d="M-15 0L0 3.2L15 0L0 -3.2Z" class="ed"/><text y="-19">N</text></g>`+
  `<g class="scl"><line x1="${x0}" y1="${y0}" x2="${x0+px}" y2="${y0}"/>`+
  `<line x1="${x0}" y1="${y0-5}" x2="${x0}" y2="${y0+5}"/>`+
  `<line x1="${x0+px}" y1="${y0-5}" x2="${x0+px}" y2="${y0+5}"/>`+
  `<line x1="${x0+px/2}" y1="${y0-3}" x2="${x0+px/2}" y2="${y0+3}"/>`+
  `<text x="${x0+px/2}" y="${y0-9}">${km>=1?km:km}\u2009km</text></g>`}
function drawPl(v=mz){if(!v)return;drawGrat(v);drawDeco(v);$('mg').setAttribute('transform',`translate(${v.x} ${v.y}) scale(${v.k})`);const by={};EV.forEach(q=>{if(q[0]<=Y)(by[q[1]]??=[]).push(q)});const far=v.k<2.6;let h=geoN.filter(g=>v.k>g[3]&&v.k<g[4]).map(g=>`<text class="geo" x="${mx(g[1])*v.k+v.x}" y="${my(g[2])*v.k+v.y}">${g[0]}</text>`).join('');
 $('arcs').innerHTML=v.k<60?ARC.filter(a=>a[0]<=Y).map(([,a,b])=>`<path class="arc" d="M${a.x} ${a.y}Q${(a.x+b.x)/2} ${Math.min(a.y,b.y)-Math.abs(a.x-b.x)*.18} ${b.x} ${b.y}"/>`).join(''):'';$('trip').style.display=Y>=1884&&v.k<60?'':'none';
 const got=[],lb=[],hit=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
 let pts=far?Object.entries(RG).map(([k,g])=>({x:mx(g[1]),y:my(g[2]),n:pls.reduce((t,a)=>t+(a[7]===k?(by[a[0]]||[]).length:0),0),l:g[0],key:k,at:`data-r="${k}"`,an:{ns:'end',sc:'end',no:'end',ie:'end',az:'start'}[k]||'middle',dx:{ns:-1,sc:-1,no:-1,ie:-1,az:1}[k]||0,dy:{ns:.3,sc:.1,no:.3,ie:1,az:.3}[k]||2.2})).filter(p=>p.n):Object.entries(by).map(([k,l])=>{const p=PL[k];return{x:p.x,y:p.y,n:l.length,l:p.n.split(/,| \(/)[0],at:`data-l="${k}"`,key:k,an:p.an,dx:p.dx,dy:p.dy}});
 pts.sort((a,b)=>b.n-a.n).forEach(p=>{p.X=p.x*v.k+v.x;p.Y=p.y*v.k+v.y;const q=!far&&got.find(o=>Math.hypot(o.X-p.X,o.Y-p.Y)<25);if(q){q.n+=p.n;q.c=1;(q.mem=q.mem||[q.key]).push(p.key)}else got.push(p)});
 got.forEach(p=>{p.r=Math.min(far?14:20,9+Math.sqrt(p.n)*1.6);lb.push([p.X-p.r,p.Y-p.r,p.X+p.r,p.Y+p.r])});
 got.forEach(p=>{let tx=p.dx*(p.r+5),ty=p.dy*14;const w=p.l.length*7.4;if(p.an==='end'&&p.X+tx<w&&p.X>0){p.an='middle';tx=Math.max(0,w/2+6-p.X);ty=p.r+15} // no room on the left: write it underneath
  const x0=p.X+tx-(p.an==='end'?w:p.an==='middle'?w/2:0),b=[x0,p.Y+ty-12,x0+w,p.Y+ty+3],t=far||!lb.some(o=>hit(b,o));if(t)lb.push(b);
  h+=`<g class="pl" ${p.c?`data-m="${p.mem.join('|')}" data-c="${p.x} ${p.y}"`:p.at} transform="translate(${p.X.toFixed(1)} ${p.Y.toFixed(1)})"><circle class="tgt" r="${(p.r+14).toFixed(1)}"/><circle r="${p.r}"/><text class="ct" y="4">${p.n}</text>${t?`<text x="${tx}" y="${ty}" text-anchor="${p.an}">${p.l}${p.c?' area':''}</text>`:''}</g>`});
 $('mp').innerHTML=h}
function box(a,b,c,d){const w=$('map').clientWidth,h=$('map').clientHeight,x0=mx(a),x1=mx(c),y0=my(d),y1=my(b),k=Math.min(w/(x1-x0),h/(y1-y0));mz.set(w/2-(x0+x1)/2*k,h/2-(y0+y1)/2*k,k)}
const VW={all:[-73,6,21,71],ns:[-65,44.05,-63.1,44.85],sc:[-7.6,55.7,-2.6,58.5],no:[3,59.6,18,69.2],ie:[-10,51.2,-7.8,52.1],az:[-28.9,38.3,-28,38.75]};
$('views').innerHTML=[['all','The whole journey'],['ns','Nova Scotia'],['sc','Scotland'],['no','Norway'],['ie','West Cork'],['az','The Azores']].map(b=>`<button data-b="${b[0]}">${b[1]}</button>`).join('');
$('views').onclick=ev=>{const b=ev.target.closest('button');if(b){close();box(...VW[b.dataset.b])}};
// The markers are redrawn while the finger moves, so by the time a click would
// be worked out the element it started on is gone and no click arrives. Act on
// pointerup instead, using whatever the finger first went down on.
let mdown=null;
$('map').addEventListener('pointerdown',ev=>{mdown=ev.target},true);
$('map').addEventListener('pointerup',ev=>{
 const g=(ev.target.closest&&ev.target.closest('.pl'))||(mdown&&mdown.closest&&mdown.closest('.pl'));
 mdown=null;
 if(!g||!mz.tap())return; // a cluster or a country: say which places are under it, don't just zoom
 const plist=(keys,title,zoom)=>{
  const rows=keys.map(k=>[k,EV.filter(q=>q[1]===k&&q[0]<=Y).length]).filter(z=>z[1]).sort((a,b)=>b[1]-a[1]);
  $('sheet').innerHTML=`<button class="x" aria-label="Close">\u00d7</button><h2>${e(title)}</h2>`+
   `<p>${rows.length} place${rows.length===1?'':'s'} here, ${rows.reduce((t,z)=>t+z[1],0)} event${rows.reduce((t,z)=>t+z[1],0)===1?'':'s'}. Tap one to see who.</p>`+
   `<div class="chips">${rows.map(([k,c])=>`<button data-pl="${k}">${e(PL[k].n.split(/,| \(/)[0])}<small>${c}</small></button>`).join('')}</div>`+
   (zoom?`<p style="margin-top:14px"><button class="tog" data-zoom="${zoom}">Zoom in here</button></p>`:'');
  show()};
 if(g.dataset.m){const[a,b]=g.dataset.c.split(' ').map(Number);
  return plist([...new Set(g.dataset.m.split('|'))],'These places',a+' '+b)}
 if(g.dataset.r){const rk=g.dataset.r;
  return plist([...new Set(pls.filter(a=>a[7]===rk).map(a=>a[0]))],RG[rk]?RG[rk][0]:'Here','v:'+rk)}
return openPlace(g.dataset.l)},true);
function openPlace(k){const l=EV.filter(q=>q[1]===k&&q[0]<=Y);
 $('sheet').innerHTML=`<button class="x" aria-label="Close">×</button><h2>${PL[k].n}</h2>${['Born','Settled (about)','Married','Died'].map(t=>{const z=l.filter(q=>q[2]===t);return z.length?`<h3>${t}</h3><div class="chips">${z.map(q=>`<button data-p="${q[3][0]}">${e(q[3].map(i=>P[i].n).join(' and '))}<small>${q[4]?'':q[0]}</small></button>`).join('')}</div>`:''}).join('')}${l.length?'':'<p>Nothing recorded here yet by '+Y+'.</p>'}`;show()}

// ---------- search, from wherever you are ----------
const norm=t=>(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function openSearch(){markHist();$('srch').hidden=false;drawRibbon();$('sq').value='';$('sres').innerHTML='';
 setTimeout(()=>$('sq').focus(),40)}
function closeSearch(){$('srch').hidden=true;drawRibbon()}
$('find').onclick=openSearch;
$('sx').onclick=closeSearch;
$('sq').oninput=()=>{
 const q=norm($('sq').value).trim();
 if(q.length<2){$('sres').innerHTML='<p style="color:var(--soft);margin-top:18px">Two letters or more.</p>';return}
 const ppl=Object.values(P).filter(x=>norm(x.n).includes(q)||norm(PL[x.bp]?.n).includes(q)||norm(PL[x.dp]?.n).includes(q)).slice(0,30);
 const plc=pls.filter(a=>norm(a[1]).includes(q)).filter((a,i,z)=>z.findIndex(b=>b[0]===a[0])===i).slice(0,15);
 const sto=Object.entries(FACTS).filter(([k,v])=>P[k]&&v.some(t=>norm(t).includes(q))).slice(0,15);
 let h='';
 if(ppl.length)h+='<div class="sg">People</div>'+ppl.map(x=>
   `<button data-sp="${x.id}">${e(x.n)}<small>${e([REL[x.id],x.b?yr(x.b):''].filter(Boolean).join(' \u00b7 '))}</small></button>`).join('');
 if(plc.length)h+='<div class="sg">Places</div>'+plc.map(a=>
   `<button data-sl="${a[0]}">${e(a[1])}</button>`).join('');
 if(sto.length)h+='<div class="sg">Stories</div>'+sto.map(([k,v])=>{
   const line=v.find(t=>norm(t).includes(q))||'';
   return `<button data-sp="${k}">${e(P[k].n)}<small>${e(line.slice(0,110))}${line.length>110?'\u2026':''}</small></button>`}).join('');
 $('sres').innerHTML=h||'<p style="color:var(--soft);margin-top:18px">Nothing found.</p>'};
$('sres').onclick=ev=>{const b=ev.target.closest('[data-sp],[data-sl]');if(!b)return;
 closeSearch();
 if(b.dataset.sp){trail=[];return open(b.dataset.sp)}
 const k=b.dataset.sl;tab('places');setTimeout(()=>{const q=PL[k];if(!q)return;
  const z=Math.max(mz.k,26);mz.to($('map').clientWidth/2-q.x*z,$('map').clientHeight/2-q.y*z,z);
  setTimeout(()=>openPlace(k),420)},260)};
addEventListener('keydown',ev=>{if(ev.key==='Escape'&&!$('srch').hidden)closeSearch()});

// ---------- every photograph, and holding one up to the light ----------
const ALLPIC=[];
(function(){const ord=Object.keys(PIC).sort((a,b)=>(P[a]?.n||'').localeCompare(P[b]?.n||''));
 ord.forEach(id=>{if(!P[id])return;(PIC[id]||[]).forEach(([f,c])=>ALLPIC.push({f,c,id}))})})();
function drawPlates(){
 $('pcount').textContent=ALLPIC.length+' in all, of '+new Set(ALLPIC.map(x=>x.id)).size+' people';
 $('pgrid').innerHTML=ALLPIC.map((x,i)=>
  `<button data-lb="${i}"><span class="mt"><img src="img/${x.f}" alt="${x.c.replace(/"/g,'&quot;')}" loading="lazy"></span>`+
  `<figcaption>${e(P[x.id].n)}</figcaption></button>`).join('')}
$('pgrid').onclick=ev=>{const b=ev.target.closest('[data-lb]');if(b)lbOpen(+b.dataset.lb)};

let lbAt=-1,lbSet=ALLPIC;
function lbOpen(i,set){lbSet=set||ALLPIC;lbAt=i;markHist();
 $('lb').hidden=false;lbPaint();drawRibbon()}
function lbPaint(){const x=lbSet[lbAt];if(!x)return;
 $('lbm').innerHTML=`<img src="img/${x.f}" alt="${(x.c||'').replace(/"/g,'&quot;')}">`;
 $('lbc').innerHTML=`<b style="display:block;font-style:normal;font-size:9.5px;letter-spacing:.28em;text-transform:uppercase;color:#A3917A;margin-bottom:7px;font-weight:400">${e(P[x.id]?.n||'')}</b>${e(x.c||'')}`;
 $('lb').querySelector('.lbp').disabled=lbAt<=0;
 $('lb').querySelector('.lbf').disabled=lbAt>=lbSet.length-1}
function lbClose(){$('lb').hidden=true;drawRibbon()}
function lbStep(d){const j=lbAt+d;if(j<0||j>=lbSet.length)return;lbAt=j;lbPaint()}
$('lb').onclick=ev=>{
 if(ev.target.closest('.lbp'))return lbStep(-1);
 if(ev.target.closest('.lbf'))return lbStep(1);
 if(ev.target.closest('.lbx')||ev.target.id==='lb'||ev.target.closest('figcaption'))return lbClose()};
$('lbm').onclick=()=>lbClose();
addEventListener('keydown',ev=>{if($('lb').hidden)return;
 if(ev.key==='Escape')lbClose();
 if(ev.key==='ArrowLeft')lbStep(-1);
 if(ev.key==='ArrowRight')lbStep(1)});
// a photograph on a person's page opens at full size
$('sheet').addEventListener('click',ev=>{const f=ev.target.closest('.pics figure');
 if(!f||!cur||!PIC[cur])return;
 const set=PIC[cur].map(([ff,cc])=>({f:ff,c:cc,id:cur}));
 const i=[...f.parentNode.children].indexOf(f);
 lbOpen(Math.max(0,i),set)},true);
$('yr').oninput=()=>{Y=+$('yr').value;$('yo').textContent=Y;drawPl()};
let tm=0;const stop=()=>{clearInterval(tm);tm=0;$('play').textContent='Play'};
$('play').onclick=()=>{if(tm)return stop();if(Y>=NOW)$('yr').value=$('yr').min;$('play').textContent='Pause';tm=setInterval(()=>{$('yr').value=+$('yr').value+1;$('yr').oninput();if(Y>=NOW)stop()},55)};
document.querySelectorAll('.zoom').forEach(z=>z.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;const h=z.dataset.z==='fan'?fz:mz,f=b.textContent==='+'?1.6:1/1.6;h.zoomTo?h.zoomTo(f,undefined,undefined,300):h.zoom(f)});
// people
function list(){const q=$('q').value.toLowerCase().trim();const l=Object.values(P).filter(p=>(!$('st').checked||p.facts)&&(!$('pc').checked||PIC[p.id])&&(p.n+' '+(PL[p.bp]?.n||'')+' '+(PL[p.dp]?.n||'')).toLowerCase().includes(q)).sort((a,b)=>a.n.localeCompare(b.n));$('list').innerHTML=l.map(p=>`<button data-p="${p.id}">${e(p.n)}${p.facts?' <span class="star" aria-label="has a story">★</span>':''}${PIC[p.id]?' <span class="cam" aria-label="has a photograph">\u25c9</span>':''}<small>${e(REL[p.id]||'')} · ${span(p)}</small></button>`).join('')||'<p>No one matches that search.</p>'}
$('q').oninput=$('st').onchange=$('pc').onchange=list;list();$('list').onclick=ev=>{const b=ev.target.closest('[data-p]');if(b)open(b.dataset.p)};
$('curio').onclick=ev=>{const b=ev.target.closest('[data-p]');if(b)open(b.dataset.p)};
for(const q of['hist','tl'])$(q).onclick=ev=>{const b=ev.target.closest('[data-p]');if(b)open(b.dataset.p)};
document.querySelectorAll('.fns li').forEach(li=>{const k=li.dataset.k,v=S[k];if(!v)return;
 li.innerHTML=v[1]?`<a href="${v[1]}" target="_blank" rel="noopener">${v[0]}</a>`:v[0]});
const TOL=document.querySelector('.tline'),TEV=[...TOL.querySelectorAll('.ev')];
TEV.forEach(li=>{const m=[...li.querySelector('.dt').textContent.matchAll(/\d{4}/g)];li.dataset.y=m.length?+m[m.length-1][0]:0});
let tOrd=1,tCen=0,tReady=0;
const cens=[...new Set(TEV.map(l=>Math.floor(l.dataset.y/100)*100))].sort((a,b)=>a-b);
$('tc').innerHTML=`<button data-c="0" aria-pressed="true">All centuries</button>`+cens.map(c=>`<button data-c="${c}">${c}s</button>`).join('');
function trend(){const hs=$('hx').getAttribute('aria-pressed')==='true';
 TEV.forEach(li=>{li.hidden=(!hs&&li.classList.contains('h'))||(tCen&&Math.floor(li.dataset.y/100)*100!==tCen)});
 const was=new Map();if(tReady&&!RMo.matches)TEV.forEach(li=>{if(!li.hidden)was.set(li,li.getBoundingClientRect().top)});
 [...TEV].sort((a,b)=>(a.dataset.y-b.dataset.y)*tOrd).forEach(li=>TOL.appendChild(li));
 if(tReady&&!RMo.matches)requestAnimationFrame(()=>TEV.forEach(li=>{if(li.hidden)return;
  const o=was.get(li);
  if(o===undefined){li.animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease'});return}
  const d=o-li.getBoundingClientRect().top;
  if(Math.abs(d)>1&&Math.abs(d)<1400)li.animate([{transform:`translateY(${d.toFixed(0)}px)`},{transform:'none'}],{duration:420,easing:'cubic-bezier(.22,1,.36,1)'})}));
 const v=TEV.filter(l=>!l.hidden).length;
 let n=$('tnone');if(!n){n=document.createElement('p');n.id='tnone';n.style.color='var(--soft)';TOL.after(n)}
 n.textContent=v?'':'Nothing in that century.';}
$('hx').onclick=()=>{$('hx').setAttribute('aria-pressed',$('hx').getAttribute('aria-pressed')!=='true');trend()};
$('ts').onclick=()=>{tOrd=-tOrd;$('ts').textContent=tOrd>0?'Oldest first':'Newest first';$('ts').setAttribute('aria-pressed',tOrd<0);trend()};
$('tc').onclick=ev=>{const b=ev.target.closest('[data-c]');if(!b)return;tCen=+b.dataset.c;
 $('tc').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));trend()};
trend();tReady=1;
// ---------- today ----------
const MOS='january february march april may june july august september october november december'.split(' ');
function mdOf(t){if(!t)return null;const v=String(t).toLowerCase();
 let m=v.match(/([a-z]+)\s+(\d{1,2}),?\s+(\d{4})/);          // March 14, 1929
 if(m&&MOS.indexOf(m[1])>=0)return[MOS.indexOf(m[1])+1,+m[2],+m[3]];
 m=v.match(/(\d{1,2})\s+([a-z]+)\s+(\d{4})/);                 // 14 March 1929
 if(m&&MOS.indexOf(m[2])>=0)return[MOS.indexOf(m[2])+1,+m[1],+m[3]];
 return null}

// ---------- the front of the book ----------
// A frontispiece that changes with the day. Only photographs OF somebody:
// no headstones, no obituary cuttings, no scanned records.
const NOTPORTRAIT=/grave|headstone|tomb|cemeter|memorial|marker|burial|monument/i;
const NOTPHOTO=/^(obituary|the newspaper notice|the marriage record)/i;
const FRONTPIC=ALLPIC.filter(x=>!NOTPORTRAIT.test(x.c)&&!NOTPORTRAIT.test(x.f)&&!NOTPHOTO.test(x.c.trim()));
function frontMatter(doy,todayCount){
 const fp=FRONTPIC.length?FRONTPIC[doy%FRONTPIC.length]:null;
 const places=new Set(pls.map(a=>a[0])).size;
 const rows=[
  ['On this day',todayCount+(todayCount===1?' entry':' entries'),'scroll'],
  ['The grove',Object.keys(P).length,'grove'],
  ['Their places',places,'places'],
  ['Index of persons',Object.keys(P).length,'people'],
  ['Photographs',ALLPIC.length,'photos'],
  ['Curiosities &amp; history',document.querySelectorAll('#curio .cur').length||20,'curio']];
 return `<div class="home">
  <div class="htitle">Wren</div>
  <div class="hsub">a family in ${WORDS[GENS]} generations</div>
  ${fp?`<button class="hplate" data-open="${fp.id}">
    <span class="mt"><img src="img/${fp.f}" alt="${fp.c.replace(/"/g,'&quot;')}"></span>
    <span class="hcap">${e(fp.c||P[fp.id].n)}</span></button>`:''}
  <div class="hcont">
   <div class="hch">Contents</div>
   <ul>${rows.map(([t,c,g])=>
    `<li><button data-go="${g}"><span>${t}</span><span class="dt"></span><span class="nn">${c}</span></button></li>`).join('')}</ul>
  </div>
  <div class="himp">${Object.keys(P).length} souls &middot; ${ALLPIC.length} photographs &middot; from ${FIRST}</div>
 </div><div id="feedtop"></div>`}
function feed(){
 const now=new Date(),mo=now.getMonth()+1,dy=now.getDate(),doy=Math.floor((now-new Date(now.getFullYear(),0,0))/864e5);
 const ev=[];
 Object.values(P).forEach(p=>{
  [['b','was born'],['d','died']].forEach(([k,verb])=>{
   const t=mdOf(p[k]);if(t)ev.push({m:t[0],d:t[1],y:t[2],id:p.id,txt:`${p.n.split(',')[0]} ${verb}`})})});
 (typeof M!=='undefined'?M:[]).forEach(x=>{const t=mdOf(x[2]);
  if(t&&P[x[0]]&&P[x[1]])ev.push({m:t[0],d:t[1],y:t[2],id:x[0],mar:x[1],
    txt:`${short(P[x[0]])[0]} ${short(P[x[0]])[1]||''} married ${short(P[x[1]])[0]} ${short(P[x[1]])[1]||''}`.replace(/\s+/g,' ')})});
 const near=(r)=>ev.filter(e=>e.m===mo&&Math.abs(e.d-dy)<=r);
 let hit=near(0),label='On this day';
 if(hit.length<3){const w=near(4);if(w.length>hit.length){hit=w;label='This week'}}
 if(hit.length<3){const mth=ev.filter(e=>e.m===mo);if(mth.length>hit.length){hit=mth;label='This month'}}
 hit.sort((a,b)=>a.y-b.y);
 const withpic=hit.filter(x=>PIC[x.id]);
 const lead=withpic.length?withpic[doy%withpic.length]:(hit.length?hit[doy%hit.length]:null);
 const rest=hit.filter(x=>x!==lead).slice(0,4);
 let cands=Object.keys(PIC).filter(i=>P[i]&&(!lead||i!==lead.id));
 if(cands.length<8)cands=Object.values(P).filter(p=>p.facts||PIC[p.id]).map(p=>p.id);
 const who=cands.length?cands[(doy*7)%cands.length]:null;
 const dstr=d2=>`${d2.d} ${MOS[d2.m-1][0].toUpperCase()+MOS[d2.m-1].slice(1)}`;
 let h=`<div class="fcard"><div class="flab">${label}${lead?' &middot; '+lead.y:''}</div>`;
 const ph=lead&&PIC[lead.id]?PIC[lead.id][0]:null;
 if(ph)h+=`<button class="fmt" data-open="${lead.id}"><i></i><i></i><i></i><i></i><img src="img/${ph[0]}" alt=""><div class="fhand">${e(ph[1])}</div></button>`;
 if(lead){const p=P[lead.id],pl=p.bp&&PL[p.bp]?PL[p.bp].n:'';
  let body=p.facts?String(p.facts[0]||p.facts[1]||''):'';
  if(body.length>165){body=body.slice(0,165);body=body.slice(0,body.lastIndexOf(' '))+'\u2026'}
  if(!body)body=pl;
  h+=`<div class="fhl">${e(lead.txt)}</div><div class="fsub">${label==='On this day'?'':dstr(lead)+'. '}${e(body)}</div>`}
 else h+=`<div class="fhl">${Object.keys(P).length} people, ${WORDS[GENS]} generations</div>`;
 h+=`</div>`;
 if(rest.length){h+=`<div class="fcard"><div class="flab">Also around now</div><ul class="falso">`+
  rest.map(x=>`<li><button data-open="${x.id}"><b>${x.y}</b><span>${e(x.txt)}${label==='On this day'?'':' &middot; '+dstr(x)}</span></button></li>`).join('')+`</ul></div>`}
 if(who){const p=P[who],pc=PIC[who]?PIC[who][0][0]:null;
  h+=`<div class="fcard"><div class="flab">Someone to meet</div>
   <button class="fmeet" data-open="${who}">${pc?`<img src="img/${pc}" alt="">`:''}
   <span style="flex:1"><b>${e(p.n.split(',')[0])}</b><span>${e(span(p))}${p.rel?' &middot; '+e(p.rel):''}${PIC[who]?' &middot; '+PIC[who].length+' photograph'+(PIC[who].length>1?'s':''):''}</span></span></button></div>`}
 h+=`<div class="fcard"><div class="flab">The record</div><div class="fnum">
  <div><b>${Object.keys(P).length}</b><span>people</span></div>
  <div><b>${GENS}</b><span>generations</span></div>
  <div><b>${FIRST}</b><span>earliest</span></div></div></div>`;
 $('feed').innerHTML=frontMatter(doy,hit.length)+h;
 $('feed').onclick=ev2=>{
  const g=ev2.target.closest('[data-go]');
  if(g){const k=g.dataset.go;
   if(k==='scroll'){const n=$('feedtop');return n&&n.scrollIntoView({behavior:RMo.matches?'auto':'smooth',block:'start'})}
   return tab(k)}
  const t=ev2.target.closest('[data-open]');if(t)open(t.dataset.open)}}

// ---------- the grove ----------
const GSIDES=[['j',P[ME].m,470],['c',P[ME].f,930]];
const GW=1400,GH=2100,GBASE=GH-150,GL0=165,GSH=.905;
let gnodes=[],gsegs=[],gmode='leaves',gTips=[];
(function layout(){
 const occ={};
 const place=(id,side,x,y,ang,len,d,par)=>{
  if(!id||!P[id]||d>16)return null;
  const ex=x+Math.cos(ang)*len, ey=y+Math.sin(ang)*len;
  const n={id,side,x,y,ex,ey,d,len,ang,w:Math.max(1.55,27*Math.pow(.735,d))};
  gnodes.push(n);(occ[id]=occ[id]||[]).push(n);
  const p=P[id],sp=.455*Math.pow(.93,d),nl=len*GSH;
  const kids=[[p.f,-1],[p.m,1]].filter(k=>k[0]);
  if(!kids.length)gTips.push(n);
  kids.forEach(([k,sg])=>place(k,side,ex,ey,ang+sg*sp,nl,d+1,n));
  return n};
 GSIDES.forEach(([side,root,bx])=>{
  gsegs.push({x:bx,y:GBASE+78,ex:bx,ey:GBASE,w:31,side:'bark'});
  place(root,side,bx,GBASE,-Math.PI/2,GL0,0,null)});
})();
const gcol=n=>n.side==='bark'?'var(--bark)':n.d<=1?'var(--bark)':`var(--${n.side})`;
const gleaf=s=>`var(--leaf${s})`;
function drawGrove(){
 let h='';
 h+=`<path d="M-400 ${GBASE+78} L${GW+400} ${GBASE+78}" stroke="#A3906E" stroke-width="2.4" opacity=".9"/>`;
 gsegs.forEach(n=>{h+=`<path class="lb" d="M${n.x} ${n.y} L${n.ex} ${n.ey}" stroke="var(--bark)" stroke-width="${n.w}"/>`});
 gnodes.forEach(n=>{
  const mx=(n.x+n.ex)/2+Math.cos(n.ang+1.57)*n.len*.07, my=(n.y+n.ey)/2+Math.sin(n.ang+1.57)*n.len*.07;
  h+=`<path class="lb" d="M${n.x.toFixed(1)} ${n.y.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${n.ex.toFixed(1)} ${n.ey.toFixed(1)}" stroke="${gcol(n)}" stroke-width="${n.w.toFixed(1)}" opacity="${(n.d<=2?1:Math.max(.46,1.06-n.d*.055)).toFixed(2)}"/>`});
 // a point for every person, sitting where their limb ends
 gnodes.forEach(n=>{const p=P[n.id],rr=Math.max(2.6,8.4*Math.pow(.88,n.d));
  h+=`<circle class="gd${PIC[n.id]?' pic':''}${p.facts?' tale':''}" cx="${n.ex.toFixed(1)}" cy="${n.ey.toFixed(1)}" r="${rr.toFixed(1)}" fill="${gcol(n)}"/>`});
 gnodes.forEach(n=>{h+=`<circle class="hit" data-id="${n.id}" cx="${n.ex.toFixed(1)}" cy="${n.ey.toFixed(1)}" r="${Math.max(13,18*Math.pow(.9,n.d)).toFixed(1)}"/>`;
  h+=`<path class="hit" data-id="${n.id}" d="M${n.x.toFixed(1)} ${n.y.toFixed(1)} L${n.ex.toFixed(1)} ${n.ey.toFixed(1)}"/>`});
 $('gsvg').innerHTML=`<g><g id="gp">${h}</g><g id="gf"></g><g id="gt"></g></g>`;
 drawGroveLeaves();drawGroveText()}
function drawGroveLeaves(){
 if(gmode!=='leaves')return $('gf').innerHTML='';
 let h='',k=1;
 gTips.forEach(n=>{for(let i=0;i<5;i++){
  const a=n.ang+((k=(k*9301+49297)%233280)/233280-.5)*1.8, r=6+((k=(k*9301+49297)%233280)/233280)*17;
  const x=n.ex+Math.cos(a)*r, y=n.ey+Math.sin(a)*r;
  h+=`<ellipse class="lf" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="5" ry="2.9" fill="${gleaf(n.side)}" transform="rotate(${(a*57).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`}});
 $('gf').innerHTML=h}
let gK=.3;
function drawGroveText(){
 const o=[],K=gK;
 const placed=[];
 const fits=(x,y,w,h)=>{for(const b of placed){if(Math.abs(x-b.x)<(w+b.w)/2&&Math.abs(y-b.y)<(h+b.h)/2)return false}
  placed.push({x,y,w,h});return true};
 [...gnodes].sort((a,b)=>a.d-b.d||b.len-a.len).forEach(n=>{
  if(n.len*K<86)return;
  const p=P[n.id],nm=short(p);
  const fs=Math.min(13,Math.max(8.5,n.len*.125));
  if(fs*K<8.5)return;
  const dy=Math.max(10,8.4*Math.pow(.88,n.d)+9);
  const two=n.len*K>150&&nm[1];
  const w=Math.max(String(nm[0]).length,two?String(nm[1]).length:0)*fs*.58+6;
  const h=fs*(two?2.3:1.35)+3;
  if(!fits(n.ex,n.ey+dy+h/2-fs*.5,w,h))return;
  o.push(`<g transform="translate(${n.ex.toFixed(1)} ${(n.ey+dy).toFixed(1)})">`
   +`<text class="gn" y="0" style="font-size:${fs.toFixed(1)}px">${e(nm[0])}${p.facts?'<tspan style="fill:var(--hot)"> \u2605</tspan>':''}</text>`
   +(two?`<text class="gy" y="${(fs*1.05).toFixed(1)}" style="font-size:${(fs*.82).toFixed(1)}px">${e(nm[1])}</text>`:'')+`</g>`)});
 $('gt').innerHTML=o.join('')}
const gz=pz($('gsvg'),.05,4,v=>{$('gsvg').firstChild.setAttribute('transform',`translate(${v.x} ${v.y}) scale(${v.k})`);
 const q=Math.round(Math.log2(Math.max(.02,v.k))*5);if(q!==gz._q){gz._q=q;gK=v.k;drawGroveText()}});
const gbox=(()=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
 [...gnodes,...gsegs].forEach(n=>{x0=Math.min(x0,n.x,n.ex);x1=Math.max(x1,n.x,n.ex);y0=Math.min(y0,n.y,n.ey);y1=Math.max(y1,n.y,n.ey)});
 const m=46;return{x:x0-m,y:y0-m,w:x1-x0+m*2,h:y1-y0+m*2}})();
const homeGrove=()=>{const w=$('gsvg').clientWidth,h=$('gsvg').clientHeight;if(!w)return;
 const k=Math.min(w/gbox.w*1.06,h*.82/gbox.h);gK=k;
 (gz.ready?gz.to:gz.set)(w/2-(gbox.x+gbox.w/2)*k, h*.94-(gbox.y+gbox.h)*k, k);gz.ready=1;drawGroveText()};
$('gmode').onclick=ev=>{const b=ev.target.closest('[data-g]');if(!b)return;
 gmode=b.dataset.g;$('gmode').querySelectorAll('.ch').forEach(x=>x.classList.toggle('on',x===b));drawGroveLeaves()};
$('gsvg').addEventListener('click',ev=>{const t=ev.target.closest('[data-id]');if(t&&!gz.moved)open(t.dataset.id)});
drawGrove();

// tabs

/* ---- The family now: descendants of a chosen couple, with photo slots ---- */
{const n=Object.keys(P).length;const el=$('nsoul');
 if(el)el.textContent=n+' souls';
 document.querySelectorAll('.ntot').forEach(b=>b.textContent=n);}
const NOWR=[['angus','nora','c'],['olav','bea','j']];
const NBR={j:'#8A3B2E',c:'#9C7A33',t:'#4A6054'};
let nowRoot=0;
/* birth order where no year is recorded, told by the family */
const ORD={wilf:1,asha:1,theo:1,mila:2};
const ocmp=(a,b)=>{const oa=ORD[a.id]||0,ob=ORD[b.id]||0;
 if(oa&&ob)return oa-ob;
 return (+yr(a.b)||9999)-(+yr(b.b)||9999)};
const kidsOf=id=>Object.values(P).filter(p=>p.f===id||p.m===id).sort(ocmp);
function mates(id){const s=new Set();
 kidsOf(id).forEach(c=>{const o=c.f===id?c.m:c.f;if(o&&o!==id)s.add(o)});
 (typeof M!=='undefined'?M:[]).forEach(x=>{if(x[0]===id&&x[1])s.add(x[1]);if(x[1]===id&&x[0])s.add(x[0])});
 return [...s].filter(x=>P[x])}
const CW=106,CH=58,GX=14,RY=104,PGAP=8;
function layNow(root){
 const nodes=[],links=[];let cur=0;const seen=new Set();
 function shift(from,dx){for(let i=from;i<nodes.length;i++)nodes[i].x+=dx}
 function unit(id,depth,br){
  if(seen.has(id))return null;seen.add(id);
  const sp=mates(id).filter(x=>!seen.has(x)).slice(0,2),w=CW+sp.length*(CW+PGAP),mark=nodes.length;
  const kids=kidsOf(id);
  let x;
  if(!kids.length){x=cur;cur+=w+GX}
  else{
   const prev=cur,start=nodes.length,cs=[];
   for(const k of kids){const u=unit(k.id,depth+1,br);if(u)cs.push(u)}
   if(!cs.length){x=cur;cur+=w+GX}
   else{
    const l=cs[0].x,r=cs[cs.length-1].x+cs[cs.length-1].w;
    x=(l+r)/2-w/2;
    const dx=Math.max(0,prev-x);
    if(dx){shift(start,dx);cur+=dx;x+=dx;for(const c of cs)c.x+=dx}
    cur=Math.max(cur,x+w+GX);
    for(const c of cs)links.push([x+CW/2,depth*RY+CH,c.x+CW/2,c.y]);
   }
  }
  const y=depth*RY;
  sp.forEach(x=>seen.add(x));nodes.splice(mark,0,{id,x,y,w,br,sp});
  return {id,x,y,w}}
 const [a,b,br]=root;
 const w=b?CW*2+PGAP:CW;
 const start=nodes.length,cs=[];
 cur=0;seen.add(a);if(b)seen.add(b);
 const kids=[...new Set(kidsOf(a).concat(b?kidsOf(b):[]).map(p=>p.id))]
  .sort((x,y)=>ocmp(P[x],P[y]));
 for(const k of kids){const u=unit(k,1,br);if(u)cs.push(u)}
 let x=cs.length?(cs[0].x+cs[cs.length-1].x+cs[cs.length-1].w)/2-w/2:0;
 if(x<0){shift(start,-x);for(const c of cs)c.x+=-x;x=0}
 for(const c of cs)links.push([x+CW/2,CH,c.x+CW/2,c.y]);
 nodes.unshift({id:a,x,y:0,w,br,sp:b?[b]:[],root:1});
 let maxx=0,maxy=0;for(const n of nodes){maxx=Math.max(maxx,n.x+n.w);maxy=Math.max(maxy,n.y+CH)}
 return {nodes,links,w:maxx,h:maxy}}
const nname=p=>{const m=p.n.match(/\(([^)]+)\)/);let x=m?m[1]:p.n.split(/[\s,]+/)[0];const sf=p.n.match(/\b(Jr\.?|Sr\.?|I{2,3}|IV)\b/);return sf?x+' '+sf[1]:x};
function nface(id){const q=PIC[id];
 return q?`<span class="f"><img src="img/${q[0][0]}" alt=""></span>`
         :`<span class="f"><u>${e((P[id].n||'?').replace(/^\W+/,'').charAt(0))}</u></span>`}
function ncard(id,x,y,br,cls){const p=P[id];
 return `<div class="ncard${cls||''}" role="button" tabindex="0" data-p="${id}" style="left:${x}px;top:${y}px;--br:${br}">`
  +nface(id)+`<span class="n"><b>${e(nname(p))}</b><em>${e(span(p))}</em></span>`
  +(p.facts?'<span class="mk">\u2605</span>':'')+`</div>`}
function drawNow(){
 const r=NOWR[nowRoot],L2=layNow(r),br=NBR[r[2]];
 $('nowb').innerHTML=NOWR.map((x,i)=>`<button data-r="${i}" aria-pressed="${i===nowRoot}">`
  +e(nname(P[x[0]])+' & '+nname(P[x[1]]))+'</button>').join('');
 let h='';
 const sv=['<svg width="'+(L2.w+40)+'" height="'+(L2.h+20)+'">'];
 for(const [x1,y1,x2,y2] of L2.links)
  sv.push(`<path d="M${x1} ${y1}V${(y1+y2)/2}H${x2}V${y2}" stroke="#A3906E" stroke-width="1" fill="none"/>`);
 for(const n of L2.nodes) n.sp.forEach((_,i)=>
  sv.push(`<path d="M${n.x+CW*(i+1)+PGAP*i} ${n.y+CH/2}h${PGAP}" stroke="#A3906E" stroke-width="1"/>`));
 sv.push('</svg>');
 for(const n of L2.nodes){
  h+=ncard(n.id,n.x,n.y,br,n.id===ME?' me':'');
  n.sp.forEach((q,i)=>{h+=ncard(q,n.x+(i+1)*(CW+PGAP),n.y,br,q===ME?' me':' sp')})}
 $('nowz').innerHTML=sv.join('')+h;
 $('nowz').style.width=(L2.w+40)+'px';$('nowz').style.height=(L2.h+20)+'px';
 $('nowc').textContent=L2.nodes.reduce((t,n)=>t+1+n.sp.length,0)+' people';
 const st=$('nowpan'),W=st.clientWidth,H=st.clientHeight;
 const k=Math.min(1,Math.max(.6,(W-20)/(L2.w||1)));
 let fx=null;for(const n of L2.nodes){if(n.id===ME||n.sp.includes(ME)){
   fx=n.x+(n.sp.includes(ME)?(n.sp.indexOf(ME)+1)*(CW+PGAP):0)+CW/2;var fy=n.y+CH/2}}
 if(fx==null){fx=L2.w/2;fy=Math.min(L2.h,H/k)/2}
 const X=W/2-fx*k,Y=16;
 nz.halt();nz.to(X,Y,k,0)}
const nz=pz($('nowpan'),.3,2.2,v=>{$('nowz').style.transform=`translate(${v.x}px,${v.y}px) scale(${v.k})`});
/* iOS Safari starts its own gesture on a touch and then fires pointercancel, which kills the drag */
$('nowpan').addEventListener('touchstart',ev=>{if(ev.touches.length<3)ev.preventDefault()},{passive:false});
$('nowpan').addEventListener('touchmove',ev=>ev.preventDefault(),{passive:false});
$('nowb').onclick=ev=>{const b=ev.target.closest('[data-r]');if(!b)return;nowRoot=+b.dataset.r;drawNow()};
$('nowpan').addEventListener('pointerup',ev=>{const b=ev.target.closest&&ev.target.closest('.ncard');
 if(b&&nz.tap&&nz.tap())open(b.dataset.p)},true);
$('nowz').addEventListener('keydown',ev=>{const b=ev.target.closest&&ev.target.closest('.ncard');
 if(b&&(ev.key==='Enter'||ev.key===' ')){ev.preventDefault();open(b.dataset.p)}});
$('now').querySelector('.zoom').onclick=ev=>{const i=[...ev.currentTarget.children].indexOf(ev.target.closest('button'));
 if(i>=0)nz.zoomTo(i?1/1.5:1.5)};

const GRP=[['today','Today',['today']],['tree','Tree',['grove','tree']],['places','Places',['places']],
 ['people','People',['people','photos','now','dna']],['stories','Stories',['curio','hist','tl']]];
const SUBL={tree:'Fan',grove:'Grove',people:'People',photos:'Photos',now:'Family now',dna:'DNA',curio:'Curiosities',hist:'History',tl:'Timeline'};
const ALLS=GRP.flatMap(g=>g[2]);
let seen={},lastOf={};
function tab(v){
 if(!ALLS.includes(v))v='grove';
 const g=GRP.find(x=>x[2].includes(v));lastOf[g[0]]=v;
 for(const x of ALLS)$(x).hidden=x!==v;
 document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-selected',b.dataset.g===g[0]));
 $('subs').innerHTML=g[2].length<2?'':g[2].map(x=>
   `<button data-v="${x}" aria-selected="${x===v}">${SUBL[x]}</button>`).join('');
 close();stop();
 if(!seen[v]){seen[v]=1;if(v==='tree')homeFan();if(v==='grove')homeGrove();if(v==='places')box(...VW.all);if(v==='today')feed();if(v==='photos')drawPlates();if(v==='now')drawNow();stagger(v)}}
function stagger(v){if(RMo.matches)return;
 const sel={curio:'.cur',hist:'article,section#hist>div>*',tl:'.tline .ev',today:'.fcard'}[v];if(!sel)return;
 [...$(v).querySelectorAll(sel)].slice(0,14).forEach((el,i)=>{el.classList.add('stag');el.style.animationDelay=(i*38)+'ms';
  el.addEventListener('animationend',()=>{el.classList.remove('stag');el.style.animationDelay=''},{once:true})})}
document.querySelectorAll('.stage').forEach(st=>{const h=st.querySelector('.hint');if(!h)return;['pointerdown','wheel'].forEach(e=>st.addEventListener(e,()=>h.classList.add('off'),{once:true,passive:true}))});
document.querySelector('nav').onclick=ev=>{const t=ev.target.closest('[data-g]');if(!t)return;
 const g=GRP.find(x=>x[0]===t.dataset.g);go(lastOf[g[0]]||g[2][0])};
$('subs').onclick=ev=>{const t=ev.target.closest('[data-v]');if(t)go(t.dataset.v)};
function go(v){tab(v);try{history.replaceState(null,'','#'+v)}catch{}}
addEventListener('hashchange',()=>tab(location.hash.slice(1)));tab(location.hash.slice(1)||'today');
}