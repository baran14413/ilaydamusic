// alanadi.com/#admin → yönetim paneli
const toAdmin=()=>{if(location.hash.toLowerCase()==='#admin')location.replace('/admin')};addEventListener('hashchange',toAdmin);toAdmin();
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
// Plak açılışı
const intro=$('#intro'),deck=$('.deck'),vinyl=$('.vinyl');let raf,ctx,timers=[],busy=false;
const later=(f,ms)=>timers.push(setTimeout(f,ms));
function reset(){timers.forEach(clearTimeout);cancelAnimationFrame(raf);ctx?.close();ctx=null;busy=false;deck.className='deck';deck.style.transform='';intro.classList.remove('gone');vinyl.style.transform=''}
function finish(){sessionStorage.intro=1;intro.classList.add('gone');later(()=>{intro.hidden=true;reset();document.body.style.overflow=''},1000)}
function crackle(){ctx=new AudioContext();const b=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()-.5)*.012+(Math.random()<.0002?(Math.random()-.5)*.5:0);const n=ctx.createBufferSource();n.buffer=b;n.connect(ctx.destination);n.start()}
function open(){if(busy)return;busy=true;deck.style.transform='';deck.classList.add('open');
 later(()=>{let a=0,v=0,last=performance.now();const spin=t=>{const dt=Math.min(.05,(t-last)/1000);last=t;v+=(200-v)*dt*1.3;a+=v*dt;vinyl.style.transform=`rotate(${a}deg)`;raf=requestAnimationFrame(spin)};raf=requestAnimationFrame(spin)},1500);
 later(()=>deck.classList.add('playing'),2400);later(crackle,3500);later(()=>deck.classList.add('zoom'),5000);later(finish,5700)}
function show(){reset();intro.hidden=false;document.body.style.overflow='hidden'}
$('.sleeve').onclick=$('#intro>p').onclick=open;$('.skip').onclick=()=>{timers.forEach(clearTimeout);finish()};$('#replay').onclick=show;
intro.onpointermove=e=>{if(!busy&&e.pointerType==='mouse')deck.style.transform=`rotateY(${(e.clientX/innerWidth-.5)*22}deg) rotateX(${(.5-e.clientY/innerHeight)*18}deg)`};
if(location.pathname==='/'&&!sessionStorage.intro)show();
// Kalıcı oynatıcılar
const P={};$$('.player').forEach(el=>{const au=$('audio',el),p=P[el.dataset.kind]={el,au,list:[],i:0};
 p.load=i=>{p.i=(i+p.list.length)%p.list.length;const x=p.list[p.i];au.src=x.src;$('b',el).textContent=x.title;$('small',el).textContent=x.artist;$('img',el).src=x.cover||'data:image/gif;base64,R0lGODlhAQABAAAAACw=';el.hidden=false;au.play()};
 const acts={prev:()=>p.load(p.i-1),next:()=>p.load(p.i+1),back:()=>au.currentTime-=10,fwd:()=>au.currentTime+=10,toggle:()=>au.paused?au.play():au.pause()};
 $$('[data-a]',el).forEach(b=>b.onclick=acts[b.dataset.a]);const fmt=s=>`${s/60|0}:${String(s%60|0).padStart(2,'0')}`;
 au.volume=.8;$('.vol',el).oninput=e=>au.volume=e.target.value;$('.seek',el).oninput=e=>{if(au.duration)au.currentTime=e.target.value/1000*au.duration};
 au.ontimeupdate=()=>{$('.seek',el).value=au.currentTime/au.duration*1000||0;$('.time',el).textContent=fmt(au.currentTime)};
 au.onplay=()=>{$('[data-a=toggle]',el).textContent='⏸';Object.values(P).forEach(o=>o!==p&&o.au.pause())};au.onpause=()=>$('[data-a=toggle]',el).textContent='▶';au.onended=()=>{if(p.i<p.list.length-1)p.load(p.i+1)}});
// Sayfa geçişi (oynatıcı kesilmez)
async function nav(url,push){const m=$('main');m.classList.add('out');try{const r=await fetch(url),d=new DOMParser().parseFromString(await r.text(),'text/html');if(push)history.pushState(0,'',url);m.innerHTML=$('main',d).innerHTML;document.title=d.title;scrollTo(0,0)}catch{location.href=url}m.classList.remove('out')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-play]');if(b){const p=P[b.dataset.play],all=$$(`[data-play=${b.dataset.play}]`);p.list=all.map(x=>({...x.dataset}));p.load(all.indexOf(b));return}
 const a=e.target.closest('a');if(!a||a.target||a.origin!==location.origin||e.metaKey||e.ctrlKey||a.pathname.startsWith('/admin'))return;e.preventDefault();nav(a.href,true)});
onpopstate=()=>nav(location.href);
