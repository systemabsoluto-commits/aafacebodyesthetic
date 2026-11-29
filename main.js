{
  const G=[["t1", "Full face", "full"], ["t2", "Full face", "full"], ["t11", "Full face", "full"], ["t12", "Full face", "full"], ["t3", "Facial profiling", "profile"], ["t4", "Facial profiling", "profile"], ["t5", "Facial profiling", "profile"], ["t7", "Facial profiling", "profile"], ["t8", "Non-surgical rhinoplasty", "rhino"], ["t9", "Non-surgical rhinoplasty", "rhino"], ["t10", "Non-surgical rhinoplasty", "rhino"], ["t13", "Non-surgical rhinoplasty", "rhino"], ["t6", "Chin", "chin"]];
  const card=(g,i)=>`<button class="gitem" data-i="${i}"><img src="images/gallery/${g[0]}.jpg" alt="Before and after: ${g[1]}" loading="lazy"><span>${g[1]}</span></button>`;
  const strip=document.getElementById('strip');
  if(strip){
    strip.innerHTML=G.slice(0,8).map(card).join('');
    const items=[...strip.children];
    const dots=document.getElementById('dots');
    const maxScroll=()=>strip.scrollWidth-strip.clientWidth;
    const cur=()=>{let best=0,d=1e9;items.forEach((it,i)=>{const x=Math.abs(it.offsetLeft-strip.offsetLeft-strip.scrollLeft);if(x<d){d=x;best=i}});return strip.scrollLeft>=maxScroll()-4?items.length-1:best};
    const go=i=>{i=(i+items.length)%items.length;strip.scrollTo({left:Math.min(items[i].offsetLeft-strip.offsetLeft,maxScroll()),behavior:'smooth'})};
    if(dots){
      dots.innerHTML=items.map((_,i)=>`<button aria-label="Slide ${i+1}"></button>`).join('');
      const db=[...dots.children];
      db.forEach((b,i)=>b.addEventListener('click',()=>{go(i);hold()}));
      const mark=()=>{const c=cur();db.forEach((b,i)=>b.setAttribute('aria-current',i===c))};
      let t;strip.addEventListener('scroll',()=>{clearTimeout(t);t=setTimeout(mark,80)},{passive:true});mark();
    }
    const step=d=>{const c=cur();go(d>0&&strip.scrollLeft>=maxScroll()-4?0:c+d)};
    document.getElementById('prev').addEventListener('click',()=>{step(-1);hold()});
    document.getElementById('next').addEventListener('click',()=>{step(1);hold()});
    strip.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();step(1)}if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}});
    const still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let timer=null,paused=false;
    function hold(){paused=true;clearTimeout(timer);timer=setTimeout(()=>paused=false,8000)}
    if(!still){setInterval(()=>{if(!paused&&!document.hidden&&!document.getElementById('lb')?.classList.contains('open'))step(1)},4200)}
    strip.addEventListener('mouseenter',()=>paused=true);
    strip.addEventListener('mouseleave',()=>paused=false);
    strip.addEventListener('touchstart',hold,{passive:true});
  }
  const grid=document.getElementById('ggrid');
  if(grid){
    const fb=[...document.querySelectorAll('.filters button')];
    const render=f=>{grid.innerHTML=G.map((g,i)=>(f==='all'||g[2]===f)?card(g,i):'').join('');fb.forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===f))};
    fb.forEach(b=>b.addEventListener('click',()=>render(b.dataset.f)));
    render('all');
  }
  const lb=document.getElementById('lb');
  if(lb){
    let cur=0,list=[];
    const img=lb.querySelector('img'),cap=lb.querySelector('p');
    const paint=()=>{const g=G[list[cur]];img.src=`images/gallery/${g[0]}.jpg`;img.alt='Before and after: '+g[1];cap.textContent=g[1]+'  ·  '+(cur+1)+' / '+list.length};
    const open=i=>{list=[...document.querySelectorAll('.gitem')].map(b=>+b.dataset.i);cur=Math.max(0,list.indexOf(i));paint();lb.classList.add('open');lb.querySelector('.x').focus()};
    const close=()=>lb.classList.remove('open');
    const mv=d=>{cur=(cur+d+list.length)%list.length;paint()};
    document.addEventListener('click',e=>{const b=e.target.closest('.gitem');if(b)open(+b.dataset.i)});
    lb.querySelector('.x').addEventListener('click',close);
    lb.querySelector('.l').addEventListener('click',()=>mv(-1));
    lb.querySelector('.r').addEventListener('click',()=>mv(1));
    lb.addEventListener('click',e=>{if(e.target===lb)close()});
    document.addEventListener('keydown',e=>{if(!lb.classList.contains('open'))return;if(e.key==='Escape')close();if(e.key==='ArrowRight')mv(1);if(e.key==='ArrowLeft')mv(-1)});
  }
  const tabs=[...document.querySelectorAll('.tab')];
  if(tabs.length){
    const show=id=>{if(!document.getElementById('tab-'+id))return;tabs.forEach(t=>{const on=t.id==='tab-'+id;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;document.getElementById(t.getAttribute('aria-controls')).hidden=!on})};
    tabs.forEach((t,i)=>{
      t.addEventListener('click',()=>show(t.id.slice(4)));
      t.addEventListener('keydown',e=>{const n=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!n)return;const nt=tabs[(i+n+tabs.length)%tabs.length];show(nt.id.slice(4));nt.focus()});
    });
    const fromHash=()=>show(location.hash.slice(1));
    fromHash();window.addEventListener('hashchange',fromHash);
  }
  const sl=document.getElementById('slides');
  if(sl){
    const ss=[...sl.children],hb=[...document.querySelectorAll('#hnav button')],hero=sl.closest('.hero');
    let k=0,t=null;
    const still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const show=i=>{k=(i+ss.length)%ss.length;ss.forEach((s,j)=>s.classList.toggle('on',j===k));hb.forEach((b,j)=>{b.removeAttribute('aria-current');if(j===k){void b.offsetWidth;b.setAttribute('aria-current','true')}})};
    const run=()=>{clearInterval(t);if(still){hero.classList.add('paused');return}t=setInterval(()=>show(k+1),6000)};
    hb.forEach((b,j)=>b.addEventListener('click',()=>{show(j);run()}));
    run();
  }
  const page=document.body.dataset.page;
  document.querySelectorAll('nav.links a').forEach(a=>{if(a.dataset.p===page)a.classList.add('on')});
  const f=document.getElementById('bookForm');
  if(f)f.addEventListener('submit',e=>{e.preventDefault();document.getElementById('sent').style.display='block'});
}
