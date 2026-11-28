(()=>{
const R=document.querySelector('.live-run');
if(!R)return;
const rm=matchMedia('(prefers-reduced-motion: reduce)'),ph=matchMedia('(max-width: 639px)');
const q=(s,e=R)=>e.querySelector(s),A=(s,e=R)=>[...e.querySelectorAll(s)];
const NM={prep:'PREP',work:'WORK',rest:'REST'},K=['prep'],D=[10];
for(let n=0;n<8;n++){K.push('work');D.push(20);if(n<7){K.push('rest');D.push(10)}}
const N=K.length,T=D.map((_,n)=>D.slice(n).reduce((a,b)=>a+b));
const W1=2*Math.PI/.3,W2=2*Math.PI/.5,EO=u=>1-(1-u)**1.7,LI=u=>u;
const fm=s=>(s/60|0)+':'+String(s%60).padStart(2,'0');
const S=(w,x=0)=>({w,x,v:0,t:x});
const stp=(s,d)=>{
const o=s.x-s.t,l=s.v+s.w*o,e=Math.exp(-s.w*d);
s.x=s.t+(o+l*d)*e;s.v=(s.v-s.w*l*d)*e;
if(Math.abs(s.x-s.t)<.001&&Math.abs(s.v)<.01){s.x=s.t;s.v=0}
};
const TW=(o,b,d,f)=>{o.a=o.x;o.b=b;o.t=performance.now();o.d=d;o.f=f;kick()};
const dub=(e)=>{const c=e.cloneNode(true);c.classList.remove('lr-on');c.inert=true;e.after(c);return[e,c]};
const H=dub(q('.lr-head')),G=dub(q('.lr-d'));
const P=q('.lr-pp'),pg=q('.lr-pg',P),pf=q('.lr-pf',P),u0=q('.lr-u0',P),u1=q('.lr-u1',P);
const fb=q('feGaussianBlur',P),fa=q('feFuncA',P);
const B=A('.lr-skip').map(el=>({el,f:el.classList.contains('lr-next'),ph:S(W2),ln:S(W1),ck:{x:1},us:A('use',el),g:q('g',el)}));
const dr=S(W1,1),sc=S(W1,1),mg={x:0};
const SP=[dr,sc,...B.flatMap(b=>[b.ph,b.ln])],TS=[mg,...B.map(b=>b.ck)];
let i=1,rem=20,hh=0,dd=0,want=0,vis=0,first=1,iv=0,raf=0,lt=0;
const kick=()=>{if(!raf){lt=performance.now();raf=requestAnimationFrame(fr)}};
const sync=()=>{clearInterval(iv);iv=want&&vis?setInterval(tick,1e3):0};
const sw=(a,b)=>{a.classList.add('lr-on');a.inert=false;b.classList.remove('lr-on');b.inert=true};
const left=()=>fm(T[i]-D[i]+rem)+' left';
function put(h,k){
const n=K[k],x=K[k+1],b=q('b',h);
h.dataset.kind=n;
q('.lr-kind',h).textContent=NM[n];
q('.lr-rep',h).textContent='Rep '+(Math.ceil(k/2)||1)+' of 8';
q('.lr-left',h).textContent=left();
b.textContent=x?NM[x]:'';b.dataset.kind=x||n;
}
function upd(){
q('.lr-left',H[hh]).textContent=left();
G[dd].textContent=rem;
}
function mv(k){
i=k;rem=D[k];
hh^=1;put(H[hh],k);sw(H[hh],H[hh^1]);
dd^=1;G[dd].dataset.kind=K[k];G[dd].textContent=rem;sw(G[dd],G[dd^1]);
R.dataset.kind=K[k];
dr.x=0;dr.v=0;dr.t=1;dr.w=rm.matches?52:W1;
kick();
}
function tick(){--rem>0?upd():mv((i+1)%N)}
function rd(){
const x=dr.x,o=rm.matches?0:45;
G[dd].style.opacity=x;G[dd].style.transform=`translateY(${(1-x)*o}%)`;
G[dd^1].style.opacity=1-x;G[dd^1].style.transform=`translateY(${-x*o}%)`;
}
function rp(){
const p=mg.x;
pg.style.transform=`scale(${sc.x})`;
u0.style.opacity=1-p;u1.style.opacity=p;
if(p>.0005&&p<.9995&&!rm.matches){
const m=.5*Math.max(p,1-p);
fb.setAttribute('stdDeviation',Math.max(.01,8*Math.sin(Math.PI*p)));
fa.setAttribute('slope',60);fa.setAttribute('intercept',-60*m);
pf.setAttribute('filter','url(#lr-liquid)');
}else pf.removeAttribute('filter');
}
function ar(b){
const p=b.ph.x%1,c=b.ck.x,d=b.f?1:-1;
b.us.forEach((u,j)=>{
const t=j&1,k=j>>1,s=(b.f?t:1-t)+p-2*k;
let o=1;
if(s<0)o=Math.max(0,1+s);
if(s>1)o=Math.max(0,2-s);
if(s>1&&s<2)o=Math.min(o,1-c);
if(s<0&&s>-1)o=Math.max(o,c);
u.style.opacity=o;
u.style.transform=`translate(${(t+d*(p-2*k))*26.5}px)`;
});
b.g.style.transform=`translate(${b.ln.x*d}px)`;
}
function fr(n){
const d=Math.min(.05,(n-lt)/1e3);
let g=0;
lt=n;
for(const s of SP)if(s.x!=s.t||s.v){stp(s,d);g=1}
for(const o of TS)if(o.t!=null){
const u=Math.min(1,(n-o.t)/o.d);
o.x=o.a+(o.b-o.a)*o.f(u);
if(u<1)g=1;else o.t=null;
}
rd();rp();B.forEach(ar);
raf=g?requestAnimationFrame(fr):0;
}
function set(w){
want=w;
TW(mg,w?1:0,rm.matches?200:120,rm.matches?EO:LI);
P.setAttribute('aria-label',w?'Pause timer':'Start timer');
P.setAttribute('aria-pressed',!!w);
sync();
}
P.onclick=()=>set(!want);
B.forEach(b=>b.el.onclick=()=>{
mv(b.f?(i+1)%N:Math.max(0,i-1));
sync();
if(rm.matches)return;
b.ph.t=Math.floor(b.ph.x)+1;
b.ck.x=0;TW(b.ck,1,150,EO);
});
[[P,sc,1.19,1],...B.map(b=>[b.el,b.ln,5,0])].forEach(([e,s,a,z])=>{
e.onpointerdown=()=>{if(!rm.matches){s.t=a;kick()}};
['up','cancel','leave'].forEach(k=>e['onpointer'+k]=()=>{s.t=z;kick()});
});
new IntersectionObserver(([e])=>{
vis=e.isIntersecting;
if(vis&&first){first=0;if(!rm.matches&&!ph.matches)set(1)}
sync();
},{threshold:.2}).observe(R);
rd();rp();B.forEach(ar);
})();
