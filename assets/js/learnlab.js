/* learnlab.js · "מעבדת השרטוט": the learning presentation of a candidate's spec and architecture.
   Contract: window.LAB[slug] (see c/who-answers/lab-second-call.js), plus window.SPEC[slug] and window.ARCH[slug]
   (feature cards, technologies and decisions come from there). Mount: <div id="lab" data-slug="..."></div>.
   Sections: hero · spec (primer, promise, the day as scrollytelling over a data-flow diagram, record, decisions,
   drill, one sentence) · architecture (primer of shapes, break-and-fix scrollytelling over the C4 container
   diagram, chaos, C4 zoom, sequence diagram synced to the container diagram, tool wall, ADRs, draw-it-yourself
   drill, one-minute talk track, printable sheet) · downloads.
   Every animation has a text equivalent and respects prefers-reduced-motion. localStorage only in try/catch. */
/* LLKit: the shared SVG diagram renderer. Used by the lab page and by the journey stations (station.js),
   so the overview and the lab draw the same shapes. FEAT/SHORT give titles to "feat" nodes. */
window.LLKit=function(FEAT,SHORT){
  FEAT=FEAT||{}; SHORT=SHORT||{};
  const RM=matchMedia('(prefers-reduced-motion: reduce)').matches, NS='http://www.w3.org/2000/svg';
  const sv=(t,a)=>{ const e=document.createElementNS(NS,t); if(a) for(const k in a) e.setAttribute(k,a[k]); return e; };
  window.LLKit.uid=window.LLKit.uid||0;
  /* ---------- diagram renderer ---------- */
  const SIZE={feat:[176,58],ext:[150,52],person:[120,74],box:[128,60],db:[128,66],queue:[132,56],sys:[230,96],cmp:[156,58]};
  function Diagram(host,cfg){
    const id='d'+(++window.LLKit.uid), W=cfg.w||(cfg.vb&&cfg.vb[0])||1000, H=cfg.h||(cfg.vb&&cfg.vb[1])||660;
    const svg=sv('svg',{viewBox:'0 0 '+W+' '+H,class:'ll-svg '+(cfg.cls||''),role:'img'});
    svg.setAttribute('aria-label',cfg.label||'שרטוט');
    const defs=sv('defs');
    [['a','ll-arr'],['h','ll-arr-hi'],['r','ll-arr-bad']].forEach(([s,c])=>{
      const m=sv('marker',{id:id+s,viewBox:'0 0 10 10',refX:'9',refY:'5',markerWidth:'7',markerHeight:'7',orient:'auto-start-reverse'});
      m.appendChild(sv('path',{d:'M0,0 L10,5 L0,10 z',class:c})); defs.appendChild(m); });
    svg.appendChild(defs);
    const gB=sv('g',{class:'ll-bands'}), gL=sv('g',{class:'ll-links'}), gN=sv('g',{class:'ll-nodes'});
    svg.append(gB,gL,gN); host.appendChild(svg);
    const N={}, Lk={};
    (cfg.bands||[]).forEach(b=>{ const g=sv('g',{class:'ll-band'}); g.append(sv('rect',{x:8,y:b[1],width:W-16,height:b[2]-b[1],rx:14}));
      const t=sv('text',{x:W-22,y:b[1]+22,class:'ll-band-t','text-anchor':'start'}); t.textContent=b[0]; g.appendChild(t); gB.appendChild(g); });
    (cfg.bounds||[]).forEach(b=>{ const g=sv('g',{class:'ll-bound','data-id':b.id}); g.append(sv('rect',{x:b.x,y:b.y,width:b.w,height:b.h,rx:16}));
      const t=sv('text',{x:b.x+b.w-14,y:b.y+22,class:'ll-bound-t','text-anchor':'start'}); t.textContent=b.t; g.appendChild(t); gB.appendChild(g); N['zone:'+b.id]={g,b}; });
    cfg.nodes.forEach(n=>{
      let [w,h]=SIZE[n.kind]||[130,58]; n.w=w; n.h=h;
      const g=sv('g',{class:'ll-node k-'+n.kind,'data-id':n.id,transform:'translate('+n.x+','+n.y+')',tabindex:cfg.focus?'0':'-1'});
      let title=n.t, sub=n.s;
      if(n.kind==='feat'){ title=SHORT[n.n]||FEAT[n.n].title; sub=''; }
      if(n.kind!=='person'){ const est=Math.max(title.length*8.8,(sub||'').length*6.9)+24; if(est>w){ w=Math.round(est); n.w=w; } }
      if(n.kind==='person'){
        g.append(sv('circle',{cx:0,cy:-22,r:12,class:'ll-shape'}), sv('path',{d:'M-24,10 Q-24,-8 0,-8 Q24,-8 24,10 Z',class:'ll-shape'}));
        const t=sv('text',{y:28,class:'ll-nt','text-anchor':'middle'}); t.textContent=title; g.appendChild(t);
        if(sub){ const s=sv('text',{y:44,class:'ll-ns','text-anchor':'middle'}); s.textContent=sub; g.appendChild(s); }
      } else {
        if(n.kind==='db'){ g.append(sv('path',{d:`M${-w/2},${-h/2+9} v${h-18} a${w/2},9 0 0 0 ${w},0 v${-(h-18)}`,class:'ll-shape'}), sv('ellipse',{cx:0,cy:-h/2+9,rx:w/2,ry:9,class:'ll-shape ll-cap'})); }
        else if(n.kind==='queue'){ g.append(sv('rect',{x:-w/2,y:-h/2,width:w,height:h,rx:h/2,class:'ll-shape'})); [-.25,0,.25].forEach(f=>g.appendChild(sv('line',{x1:w*f,y1:-h/2+6,x2:w*f,y2:-h/2+14,class:'ll-tick'}))); }
        else { g.appendChild(sv('rect',{x:-w/2,y:-h/2,width:w,height:h,rx:n.kind==='ext'?6:12,class:'ll-shape'})); }
        if(n.kind==='feat'){ g.append(sv('circle',{cx:w/2-2,cy:-h/2+2,r:13,class:'ll-num'})); const nt=sv('text',{x:w/2-2,y:-h/2+7,class:'ll-num-t','text-anchor':'middle'}); nt.textContent=n.n; g.appendChild(nt); }
        const t=sv('text',{y:sub?-2:5,class:'ll-nt','text-anchor':'middle'}); t.textContent=title; g.appendChild(t);
        if(sub){ const s=sv('text',{y:17,class:'ll-ns','text-anchor':'middle'}); s.textContent=sub; g.appendChild(s); }
      }
      const badge=sv('g',{class:'ll-badge'}); badge.append(sv('rect',{x:-60,y:h/2+4,width:120,height:20,rx:10}), sv('text',{y:h/2+18,'text-anchor':'middle'})); g.appendChild(badge);
      gN.appendChild(g); N[n.id]={g,n,badge};
      if(cfg.onNode) g.addEventListener('click',()=>cfg.onNode(n.id));
      if(cfg.onNode) g.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); cfg.onNode(n.id); } });
    });
    function clip(n,tx,ty){ const dx=tx-n.x, dy=ty-n.y; if(!dx&&!dy) return [n.x,n.y]; const hw=n.w/2+4, hh=(n.kind==='person'?42:n.h/2)+4;
      const t=Math.min(dx?hw/Math.abs(dx):1e9, dy?hh/Math.abs(dy):1e9); return [n.x+dx*t, n.y+dy*t]; }
    function addLink(l){
      const a=N[l.a].n, b=N[l.b].n, c=l.c||0;
      let d, lx, ly;
      if(l.a===l.b){ d=''; lx=a.x; ly=a.y; }
      else{
        const mx=(a.x+b.x)/2, my=(a.y+b.y)/2, len=Math.hypot(b.x-a.x,b.y-a.y)||1, px=-(b.y-a.y)/len, py=(b.x-a.x)/len;
        const cx=mx+px*c, cy=my+py*c, s=clip(a,cx,cy), e=clip(b,cx,cy);
        d=`M${s[0].toFixed(1)},${s[1].toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${e[0].toFixed(1)},${e[1].toFixed(1)}`;
        lx=.25*s[0]+.5*cx+.25*e[0]; ly=.25*s[1]+.5*cy+.25*e[1];
      }
      const g=sv('g',{class:'ll-link'+(l.dash?' dash':'')+(l.naive?' naive':''),'data-id':l.id});
      const p=sv('path',{d,'marker-end':'url(#'+id+'a)'}); g.appendChild(p);
      if(l.t){ const t=sv('text',{x:lx.toFixed(1),y:(ly+4).toFixed(1),'text-anchor':'middle',class:'ll-lt'}); t.textContent=l.t; g.appendChild(t); }
      gL.appendChild(g); Lk[l.id]={g,p,l};
    }
    (cfg.links||[]).forEach((l,i)=>{ if(Array.isArray(l)) l={id:'e'+i,a:l[0],b:l[1],t:l[2],c:l[3]||0,dash:l[4]==='dash'}; addLink(l); });
    let shown=null;
    function state(o){
      o=o||{};
      const show=o.show?new Set(o.show):null, hi=new Set(o.hi||[]), hiL=new Set(o.hiL||[]), ghost=new Set(o.ghost||[]), marks=o.marks||{};
      for(const k in N){ if(k.startsWith('zone:')) continue; const {g,badge}=N[k];
        const vis=!show||show.has(k)||ghost.has(k);
        const isNew=vis&&shown&&!shown.has(k)&&!ghost.has(k)&&(!show||show.has(k));
        g.classList.toggle('off',!vis); g.classList.toggle('ghost',ghost.has(k)); g.classList.toggle('hi',hi.has(k));
        g.classList.toggle('dim',!!(o.dim&&!hi.has(k)));
        const m=marks[k]; g.classList.remove('m-warn','m-bad','m-ok','m-down');
        if(m){ g.classList.add('m-'+m[0]); badge.querySelector('text').textContent=m[1]; badge.classList.add('on'); } else badge.classList.remove('on');
        if(isNew&&!RM){ g.classList.remove('pop'); g.getBoundingClientRect(); g.classList.add('pop'); }
      }
      for(const k in Lk){ const {g,p,l}=Lk[k];
        const vis=o.links?o.links.includes(k):(!show||(show.has(l.a)&&show.has(l.b)&&!l.naive));
        const was=!g.classList.contains('off');
        g.classList.toggle('off',!vis); g.classList.toggle('hi',hiL.has(k)); g.classList.toggle('dim',!!(o.dim&&!hiL.has(k)));
        p.setAttribute('marker-end','url(#'+id+(hiL.has(k)?'h':'a')+')');
        if(vis&&!was&&!RM&&shown){ const len=p.getTotalLength?p.getTotalLength():300; p.style.transition='none'; p.style.strokeDasharray=len; p.style.strokeDashoffset=len; p.getBoundingClientRect(); p.style.transition='stroke-dashoffset .9s ease'; p.style.strokeDashoffset='0'; setTimeout(()=>{ p.style.strokeDasharray=''; p.style.strokeDashoffset=''; p.style.transition=''; },1000); }
      }
      shown=new Set(show?[...show]:Object.keys(N));
    }
    /* pulse(linkId, icon?, keep?): a token travels along a link; with an icon (emoji or short text) it is a labelled
       chip that stands for the data that moves; keep=true leaves it at the end until the next pulse */
    let keepEl=null; const toks=new Set();
    function pulse(linkId,icon,keep){ const k=Lk[linkId]; if(!k) return; if(icon){ toks.forEach(t=>t.remove()); toks.clear(); keepEl=null; }
      const len=k.p.getTotalLength(); let tok;
      if(icon){ tok=sv('g',{class:'ll-tok'}); tok.appendChild(sv('circle',{r:15})); const tx=sv('text',{y:6}); tx.textContent=icon; tok.appendChild(tx); }
      else tok=sv('circle',{r:6,class:'ll-dot'});
      svg.appendChild(tok); if(icon) toks.add(tok); const place=r=>{ const pt=k.p.getPointAtLength(len*r); if(icon) tok.setAttribute('transform','translate('+pt.x+' '+pt.y+')'); else { tok.setAttribute('cx',pt.x); tok.setAttribute('cy',pt.y); } };
      if(RM){ place(1); if(keep&&icon) keepEl=tok; else tok.remove(); return; }
      const t0=performance.now(), dur=icon?1300:900; (function f(t){ const r=Math.min(1,(t-t0)/dur); place(r); if(r<1) requestAnimationFrame(f); else if(keep&&icon) keepEl=tok; else tok.remove(); })(t0); }
    return {svg,N,Lk,state,pulse,addLink};
  }

  return {Diagram};
};
/* LLMount(slug,{root}) builds the stand-alone lab page; LLMount(slug,{spec:host,arch:host}) builds the lab inside the
   journey reel, right below the spec and architecture stations (Case 06 on). In the reel the hero, table of contents,
   primers and downloads are left out (the station already gave them), and scrollytelling becomes a stepper,
   because the reel sheet clips overflow and a sticky stage cannot stick there. */
window.LLMount=function(slug,opt){
  opt=opt||{}; const reel=!!opt.spec, root=opt.root||null;
  const L=(window.LAB||{})[slug], S=(window.SPEC||{})[slug], A=(window.ARCH||{})[slug];
  if(!L||!S||!A){ (opt.spec||root).textContent='חסרים נתונים למעבדה.'; return; }
  const P=reel?(opt.prefix||slug)+'-':'';
  const OUT={spec:reel?opt.spec:root, arch:reel?opt.arch:root}; let part='spec';
  const put=x=>OUT[part].appendChild(x);
  const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS='http://www.w3.org/2000/svg';
  let uid=0;
  const el=(t,c,h)=>{ const e=document.createElement(t); if(c) e.className=c; if(h!=null) e.innerHTML=h; return e; };
  const sv=(t,a)=>{ const e=document.createElementNS(NS,t); if(a) for(const k in a) e.setAttribute(k,a[k]); return e; };
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const store={ get(k,d){ try{ const v=localStorage.getItem('lab:'+slug+':'+k); return v==null?d:JSON.parse(v); }catch(e){ return d; } },
                set(k,v){ try{ localStorage.setItem('lab:'+slug+':'+k,JSON.stringify(v)); }catch(e){} } };
  const FEAT={}; S.features.forEach(f=>FEAT[f.n]=f);
  const SHORT={}; (A.map||[]).forEach(m=>SHORT[m[0]]=m[1]);
  const TECH=S.techs||{};
  const KIND={shelf:'מהמדף',compose:'מרכיבים',ours:'בונים בעצמנו'};
  const live=el('p','ll-live'); live.setAttribute('aria-live','polite'); live.className='sr-only';

  const {Diagram}=window.LLKit(FEAT,SHORT);

  /* ---------- scrollytelling ---------- */
  function scrolly(sec,steps,stage,onStep){
    if(reel) return stepper(sec,steps,stage,onStep);
    const wrap=el('div','ll-scrolly'), st=el('div','ll-stage'), list=el('div','ll-steps');
    st.appendChild(stage); wrap.append(st,list); sec.appendChild(wrap);
    steps.forEach((s,i)=>{ s.dataset.i=i; list.appendChild(s); });
    let cur=-1;
    const go=i=>{ if(i===cur) return; cur=i; steps.forEach((s,j)=>s.classList.toggle('on',j===i)); onStep(i); };
    const io=new IntersectionObserver(es=>{ es.forEach(e=>{ if(e.isIntersecting) go(+e.target.dataset.i); }); },{rootMargin:'-42% 0px -52% 0px'});
    steps.forEach(s=>io.observe(s)); onStep(0); steps[0].classList.add('on'); cur=0;
    return {go};
  }

  /* ---------- small builders ---------- */
  const glass=t=>t?'<p class="ll-glass"><span aria-hidden="true">'+L.glassIcon+'</span> '+t+'</p>':'';
  function techChip(name){ const T=TECH[name]; const k=T?T.kind:'shelf'; const b=el('button','ll-chip k-'+k,esc(name)); b.type='button';
    b.addEventListener('click',()=>pop(b,'<b>'+esc(name)+'</b> · '+KIND[k]+(T?'<br>'+esc(T.what)+'<br><i>כאן:</i> '+esc(T.here):''))); return b; }
  let popEl=null;
  function pop(anchor,html){ if(popEl) popEl.remove(); popEl=el('div','ll-pop',html+'<button type="button" class="ll-pop-x" aria-label="סגירה">×</button>'); document.body.appendChild(popEl);
    const r=anchor.getBoundingClientRect(); popEl.style.top=(scrollY+r.bottom+8)+'px'; popEl.style.left=Math.max(8,Math.min(innerWidth-popEl.offsetWidth-8,r.left+r.width/2-popEl.offsetWidth/2))+'px';
    popEl.querySelector('button').onclick=()=>{ popEl.remove(); popEl=null; }; }
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&popEl){ popEl.remove(); popEl=null; } });
  document.addEventListener('click',e=>{ if(popEl&&!popEl.contains(e.target)&&!e.target.closest('.ll-chip,.ll-node')){ popEl.remove(); popEl=null; } });

  function featCard(n){
    const f=FEAT[n], c=el('article','ll-fc');
    c.innerHTML=`<header><span class="ll-fn">${n}</span><h4>${esc(f.title)}</h4></header>
      <dl class="ll-four"><div><dt>קלט</dt><dd>${esc(f.io[0])}</dd></div><div><dt>פלט</dt><dd>${esc(f.io[1])}</dd></div>
      <div class="w"><dt>מה</dt><dd>${esc(f.line)}</dd></div><div class="w"><dt>איך</dt><dd><ol>${f.how.map(h=>'<li>'+esc(h)+'</li>').join('')}</ol></dd></div></dl>
      ${glass(esc(f.hook))}
      <details class="ll-more"><summary>הרשומה, הטכנולוגיה, ומה יכול להשתבש</summary>
        <p class="ll-rec-h"><code>${esc(f.data.rec)}</code></p>
        <table class="ll-rec">${f.data.fields.map(x=>'<tr><td><code>'+esc(x[0])+'</code></td><td>'+esc(x[1])+'</td></tr>').join('')}</table>
        <div class="ll-chips"></div>
        <div class="ll-risk"><p><b>מה יכול להשתבש:</b> ${esc(f.threat)}</p><p><b>איך מונעים:</b> ${esc(f.answer)}</p></div>
      </details>`;
    const ch=c.querySelector('.ll-chips'); f.built.forEach(b=>ch.appendChild(techChip(b.name)));
    return c;
  }
  function choiceCards(list,host,skip){
    skip=skip||[]; list.filter((d,i)=>!skip.includes(i)).forEach((d,i)=>{ i+=skip.length;
      const c=el('div','ll-dec'); c.innerHTML=`<p class="ll-dec-q"><b>${i+1}.</b> ${esc(d.q)}</p><p class="ll-dec-h">${esc(d.hint)}</p><div class="ll-dec-o"></div><div class="ll-dec-a" hidden></div>`;
      const o=c.querySelector('.ll-dec-o'), a=c.querySelector('.ll-dec-a');
      d.options.forEach((op,j)=>{ const b=el('button','ll-opt','<b>'+esc(op[0])+'</b><span>'+esc(op[1])+'</span>'); b.type='button';
        b.onclick=()=>{ o.querySelectorAll('button').forEach((x,k)=>{ x.disabled=true; x.classList.toggle('chosen',k===d.chosen); x.classList.toggle('mine',k===j); });
          const story=d.stories&&d.stories[j]; a.hidden=false;
          a.innerHTML=(j===d.chosen?'<p class="ok">גם אנחנו בחרנו כך.</p>':'<p class="no">אנחנו בחרנו אחרת.</p>')+(story?'<p class="ll-story"><b>מה קרה למי שבחר כמוכם (בדוי):</b> '+esc(story)+'</p>':'')+
            '<p><b>'+esc(d.choice)+'</b> '+esc(d.why)+'</p><p class="ll-price">'+esc(d.price)+'</p>'; };
        o.appendChild(b); });
      host.appendChild(c);
    });
  }
  /* reel mode: the same steps as a stepper (stage on top, one step at a time, prev/next) */
  function stepper(sec,steps,stage,onStep){
    const wrap=el('div','ll-stepper'), st=el('div','ll-stage-r'), box=el('div','ll-sbox'), ctl=el('div','ll-sctl');
    st.appendChild(stage); box.setAttribute('aria-live','polite');
    const prev=el('button','ll-btn','→ הקודם'), next=el('button','ll-btn ll-go','הבא ←'), dots=el('div','ll-sdots'); prev.type=next.type='button';
    steps.forEach((s,i)=>{ s.dataset.i=i; const d=el('button','ll-sdot',String(i+1)); d.type='button'; d.setAttribute('aria-label','צעד '+(i+1)); d.onclick=()=>go(i); dots.appendChild(d); });
    const foot=el('div','ll-sfoot'), next2=el('button','ll-btn ll-go','הבא ←'); next2.type='button'; foot.appendChild(next2);
    ctl.append(prev,dots,next); wrap.append(ctl,st,box,foot); sec.appendChild(wrap);
    let cur=-1;
    function go(i){ i=Math.max(0,Math.min(steps.length-1,i)); cur=i; box.innerHTML=''; const c=steps[i]; c.classList.add('on'); box.appendChild(c);
      [...dots.children].forEach((d,j)=>{ d.classList.toggle('on',j===i); d.classList.toggle('done',j<i); d.setAttribute('aria-current',j===i?'step':'false'); });
      prev.disabled=i===0; next.textContent=next2.textContent=i===steps.length-1?'מההתחלה ↺':'הבא ←'; onStep(i); }
    prev.onclick=()=>go(cur-1); next.onclick=()=>go(cur===steps.length-1?0:cur+1);
    next2.onclick=()=>{ go(cur===steps.length-1?0:cur+1); wrap.scrollIntoView({behavior:RM?'auto':'smooth',block:'start'}); };
    go(0); return {go};
  }

  /* ---------- reel mode: the day as one frame ----------
     diagram + the moment's text + the feature at work (input → output, its steps, each step animated, the technology
     on the step that uses it) + the record that the system keeps, filling field by field with a bubble per new field. */
  function howTech(f){ const subs=(f.sub||[]).filter(x=>x[4]==='step'||x[4]==='check'); return f.how.map((h,i)=>{ const id=subs[i]&&subs[i][0]; return (f.tech&&id&&f.tech[id])||[]; }); }
  function techWhat(name){ const T=S.techs||{}; const k=Object.keys(T).find(x=>x===name||x.startsWith(name)); return k?T[k]:null; }
  function featFrame(n){
    const f=FEAT[n], box=el('div','ll-ff'), MA=window.MA, techs=howTech(f);
    box.innerHTML=`<p class="ll-ff-h"><span class="ll-fn">${n}</span>${esc(f.title)}</p><p class="ll-ff-line">${esc(f.line)}</p>
      <div class="ll-io"><span><small>נכנס</small>${esc(f.io[0])}</span><i aria-hidden="true">←</i><span><small>יוצא</small>${esc(f.io[1])}</span></div>
      <div class="ll-ffg"><ol class="ll-hows"></ol><div class="ll-demo"><div class="ll-demo-a"></div><p class="ll-demo-c"></p></div></div>`;
    const ol=box.querySelector('.ll-hows'), demo=box.querySelector('.ll-demo-a'), capt=box.querySelector('.ll-demo-c');
    const anims=(L.spec.howAnim||{})[n]||[];
    f.how.forEach((h,i)=>{ const li=el('li'); const b=el('button','ll-how'); b.type='button'; b.innerHTML='<span>'+esc(h)+'</span>';
      (techs[i]||[]).forEach(t=>{ const c=el('span','ll-tt',esc(t)); c.tabIndex=0; c.setAttribute('role','button'); const W=techWhat(t);
        const open=e=>{ e.stopPropagation(); pop(c,'<b>'+esc(t)+'</b><br>'+esc(W?W.what:'')+(W&&W.here?'<br><i>כאן: '+esc(W.here)+'</i>':'')); };
        c.addEventListener('click',open); c.addEventListener('keydown',e=>{ if(e.key==='Enter') open(e); }); b.appendChild(c); });
      b.onclick=()=>{ go(i); stopAuto(); }; li.appendChild(b); ol.appendChild(li); });
    let cur=-1, auto=null;
    function go(i){ cur=i; ol.querySelectorAll('.ll-how').forEach((b,k)=>{ b.classList.toggle('on',k===i); b.classList.toggle('done',k<i); });
      if(MA){ const a=anims[i]; demo.innerHTML=MA.svg(a?a[0]:MA.pick(f.how[i]),Object.assign({},a&&a[1]||{},{cap:''})); MA.mount(demo); }
      capt.innerHTML='<b>'+(i+1)+' / '+f.how.length+'</b> '+esc(f.how[i]); }
    function stopAuto(){ clearInterval(auto); auto=null; }
    box._start=()=>{ stopAuto(); go(0); if(!RM) auto=setInterval(()=>{ if(!box.isConnected){ stopAuto(); return; } go((cur+1)%f.how.length); },4200); };
    box._stop=stopAuto;
    return box;
  }
  function recLabel(k){ return ((L.spec.recHelp||{})[k]||[])[0]||k; }
  function recVal(v){ if(v&&typeof v==='object') return Array.isArray(v)?v.map(recVal).join(' · '):Object.entries(v).map(([a,b])=>a+': '+(b&&typeof b==='object'?recVal(b):b)).join(' · '); const MON=['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'];
    if(typeof v==='number'&&Math.abs(v)>=10000) return v.toLocaleString('en-US');
    if(typeof v==='string'){ let m=v.match(/^(\d{4})-(\d{2})$/); if(m) return MON[+m[2]-1]+' '+m[1]; m=v.match(/^(\d{4})-(\d{2})-(\d{2})$/); if(m) return (+m[3])+' ב'+MON[+m[2]-1]+' '+m[1]; }
    return String(v); }
  function dayFrame(sec,stage,D,recBox){
    recBox.remove();
    const fr=el('div','ll-dayf'), ctl=el('div','ll-sctl'), g=el('div','ll-dayg'), A=el('div','ll-dayA'), B=el('div','ll-dayB'), F=el('div','ll-dayF'), R=el('div','ll-recb'), foot=el('div','ll-sfoot');
    const prev=el('button','ll-btn','→ הרגע הקודם'), next=el('button','ll-btn ll-go','הרגע הבא ←'), next2=el('button','ll-btn ll-go','הרגע הבא ←'), dots=el('div','ll-sdots'); prev.type=next.type=next2.type='button';
    SP.day.forEach((m,i)=>{ const d=el('button','ll-sdot',String(i+1)); d.type='button'; d.title=m.t; d.setAttribute('aria-label','רגע '+(i+1)+': '+m.t); d.onclick=()=>go(i); dots.appendChild(d); });
    ctl.append(prev,dots,next); B.appendChild(stage); g.append(A,B); foot.appendChild(next2);
    R.innerHTML='<div class="ll-recb-h"><b>'+esc(SP.recordT)+'</b><span>'+esc(SP.recordNote)+'</span></div><div class="ll-recb-rows"></div>';
    const whole=el('button','ll-mini','הצגת כל המפה'); whole.type='button'; let full=false; whole.onclick=()=>{ full=!full; whole.textContent=full?'התמקדות ברגע':'הצגת כל המפה'; fit(); }; B.appendChild(whole);
    fr.append(ctl,g,F,R,foot); sec.appendChild(fr);
    let cur=-1, ff=null, focusIds=new Set();
    const VB=(SP.vb||[1000,660]);
    function fit(){ const svg=D.svg; if(full||!focusIds.size){ svg.setAttribute('viewBox','0 0 '+VB[0]+' '+VB[1]); return; }
      const ns=SP.nodes.filter(n=>focusIds.has(n.id)); let x0=Math.min(...ns.map(n=>n.x))-120, x1=Math.max(...ns.map(n=>n.x))+120, y0=Math.min(...ns.map(n=>n.y))-70, y1=Math.max(...ns.map(n=>n.y))+80;
      let w=Math.max(520,x1-x0), h=Math.max(360,y1-y0); const cx=(x0+x1)/2, cy=(y0+y1)/2; if(w/h<1.15) w=h*1.15; else h=Math.max(h,w/1.6);
      x0=Math.max(0,Math.min(VB[0]-w,cx-w/2)); y0=Math.max(0,Math.min(VB[1]-h,cy-h/2)); svg.setAttribute('viewBox',[x0,y0,Math.min(w,VB[0]),Math.min(h,VB[1])].map(Math.round).join(' ')); }
    function go(i){ i=Math.max(0,Math.min(SP.day.length-1,i)); const prevI=cur; cur=i; const m=SP.day[i];
      [...dots.children].forEach((d,j)=>{ d.classList.toggle('on',j===i); d.classList.toggle('done',j<i); d.setAttribute('aria-current',j===i?'step':'false'); });
      prev.disabled=i===0; next.textContent=next2.textContent=i===SP.day.length-1?'מההתחלה ↺':'הרגע הבא ←';
      A.innerHTML=`<p class="ll-when"><span>רגע ${i+1} מתוך ${SP.day.length}</span>${esc(m.d)}${m.dn?' · '+esc(m.dn):''}</p><h3>${esc(m.t)}</h3><p>${esc(m.p)}</p><p class="ll-why">${esc(m.why)}</p>`;
      F.innerHTML=''; const tabs=el('div','ll-ftabs'); const host=el('div','ll-ffhost');
      const showF=n=>{ if(ff&&ff._stop) ff._stop(); ff=featFrame(n); host.innerHTML=''; host.appendChild(ff); ff._start(); tabs.querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.n===n)); };
      if(m.feats.length>1){ m.feats.forEach(n=>{ const b=el('button','ll-ftab','<span class="ll-fn">'+n+'</span>'+esc(FEAT[n].title)); b.type='button'; b.dataset.n=n; b.onclick=()=>showF(n); tabs.appendChild(b); }); F.appendChild(el('p','ll-ftabs-h','הפיצ\'רים שעובדים ברגע הזה (בחרו):')); F.appendChild(tabs); }
      else F.appendChild(el('p','ll-ftabs-h','הפיצ\'ר שעובד ברגע הזה:'));
      F.appendChild(host); showF(m.feats[0]);
      if(i===SP.day.length-1) A.insertAdjacentHTML('beforeend',q(esc(SP.dayQ)));
      /* diagram */
      const seen=new Set(), curN=m.feats.map(featNode); for(let j=0;j<=i;j++) SP.day[j].feats.forEach(n=>seen.add(featNode(n)));
      const show=[...SP.nodes.filter(n=>n.kind!=='feat').map(n=>n.id),...seen], ghost=SP.nodes.filter(n=>n.kind==='feat'&&!seen.has(n.id)).map(n=>n.id);
      D.state({show,ghost,hi:curN,links:Object.keys(D.Lk).filter(k=>{ const l=D.Lk[k].l; return show.includes(l.a)&&show.includes(l.b); }),hiL:Object.keys(D.Lk).filter(k=>{ const l=D.Lk[k].l; return curN.includes(l.a)||curN.includes(l.b); })});
      focusIds=new Set(curN); Object.values(D.Lk).forEach(x=>{ if(curN.includes(x.l.a)) focusIds.add(x.l.b); if(curN.includes(x.l.b)) focusIds.add(x.l.a); }); fit();
      /* record */
      const rows=R.querySelector('.ll-recb-rows'); rows.innerHTML=''; const acc={}; for(let j=0;j<=i;j++) Object.assign(acc,SP.day[j].rec); const neu=Object.keys(m.rec);
      Object.entries(acc).forEach(([k,v])=>{ const isNew=neu.includes(k); const help=(SP.recHelp||{})[k]; const r=el('div','ll-rr'+(isNew?' new':''));
        r.innerHTML=`<span class="ll-rr-l">${esc(recLabel(k))}<code>${esc(k)}</code></span><span class="ll-rr-v">${esc(recVal(v))}</span>`+(isNew&&help&&help[1]?`<span class="ll-bub">${esc(help[1])}</span>`:'');
        rows.appendChild(r); });
      live.textContent='רגע '+(i+1)+': '+m.t;
    }
    prev.onclick=()=>go(cur-1); next.onclick=()=>go(cur===SP.day.length-1?0:cur+1); next2.onclick=()=>{ go(cur===SP.day.length-1?0:cur+1); fr.scrollIntoView({behavior:RM?'auto':'smooth',block:'start'}); };
    go(0);
  }
  function labIntro(kind){
    const R=(L.reel||{})[kind]||{}; const s=el('section','ll-sec ll-emb-in'); s.id=P+kind;
    s.innerHTML='<p class="ll-k">חלק 2 · המעבדה · '+esc(L[kind].time)+'</p><h2>'+esc(R.t||'')+'</h2>'+(R.p?'<p class="ll-lead">'+esc(R.p)+'</p>':'')+
      (R.list?'<ul class="ll-emb-l">'+R.list.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'');
    if(kind==='spec'){ s.insertAdjacentHTML('beforeend','<div class="ll-cast2"><p class="ll-cast2-h">מי מלווה אותנו במעבדה</p><div>'+L.cast.map(c=>'<div class="ll-who"><b>'+esc(c[0])+'</b><span>'+esc(c[1])+'</span>'+(c[2]?'<small>'+esc(c[2])+'</small>':'')+'</div>').join('')+'</div><small class="ll-cast2-n">'+esc(L.castNote)+'</small></div>');
      const lb=el('label','ll-gl','<input type="checkbox"> <span>'+L.glassIcon+' '+esc(L.glassName)+'</span><small>'+esc(L.glassIntro)+'</small>'); const gt=lb.querySelector('input');
      const gOn=store.get('glass',true); gt.checked=gOn; document.body.classList.toggle('ll-glass-on',gOn); gt.onchange=()=>{ document.body.classList.toggle('ll-glass-on',gt.checked); store.set('glass',gt.checked); }; s.appendChild(lb); }
    return s;
  }
  function sectionHead(id,k,t,p){ const s=el('section','ll-sec'); s.id=P+id; s.innerHTML=`<p class="ll-k">${k}</p><h2>${t}</h2>${p?'<p class="ll-lead">'+p+'</p>':''}`; return s; }
  const q=t=>'<p class="ll-q">'+t+'</p>';

  /* the anchor-budget knob: an illustration calibrated to the two POC points, and says so */
  function knob(host){ const KX=S.knobx, K=KX.K, D=KX.data;
    if(KX.widget==='tsmobilize') return knobMob(host,KX);
    const w=el('div','ll-knob','<h3>'+esc(S.knob.title)+'</h3><p>'+esc(KX.intro)+'</p>');
    const lab=el('label','ll-kn-l'); lab.innerHTML='<span>'+esc(K.size)+'</span><b>0</b>'; const r=el('input'); r.type='range'; r.min=0; r.max=2000; r.step=100; r.value=0; r.setAttribute('aria-label',K.size); lab.appendChild(r); w.appendChild(lab);
    const bars=el('div','ll-kn-bars'); const mk=(n,c)=>{ bars.insertAdjacentHTML('beforeend','<span>'+esc(n)+'</span><div class="ll-kn-b '+c+'"><i></i></div><b></b>'); return [bars.lastChild.previousSibling.firstChild,bars.lastChild]; };
    const [bi,bn]=mk(K.bias,'m'), [ni,nn]=mk(K.noise,'g'), [ti,tn]=mk(K.total,'r'); w.appendChild(bars);
    const out=el('p','ll-kn-out'); out.setAttribute('aria-live','polite'); w.appendChild(out);
    w.insertAdjacentHTML('beforeend','<p class="ll-kn-note">'+esc(KX.dilemma)+'</p><p class="ll-kn-note">מודל להמחשה: ההטיה מכוילת לשתי נקודות מה-POC (בלי עוגן 3.1+, עוגן של 800: 0.8+), ומרווח הטעות לפי מספר התשובות בפאנל. לא תחזית.</p>');
    const bias=n=>0.6+2.5*Math.exp(-n/300);
    const moe=n=>{ const att=D.budget-n*D.cost, resp=Math.max(200,1374*att/D.budget); const deff=n?1.5+300/(n+100):1.5; return 1.96*Math.sqrt(.25/resp)*100*Math.sqrt(deff); };
    function draw(){ const n=+r.value, b=bias(n), m=moe(n), t=Math.sqrt(b*b+(m/1.96)*(m/1.96)); lab.querySelector('b').textContent=n;
      bi.style.width=(b/3.2*100)+'%'; bn.textContent=b.toFixed(1); ni.style.width=(m/6*100)+'%'; nn.textContent='±'+m.toFixed(1); ti.style.width=(t/3.6*100)+'%'; tn.textContent=t.toFixed(1);
      out.textContent=n===0?'בלי עוגן: הפאנל גדול, הרעש קטן, וכל ההטיה של מי שעונה נשארת (3.1 נקודות).':('עוגן של '+n+' איש עולה כמו '+(n*D.cost).toLocaleString('he-IL')+' ניסיונות בפאנל. ההטיה יורדת ל-'+b.toFixed(1)+', מרווח הטעות '+(m>3?'עולה':'כמעט לא זז')+' (±'+m.toFixed(1)+'). טעות כוללת צפויה: '+t.toFixed(1)+'.'); }
    r.oninput=draw; draw(); host.appendChild(w); }

  /* knob for a likely-voter model: how many people with no history show up this year (POC points: 0 and 18) */
  function knobMob(host,KX){ const K=KX.K, D=KX.data;
    const w=el('div','ll-knob','<h3>'+esc(S.knob.title)+'</h3><p>'+esc(KX.intro)+'</p>'+
      '<div class="ll-kn-why"><p><b>מה המחוון מזיז?</b> כמה אנשים שבדרך כלל לא מצביעים באים הפעם בכל זאת (בנקודות אחוז מכלל הבוחרים). 0 זו שנה רגילה. 18 זה גל גדול, כמו 2026.</p>'+
      '<p><b>ולמה הטעות גדלה?</b> המודל נותן לכל אדם משקל לפי מה שעשה בעבר. מי שלא הצביע קודם מקבל משקל נמוך, כי בדרך כלל הוא לא בא. כשהם באים בכל זאת, המודל ממשיך לספור אותם נמוך, והתוצאה שלו מתרחקת ממה שקרה באמת. הסולם 1-10 טועה מסיבה אחרת: כמעט כולם אומרים שיבואו, ולכן גם הוא לא יודע מי באמת יבוא.</p>'+
      '<p><b>איך קוראים את המספרים?</b> זו הטעות, בנקודות אחוז, בשאלה כמה אנשים יבואו להצביע. מינוס פירושו שהסקר חשב שיבואו פחות ממה שבאו. קרוב ל-0 זה טוב.</p></div>');
    const ppl=el('div','ll-kn-ppl'); w.appendChild(ppl);
    const lab=el('label','ll-kn-l'); lab.innerHTML='<span>'+esc(K.mob)+'</span><b>0</b>'; const r=el('input'); r.type='range'; r.min=0; r.max=18; r.step=1; r.value=0; r.setAttribute('aria-label',K.mob); lab.appendChild(r); w.appendChild(lab);
    const bars=el('div','ll-kn-bars'); const mk=(n,c)=>{ bars.insertAdjacentHTML('beforeend','<span>'+esc(n)+'</span><div class="ll-kn-b '+c+'"><i></i></div><b></b>'); return [bars.lastChild.previousSibling.firstChild,bars.lastChild]; };
    const [mi,mn]=mk(K.model,'g'), [si,sn]=mk(K.screen,'m'); w.appendChild(bars);
    const out=el('p','ll-kn-out'); out.setAttribute('aria-live','polite'); w.appendChild(out);
    w.insertAdjacentHTML('beforeend','<p class="ll-kn-note">'+esc(KX.dilemma)+'</p><p class="ll-kn-note">'+esc(S.knob.note||'')+'</p>');
    const lerp=(a,b,t)=>a+(b-a)*t;
    function people(v){ const nNew=Math.round(v/18*8); let h='<div class="ll-kn-row"><span class="ll-kn-lbl">מי שבא להצביע</span><div>';
      for(let i=0;i<12;i++) h+='<i class="reg" title="מצביע רגיל"></i>'; for(let i=0;i<nNew;i++) h+='<i class="new" title="בא בלי היסטוריה"></i>';
      h+='</div></div><div class="ll-kn-row"><span class="ll-kn-lbl">למי המודל מצפה</span><div>'; for(let i=0;i<12;i++) h+='<i class="exp"></i>'; for(let i=0;i<nNew;i++) h+='<i class="miss"></i>';
      ppl.innerHTML=h+'</div></div><p class="ll-kn-key"><i class="reg"></i> מצביע רגיל <i class="new"></i> בא בלי היסטוריה <i class="miss"></i> המודל לא מצפה לו</p>'; }
    function draw(){ const v=+r.value, t=v/18, m=lerp(D.m0,D.m18,t), sc=lerp(D.s0,D.s18,t); lab.querySelector('b').textContent=v; people(v);
      mi.style.width=Math.min(100,Math.abs(m)/7*100)+'%'; mn.textContent=(m>0?'+':'')+m.toFixed(1); si.style.width=Math.min(100,Math.abs(sc)/7*100)+'%'; sn.textContent=(sc>0?'+':'')+sc.toFixed(1);
      out.textContent=v===0?'שנה רגילה: ההיסטוריה טועה ב-0.2 נקודות בלבד, והסולם ב-1.3. ההיסטוריה מנצחת.':(v<6?'גיוס קטן: שתי השיטות מתחילות לפספס, וההיסטוריה עדיין טובה יותר.':'גיוס גדול: מודל ההיסטוריה מפספס ב-'+Math.abs(m).toFixed(1)+' נקודות. הוא צודק לגבי העבר, ודווקא העבר לא חוזר.'); }
    r.oninput=draw; draw(); host.appendChild(w); }
  OUT.spec.appendChild(live);
  if(!reel){
  /* ---------- page ---------- */
  const H=L.hero;
  const hero=el('header','ll-hero',`<p class="ll-k">${esc(H.k)}</p><h1>${esc(H.t)}</h1><p class="ll-lead">${esc(H.p)}</p>
    ${L.from?'<div class="ll-from"><p class="ll-k">ממשיכים מהסקירה</p><p>'+esc(L.from.p)+'</p><ul>'+L.from.seen.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><a href="'+esc(L.from.back)+'">→ חזרה לסקירה במסע</a></div>':''}
    <div class="ll-goals"><b>בסוף העמוד תדעו:</b><ul>${H.goals.map(g=>'<li>'+esc(g)+'</li>').join('')}</ul></div>
    <div class="ll-cast">${L.cast.map(c=>'<span><b>'+esc(c[0])+'</b> '+esc(c[1])+'</span>').join('')}<small>${esc(L.castNote)}</small></div>
    <div class="ll-start"><a class="ll-big" href="#spec"><span>חלק 1</span><b>האפיון</b><i>מה המערכת עושה · ${esc(L.spec.time)}</i></a>
    <a class="ll-big" href="#arch"><span>חלק 2</span><b>הארכיטקטורה</b><i>איך היא בנויה · ${esc(L.arch.time)}</i></a></div>
    <label class="ll-gl"><input type="checkbox" id="ll-glass-t"> <span>${L.glassIcon} ${esc(L.glassName)}</span><small>${esc(L.glassIntro)}</small></label>
    ${q(esc(H.q))}`);
  root.append(hero);
  { const pv=el('div','ll-prev'); hero.insertBefore(pv,hero.firstChild); Diagram(pv,{nodes:L.arch.nodes,links:L.arch.links.filter(l=>!l.naive),bounds:L.arch.bounds,vb:L.arch.vb,label:'השרטוט שתשרטטו בסוף',cls:'arch'}).state({}); pv.insertAdjacentHTML('beforeend','<p>זה השרטוט שתדעו לשרטט לבד בסוף העמוד.</p>'); }
  const gt=hero.querySelector('#ll-glass-t'); const gOn=store.get('glass',true); gt.checked=gOn; document.body.classList.toggle('ll-glass-on',gOn);
  gt.onchange=()=>{ document.body.classList.toggle('ll-glass-on',gt.checked); store.set('glass',gt.checked); };

  /* progress + toc */
  const toc=el('nav','ll-toc'); toc.setAttribute('aria-label','חלקי המעבדה');
  const TOC=[['spec','אפיון'],['s-day','היום'],['s-dec','החלטות'],['s-drill','תרגול'],['arch','ארכיטקטורה'],['a-build','שבור ותקן'],['a-zoom','זום'],['a-seq','רצף'],['a-tools','כלים'],['a-drill','שרטטו'],['a-talk','דקה']];
  toc.innerHTML='<div class="ll-bar"><i></i></div><div class="ll-toc-l">'+TOC.map(t=>'<a href="#'+t[0]+'">'+t[1]+'</a>').join('')+'</div>';
  put(toc);
  addEventListener('scroll',()=>{ const h=document.documentElement, r=Math.min(1,Math.max(0,(scrollY-root.offsetTop)/(root.offsetHeight-innerHeight))); toc.querySelector('.ll-bar i').style.width=(r*100)+'%'; },{passive:true});

  }
  /* ======== SPEC ======== */
  const SP=L.spec;
  const sSpec=sectionHead('spec','חלק 1 · האפיון · '+esc(SP.time),esc(SP.primer.t),SP.primer.p);
  sSpec.insertAdjacentHTML('beforeend','<div class="ll-four-intro">'+SP.primer.four.map((f,i)=>'<div><b>'+esc(f[0])+'</b><span>'+esc(f[1])+'</span></div>').join('')+'</div><p>'+SP.primer.also+'</p>'+q(esc(SP.primer.q))+
    '<div class="ll-promise"><h3>'+esc(SP.promiseT)+'</h3><ol>'+S.promise.map(p=>'<li>'+esc(p)+'</li>').join('')+'</ol></div>');
  if(reel) put(labIntro('spec')); else put(sSpec);

  const sDay=sectionHead('s-day','האפיון · יום אחד במערכת',esc(SP.diagramT),esc(SP.diagramNote));
  put(sDay);
  const stage1=el('div','ll-stage-in'); const D1=Diagram(stage1,{nodes:SP.nodes,links:SP.links,bands:SP.bands,label:'תרשים זרימת הנתונים של '+L.name,focus:1,
    onNode:id=>{ const n=SP.nodes.find(x=>x.id===id); if(n&&n.kind==='feat'){ const f=FEAT[n.n]; pop(D1.N[id].g,'<b>'+n.n+'. '+esc(f.title)+'</b><br>'+esc(f.line)); } }});
  const recBox=el('div','ll-recbox','<p class="ll-recbox-h">'+esc(SP.recordT)+'</p><pre></pre>'); stage1.appendChild(recBox);
  const featNode=n=>'f'+n;
  const daySteps=SP.day.map((m,i)=>{ const s=el('div','ll-step');
    s.innerHTML=`<p class="ll-date">${esc(m.d)}</p><h3>${esc(m.t)}</h3><p>${esc(m.p)}</p><p class="ll-why">${esc(m.why)}</p>`;
    m.feats.forEach(n=>s.appendChild(featCard(n)));
    if(i===SP.day.length-1) s.insertAdjacentHTML('beforeend',q(esc(SP.dayQ)));
    return s; });
  function recAt(i){ const o={}; for(let j=0;j<=i;j++) Object.assign(o,SP.day[j].rec); return {o,neu:Object.keys(SP.day[i].rec)}; }
  if(reel){ dayFrame(sDay,stage1,D1,recBox); } else scrolly(sDay,daySteps,stage1,i=>{
    const seen=new Set(), cur=SP.day[i].feats.map(featNode);
    for(let j=0;j<=i;j++) SP.day[j].feats.forEach(n=>seen.add(featNode(n)));
    const show=[...SP.nodes.filter(n=>n.kind!=='feat').map(n=>n.id),...seen], ghost=SP.nodes.filter(n=>n.kind==='feat'&&!seen.has(n.id)).map(n=>n.id);
    D1.state({show,ghost,hi:cur,links:SP.links.map((l,k)=>'e'+k).filter(k=>{ const l=D1.Lk[k].l; return show.includes(l.a)&&show.includes(l.b); }),hiL:Object.keys(D1.Lk).filter(k=>{ const l=D1.Lk[k].l; return cur.includes(l.a)||cur.includes(l.b); })});
    const r=recAt(i), json=JSON.stringify(r.o,null,2).split('\n').map(line=>{ const k=(line.match(/^\s*"([^"]+)"/)||[])[1]; return r.neu.includes(k)&&/^ {2}"/.test(line)?'<mark>'+esc(line)+'</mark>':esc(line); }).join('\n');
    recBox.querySelector('pre').innerHTML=json;
    live.textContent='רגע '+(i+1)+': '+SP.day[i].t;
  });
  if(!reel) sDay.insertAdjacentHTML('beforeend','<p class="ll-note">'+esc(SP.recordNote)+'</p>');

  const sDec=sectionHead('s-dec','האפיון · החלטות',esc(SP.decT),esc(SP.decP)); if(SP.decSeen) sDec.insertAdjacentHTML('beforeend','<p class="ll-seen">'+esc(SP.decSeen)+'</p>'); choiceCards(S.decisions,sDec,SP.decSkip); if(SP.knob&&S.knobx) knob(sDec); put(sDec);

  const sDr=sectionHead('s-drill','האפיון · תרגול',esc(SP.drill.t),esc(SP.drill.p));
  const drillBox=el('div','ll-quiz'); let score=0, done=0;
  SP.drill.items.forEach((it,i)=>{ const c=el('div','ll-qi','<p><b>'+(i+1)+'.</b> '+esc(it[0])+'</p><div class="ll-qo"></div><p class="ll-qr" hidden></p>');
    const o=c.querySelector('.ll-qo');
    for(let n=1;n<=10;n++){ const b=el('button','ll-fbtn','<b>'+n+'</b> '+esc(SHORT[n]||'')); b.type='button';
      b.onclick=()=>{ if(c.dataset.done) return; c.dataset.done=1; done++; const ok=n===it[1]; if(ok) score++;
        b.classList.add(ok?'ok':'no'); o.querySelectorAll('button')[it[1]-1].classList.add('ok');
        const r=c.querySelector('.ll-qr'); r.hidden=false; r.innerHTML=(ok?'נכון. ':'לא בדיוק. ')+'פיצ\'ר '+it[1]+', '+esc(FEAT[it[1]].title)+': '+esc(FEAT[it[1]].answer);
        if(done===SP.drill.items.length) sc.textContent='צדקתם ב-'+score+' מתוך '+done+'.'; };
      o.appendChild(b); }
    drillBox.appendChild(c); });
  const sc=el('p','ll-score'); sDr.append(drillBox,sc); sDr.insertAdjacentHTML('beforeend',q(esc(SP.drill.q)));
  const say=el('div','ll-say','<h3>'+esc(SP.sayT)+'</h3><p>'+esc(SP.say.p)+'</p>');
  SP.say.opts.forEach(o=>{ const b=el('button','ll-opt','<span>'+esc(o[0])+'</span>'); b.type='button'; b.onclick=()=>{ say.querySelectorAll('.ll-opt').forEach(x=>x.classList.remove('ok','no')); b.classList.add(o[1]?'ok':'no'); say.querySelector('.ll-say-r').textContent=o[2]; }; say.appendChild(b); });
  say.appendChild(el('p','ll-say-r')); sDr.appendChild(say);
  sDr.insertAdjacentHTML('beforeend','<div class="ll-bridge">'+esc(SP.endQ)+(reel?'':' <a href="#arch">לחלק 2 ←</a>')+'</div>');
  put(sDr);

  /* ======== ARCH ======== */
  part='arch';
  const AR=L.arch;
  const sArch=sectionHead('arch','חלק 2 · הארכיטקטורה · '+esc(AR.time),esc(AR.primer.t),esc(AR.primer.p));
  const leg=el('div','ll-legend');
  AR.primer.shapes.forEach(s=>{ const c=el('div','ll-leg'); const svg=sv('svg',{viewBox:'0 0 120 70'}); const g=sv('g',{transform:'translate(60,35)'});
    const k=s[0];
    if(k==='person'){ g.append(sv('circle',{cx:0,cy:-14,r:9,class:'ll-shape'}),sv('path',{d:'M-18,14 Q-18,-2 0,-2 Q18,-2 18,14 Z',class:'ll-shape'})); }
    else if(k==='db'){ g.append(sv('path',{d:'M-34,-16 v32 a34,7 0 0 0 68,0 v-32',class:'ll-shape'}),sv('ellipse',{cx:0,cy:-16,rx:34,ry:7,class:'ll-shape ll-cap'})); }
    else if(k==='queue'){ g.append(sv('rect',{x:-40,y:-15,width:80,height:30,rx:15,class:'ll-shape'})); }
    else if(k==='bound'){ g.append(sv('rect',{x:-52,y:-28,width:104,height:56,rx:10,class:'ll-bshape'})); }
    else if(k==='arrow'){ g.append(sv('path',{d:'M-45,6 L40,6',class:'ll-lshape'}),sv('path',{d:'M40,1 L50,6 L40,11 z',class:'ll-arr'})); const t=sv('text',{y:-4,'text-anchor':'middle',class:'ll-lt'}); t.textContent='"תיקים"'; g.appendChild(t); }
    else g.append(sv('rect',{x:-44,y:-20,width:88,height:40,rx:k==='ext'?4:10,class:'ll-shape'+(k==='ext'?' ext':'')}));
    svg.appendChild(g); c.appendChild(svg); c.insertAdjacentHTML('beforeend','<b>'+esc(s[1])+'</b><span>'+esc(s[2])+'</span>'); leg.appendChild(c); });
  sArch.appendChild(leg); sArch.insertAdjacentHTML('beforeend','<p>'+AR.primer.seq+'</p>'+q(esc(AR.primer.q)));
  if(reel) put(labIntro('arch')); else put(sArch);

  /* break and fix */
  const sB=sectionHead('a-build','הארכיטקטורה · שבור ותקן',esc(AR.buildT),esc(AR.buildP)); put(sB);
  const stage2=el('div','ll-stage-in'); const D2=Diagram(stage2,{nodes:AR.nodes,links:AR.links,bounds:AR.bounds,vb:AR.vb,label:'שרטוט הרכיבים של '+L.name,cls:'arch'});
  const cap2=el('p','ll-cap2'); stage2.appendChild(cap2);
  const bSteps=AR.build.map((b,i)=>{ const s=el('div','ll-step'+(b.fail?'':' last'));
    s.innerHTML=`<p class="ll-date">צעד ${i}</p><h3>${esc(b.t)}</h3><p>${b.p}</p>${b.tech?'<div class="ll-chips"></div>':''}${glass(esc(b.glass))}${b.fail?'<div class="ll-fail"><b>ואז זה נשבר:</b> '+esc(b.fail)+'</div>':''}${q(esc(b.q))}`;
    if(b.tech){ const ch=s.querySelector('.ll-chips'); b.tech.forEach(t=>ch.appendChild(techChip(t))); }
    return s; });
  scrolly(sB,bSteps,stage2,i=>{
    const show=new Set(), links=new Set();
    for(let j=0;j<=i;j++){ AR.build[j].add.forEach(x=>show.add(x)); AR.build[j].links.forEach(x=>links.add(x)); (AR.build[j].drop||[]).forEach(x=>links.delete(x)); }
    D2.state({show:[...show],links:[...links],hi:AR.build[i].add,hiL:AR.build[i].links});
    cap2.textContent=show.size+' רכיבים · '+links.size+' חצים';
    live.textContent='צעד '+i+': '+AR.build[i].t;
  });

  /* chaos: switch one component off and read, beside the diagram, what it normally does, who is hit, and the price */
  const sC=el('div','ll-sub'); sC.innerHTML='<h3>'+esc(AR.chaosT)+'</h3><p>'+esc(AR.chaosP)+'</p>';
  const FAIL=Object.assign({},A.fail,AR.failExtra||{});
  const cWrap=el('div','ll-chw'), cSide=el('div','ll-chs'), cHost=el('div','ll-chaos'), cMsg=el('div','ll-chaos-m'); cMsg.setAttribute('aria-live','polite');
  const ids=AR.nodes.filter(n=>FAIL[n.id]).map(n=>n.id);
  const chPick=el('div','ll-chp'); chPick.innerHTML='<p class="ll-chp-h">בחרו רכיב לכבות:</p>';
  ids.forEach(id=>{ const n=AR.nodes.find(x=>x.id===id); const b=el('button','ll-chb'+(n.kind==='miss'?' miss':''),esc((A.cards[id]||{}).name||n.t)); b.type='button'; b.dataset.id=id; b.onclick=()=>off(id); chPick.appendChild(b); });
  const nav=el('div','ll-chn'), cPrev=el('button','ll-btn','→ הקודם'), cNext=el('button','ll-btn ll-go','לכבות את הבא ←'), cAll=el('button','ll-btn','להדליק הכול'); cPrev.type=cNext.type=cAll.type='button'; nav.append(cPrev,cAll,cNext);
  const nm=id=>{ const c=A.cards[id], n=AR.nodes.find(x=>x.id===id); return (c&&c.name)||(n&&n.t)||id; };
  let ci=-1;
  function off(id){ ci=ids.indexOf(id); const f=FAIL[id]; const marks=Object.assign({[id]:['down','כבוי']},f.marks||{}); D3.state({marks});
    chPick.querySelectorAll('.ll-chb').forEach(b=>b.classList.toggle('on',b.dataset.id===id));
    const hit=Object.entries(f.marks||{}); const card=A.cards[id]||{};
    cMsg.innerHTML='<p class="ll-ch-t"><span>כבוי</span>'+esc(nm(id))+'</p>'+(((AR.plain||{})[id]||card.role)?'<p><b>מה הוא עושה בדרך כלל:</b> '+esc((AR.plain||{})[id]||card.role)+'</p>':'')+
      '<p><b>אילו רכיבים נפגעים:</b> '+(hit.length?hit.map(([k,m])=>'<span class="ll-hit '+m[0]+'">'+esc(nm(k))+': '+esc(m[1])+'</span>').join(' '):'אף רכיב אחר לא נעצר.')+'</p>'+
      '<p class="ll-price"><b>מה המחיר:</b> '+esc((AR.pays||{})[id]||f.text)+'</p>'+((AR.pays||{})[id]?'<p class="ll-chx"><b>מה המערכת עושה בינתיים:</b> '+esc(f.text)+'</p>':'');
    live.textContent=nm(id)+' כבוי. '+f.text; }
  const D3=Diagram(cHost,{nodes:AR.nodes,links:AR.links.filter(l=>!l.naive),bounds:AR.bounds,vb:AR.vb,label:'ניסוי כאוס',cls:'arch',focus:1,onNode:id=>{ if(FAIL[id]) off(id); else cMsg.innerHTML='<p>אדם לא "נופל". נסו רכיב.</p>'; }});
  D3.state({}); cMsg.innerHTML='<p>בחרו רכיב, או לחצו "לכבות את הבא". תראו כאן מה הוא עושה בדרך כלל, מי נפגע כשהוא כבוי, ומה המחיר.</p>';
  cNext.onclick=()=>off(ids[(ci+1)%ids.length]); cPrev.onclick=()=>off(ids[(ci-1+ids.length)%ids.length]); cAll.onclick=()=>{ ci=-1; D3.state({}); chPick.querySelectorAll('.ll-chb').forEach(b=>b.classList.remove('on')); cMsg.innerHTML='<p>הכול עובד.</p>'; };
  cSide.append(chPick,cMsg,nav); cWrap.append(cSide,cHost); sC.append(cWrap); sC.insertAdjacentHTML('beforeend',q(esc(AR.chaosQ))); sB.appendChild(sC);

  /* C4 zoom */
  const sZ=sectionHead('a-zoom','הארכיטקטורה · C4',esc(AR.zoomT),esc(AR.zoomP)); put(sZ);
  const zt=el('div','ll-tabs'), zh=el('div','ll-zoom'), zp=el('p','ll-zp');
  const zL1=el('div','ll-zl'), zL2=el('div','ll-zl'), zL3=el('div','ll-zl');
  Diagram(zL1,{nodes:AR.l1.nodes,links:AR.l1.links,label:'רמה 1'}).state({});
  Diagram(zL2,{nodes:AR.nodes,links:AR.links.filter(l=>!l.naive),bounds:AR.bounds,vb:AR.vb,label:'רמה 2',cls:'arch'}).state({hi:AR.l3.hi||['alloc']});
  const z3=Diagram(zL3,{nodes:AR.l3.nodes,links:AR.l3.links,label:'רמה 3'}); z3.state({});
  zh.append(zL1,zL2,zL3);
  const ZT=[['רמה 1 · הקשר',zL1,AR.l1.p],['רמה 2 · רכיבים',zL2,AR.l2p],['רמה 3 · '+(AR.l3.title||'בתוך המקצה'),zL3,AR.l3.p]];
  ZT.forEach((z,i)=>{ const b=el('button','ll-tab',esc(z[0])); b.type='button'; b.onclick=()=>{ zt.querySelectorAll('button').forEach((x,j)=>x.classList.toggle('on',i===j)); ZT.forEach((y,j)=>{ y[1].classList.toggle('on',i===j); }); zp.textContent=z[2]; }; zt.appendChild(b); });
  sZ.append(zt,zh,zp); zt.firstChild.click();
  sZ.insertAdjacentHTML('beforeend',q('כשמסבירים את המערכת למישהו שלא מכיר אותה, איזו רמה מציגים ראשונה, ולמה?'));

  /* sequence */
  const sQ=sectionHead('a-seq','הארכיטקטורה · תרשים רצף',esc(AR.seqT),esc(AR.seqP)); put(sQ);
  const qt=el('div','ll-tabs'), qwrap=el('div','ll-seqwrap'), qL=el('div','ll-seq'), qR=el('div','ll-seqmini');
  const DM=Diagram(qR,{nodes:AR.nodes,links:AR.links.filter(l=>!l.naive),bounds:AR.bounds,vb:AR.vb,label:'שרטוט רכיבים מסונכרן',cls:'arch mini'}); DM.state({});
  qwrap.append(qL,qR);
  const ctl=el('div','ll-seqctl','<button type="button" class="ll-btn ll-play">▶ נגן</button><input type="range" min="0" value="0" aria-label="שלב ברצף"><span class="ll-seqn"></span>');
  const qcap=el('p','ll-seqcap'); sQ.append(qt,ctl,qcap,qwrap); sQ.insertAdjacentHTML('beforeend',q(esc(AR.seqQ)));
  const lanes=AR.lanes, LX={}, SW=1000, lw=SW/lanes.length;
  lanes.forEach((l,i)=>LX[l[0]]=SW-lw*(i+.5));
  let seq=null, sI=0, timer=null;
  function drawSeq(s){
    seq=s; qL.innerHTML=''; const Hh=90+s.msgs.length*50; const svg=sv('svg',{viewBox:`0 0 ${SW} ${Hh}`,class:'ll-svg seq',role:'img','aria-label':'תרשים רצף: '+s.t});
    const id='sq'+(++uid); const m=sv('marker',{id,viewBox:'0 0 10 10',refX:'9',refY:'5',markerWidth:'7',markerHeight:'7',orient:'auto-start-reverse'}); m.appendChild(sv('path',{d:'M0,0 L10,5 L0,10 z',class:'ll-arr'})); const df=sv('defs'); df.appendChild(m); svg.appendChild(df);
    lanes.forEach(l=>{ const x=LX[l[0]]; svg.append(sv('rect',{x:x-lw/2+6,y:10,width:lw-12,height:32,rx:8,class:'ll-lane-h'}), sv('line',{x1:x,y1:42,x2:x,y2:Hh-10,class:'ll-life'})); const t=sv('text',{x,y:31,'text-anchor':'middle',class:'ll-nt'}); t.textContent=l[1]; svg.appendChild(t); });
    s.msgs.forEach((mm,i)=>{ const y=74+i*50, a=LX[mm[0]], b=LX[mm[1]], g=sv('g',{class:'ll-msg','data-i':i});
      if(mm[0]===mm[1]){ g.append(sv('path',{d:`M${a},${y-8} h-34 v16 h34`,class:'ll-mp','marker-end':'url(#'+id+')'})); const t=sv('text',{x:a-40,y:y+4,'text-anchor':'start',class:'ll-mt'}); t.textContent=mm[2]; g.appendChild(t); }
      else { g.appendChild(sv('line',{x1:a,y1:y,x2:b+(b>a?-4:4),y2:y,class:'ll-mp','marker-end':'url(#'+id+')'})); const tw=mm[2].length*7.6/2+6, cx=Math.min(SW-tw,Math.max(tw,(a+b)/2)); const t=sv('text',{x:cx,y:y-8,'text-anchor':'middle',class:'ll-mt'}); t.textContent=mm[2]; g.appendChild(t); }
      const n=sv('text',{x:SW-8,y:y+4,'text-anchor':'start',class:'ll-mn'}); n.textContent=i+1; g.appendChild(n);
      svg.appendChild(g); });
    qL.appendChild(svg); const r=ctl.querySelector('input'); r.max=s.msgs.length-1; seqGo(0);
  }
  function seqGo(i){ sI=i; const mm=seq.msgs[i]; ctl.querySelector('input').value=i; ctl.querySelector('.ll-seqn').textContent=(i+1)+' / '+seq.msgs.length;
    qL.querySelectorAll('.ll-msg').forEach(g=>{ const k=+g.dataset.i; g.classList.toggle('past',k<i); g.classList.toggle('now',k===i); g.classList.toggle('fut',k>i); });
    DM.state({hi:[mm[0],mm[1]],hiL:mm[3]?[mm[3]]:[],dim:true}); if(mm[3]) DM.pulse(mm[3]);
    qcap.innerHTML='<b>'+(i+1)+'.</b> '+esc(mm[2])+' · '+esc(mm[4]); live.textContent=mm[4]; }
  ctl.querySelector('input').oninput=e=>{ stop(); seqGo(+e.target.value); };
  const playB=ctl.querySelector('.ll-play');
  function stop(){ if(timer){ clearInterval(timer); timer=null; playB.textContent='▶ נגן'; } }
  playB.onclick=()=>{ if(timer){ stop(); return; } if(sI>=seq.msgs.length-1) seqGo(0); playB.textContent='❚❚ עצור'; timer=setInterval(()=>{ if(!seq||sI>=seq.msgs.length-1){ stop(); return; } seqGo(sI+1); },RM?2600:1700); };
  AR.seqs.filter(s=>!(AR.seqSkip||[]).includes(s.id)).forEach((s,i)=>{ const b=el('button','ll-tab',esc(s.t)); b.type='button'; b.onclick=()=>{ stop(); qt.querySelectorAll('button').forEach((x,j)=>x.classList.toggle('on',i===j)); drawSeq(s); }; qt.appendChild(b); });
  qt.firstChild.click();

  /* tool wall */
  const sT=sectionHead('a-tools','הארכיטקטורה · ארגז הכלים',esc(AR.toolsT),AR.toolsP); put(sT);
  const tf=el('div','ll-tabs'); const tw=el('div','ll-toolwrap'), tm=el('div','ll-toolmap'), tg=el('div','ll-tools');
  const DT=Diagram(tm,{nodes:AR.nodes,links:AR.links.filter(l=>!l.naive),bounds:AR.bounds,vb:AR.vb,label:'איפה הכלי יושב',cls:'arch mini'}); DT.state({});
  const tmc=el('div','ll-tmc'); tm.appendChild(tmc);
  /* explanation panel under the map: what the tool is, its job here, where it sits, and a small animation of what it does */
  function toolShow(t,c){ const TP=(AR.toolPlain||{})[t.n]||[], tw2=techWhat(t.n)||{}, MAk=window.MA;
    tg.querySelectorAll('.ll-tool').forEach(x=>x.classList.toggle('on',x===c)); DT.state({hi:t.at,dim:true});
    const anim=MAk?MAk.svg(TP[0]||MAk.pick(t.cat+' '+t.why),{}):'';
    tmc.innerHTML=`<div class="ll-tx"><div class="ll-tx-a">${anim}</div><div class="ll-tx-b"><p class="ll-tx-h"><span class="ll-tk">${KIND[t.k]}</span><b>${esc(t.n)}</b></p>
      <p><b>מה זה בכלל:</b> ${esc(TP[1]||tw2.what||t.cat)}</p><p><b>התפקיד שלו כאן:</b> ${esc(t.why)}</p><p><b>איפה בשרטוט:</b> ${t.at.map(NAME).map(esc).join(', ')} <small>(מודגש בשרטוט)</small></p>
      ${t.alt.length?'<p class="ll-tx-alt"><b>אפשר גם:</b> '+t.alt.map(esc).join(' · ')+'</p>':''}</div></div>`;
    if(MAk) MAk.mount(tmc); }
  const NAME=id=>{ const n=AR.nodes.find(x=>x.id===id); return n?n.t:id; };
  AR.tools.forEach(t=>{ const c=el('button','ll-tool k-'+t.k); c.type='button'; c.dataset.k=t.k;
    c.innerHTML=`<span class="ll-tk">${KIND[t.k]}</span><b>${esc(t.n)}</b><i>${esc(t.cat)}</i><span class="ll-tw">${esc(t.why)}</span>${t.alt.length?'<span class="ll-ta">חלופות: '+t.alt.map(esc).join(' · ')+'</span>':''}<span class="ll-tat">איפה: ${t.at.map(NAME).map(esc).join(', ')}</span>`;
    c.onclick=()=>toolShow(t,c);
    tg.appendChild(c); });
  [['all','הכול'],['shelf',KIND.shelf],['compose',KIND.compose],['ours',KIND.ours]].forEach((f,i)=>{ const b=el('button','ll-tab'+(i?'':' on'),esc(f[1])); b.type='button';
    b.onclick=()=>{ tf.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b)); tg.querySelectorAll('.ll-tool').forEach(c=>c.hidden=!(f[0]==='all'||c.dataset.k===f[0])); }; tf.appendChild(b); });
  tw.append(tm,tg); sT.append(tf,tw); { const f0=AR.tools[0], c0=tg.querySelector('.ll-tool'); if(f0&&c0) toolShow(f0,c0); } sT.insertAdjacentHTML('beforeend',q(esc(AR.toolsQ)));

  const sA=el('div','ll-sub','<h3>'+esc(AR.adrT)+'</h3><p>כל אחת נכתבת בפורמט ADR (Architecture Decision Record): הקשר, החלטה, חלופה שנדחתה, ומחיר. בחרו קודם.</p>'+(AR.adrSeen?'<p class="ll-seen">'+esc(AR.adrSeen)+'</p>':'')); choiceCards(A.decisions,sA,AR.adrSkip); sT.appendChild(sA);

  /* draw it yourself */
  const sD=sectionHead('a-drill','הארכיטקטורה · תרגול',esc(AR.drillT),esc(AR.drillP)); put(sD);
  const dHost=el('div','ll-drill'), tray=el('div','ll-tray'), dMsg=el('p','ll-dmsg'), dBar=el('div','ll-dbar');
  const dNodes=AR.nodes.filter(n=>AR.drillNodes.includes(n.id)), dLinks=AR.links.filter(l=>AR.drillLinks.includes(l.id));
  const DD=Diagram(dHost,{nodes:dNodes,links:dLinks,bounds:AR.bounds,vb:AR.vb,label:'תרגול שרטוט',cls:'arch drill',focus:1,onNode:id=>pick(id)});
  const placed=new Set(), drawn=new Set(); let sel=null, picked=null, mist=0;
  const allowed=new Set(AR.drillLinks);
  function redraw(){ DD.state({show:[...placed],links:[...drawn],hi:picked?[picked]:[]}); dBar.innerHTML='<span>רכיבים: '+placed.size+'/'+dNodes.length+'</span><span>חצים: '+drawn.size+'/'+dLinks.length+'</span><span>טעויות: '+mist+'</span>'; }
  dNodes.forEach(n=>{ const b=el('button','ll-tchip',esc(n.t)); b.type='button'; b.dataset.id=n.id; b.onclick=()=>{ sel=n.id; tray.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b)); dMsg.textContent='עכשיו לחצו על האזור שבו "'+n.t+'" יושב.'; }; tray.appendChild(b); });
  for(const k in DD.N){ if(!k.startsWith('zone:')) continue; const z=DD.N[k]; z.g.style.cursor='pointer'; z.g.addEventListener('click',e=>{
      if(!sel) return; const zone=k.slice(5), want=AR.drillZones[sel];
      if(zone===want){ placed.add(sel); tray.querySelector('[data-id="'+sel+'"]').remove(); dMsg.textContent='נכון. '+(tray.children.length?'הבא.':'כל הרכיבים במקום. עכשיו החצים: לחצו על שני רכיבים.'); sel=null; redraw(); }
      else { mist++; dMsg.textContent='לא כאן. רמז: '+((AR.zoneHint||{core:'מי שמחשב ומחליט, ונתוניו לא יוצאים',field:'מי שפוגש אנשים',pub:'מה שיוצא החוצה'})[want]); z.g.classList.add('shake'); setTimeout(()=>z.g.classList.remove('shake'),500); redraw(); } }); }
  function pick(id){
    if(!placed.has(id)) return; if(tray.children.length){ dMsg.textContent='קודם מקמו את כל הרכיבים.'; return; }
    if(!picked){ picked=id; dMsg.textContent='ממי לאן? עכשיו לחצו על הרכיב השני.'; redraw(); return; }
    if(picked===id){ picked=null; redraw(); return; }
    const l=dLinks.find(x=>(x.a===picked&&x.b===id)||(x.a===id&&x.b===picked));
    if(l&&!drawn.has(l.id)){ drawn.add(l.id); dMsg.textContent='נכון: '+NAME(l.a)+' → '+NAME(l.b)+' ("'+l.t+'").'+(drawn.size===dLinks.length?' השרטוט שלם. כל הכבוד.':''); DD.pulse(l.id); }
    else if(l){ dMsg.textContent='החץ הזה כבר קיים.'; }
    else { mist++; dMsg.textContent='אין קשר ישיר בין '+NAME(picked)+' ל'+NAME(id)+'. מה עובר ביניהם, ודרך מי?'; }
    picked=null; redraw(); }
  const hint=el('button','ll-btn','רמז'); hint.type='button'; hint.onclick=()=>{ if(tray.children.length){ const id=tray.children[0].dataset.id; tray.children[0].click(); DD.N['zone:'+AR.drillZones[id]].g.classList.add('shake'); return; } const l=dLinks.find(x=>!drawn.has(x.id)); if(l){ DD.state({show:[...placed],links:[...drawn],hi:[l.a,l.b]}); dMsg.textContent='חסר חץ בין שני המודגשים.'; } };
  const reset=el('button','ll-btn','מההתחלה'); reset.type='button'; reset.onclick=()=>{ placed.clear(); drawn.clear(); mist=0; picked=null; sel=null; tray.innerHTML=''; dNodes.forEach(n=>{ const b=el('button','ll-tchip',esc(n.t)); b.type='button'; b.dataset.id=n.id; b.onclick=()=>{ sel=n.id; tray.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b)); dMsg.textContent='עכשיו לחצו על האזור שבו "'+n.t+'" יושב.'; }; tray.appendChild(b); }); redraw(); dMsg.textContent='בחרו רכיב מהמגש.'; };
  const show=el('button','ll-btn','הראו לי את הפתרון'); show.type='button'; show.onclick=()=>{ dNodes.forEach(n=>placed.add(n.id)); tray.innerHTML=''; dLinks.forEach(l=>drawn.add(l.id)); redraw(); dMsg.textContent='זה השרטוט המלא. נסו שוב מחר, מהזיכרון.'; };
  const btns=el('div','ll-btns'); btns.append(hint,reset,show);
  sD.append(tray,dMsg,dBar,dHost,btns); dMsg.textContent='בחרו רכיב מהמגש.'; redraw();
  sD.insertAdjacentHTML('beforeend',q('איזה חץ שכחתם? הוא בדרך כלל זה שהכי חשוב לזכור.'));

  /* talk track + printable sheet */
  const sK=sectionHead('a-talk','הארכיטקטורה · לדבר על זה',esc(AR.talkT),'כל השרטוט, מסופר בשש שורות לפי סדר הזרימה: מאיפה המידע נכנס, מה קורה לו בדרך, ומה יוצא בסוף. אם אתם מצליחים לספר את זה בקול עם השרטוט מול העיניים, הבנתם את '+esc(L.name)+'. אפשר גם להדפיס את זה כדף אחד.');
  sK.insertAdjacentHTML('beforeend','<ol class="ll-talk">'+AR.talk.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ol>');
  const pr=el('button','ll-btn ll-print','🖨 דף שליפה להדפסה'); pr.type='button'; pr.onclick=()=>{ document.body.classList.add('ll-printing'); setTimeout(()=>{ print(); document.body.classList.remove('ll-printing'); },50); };
  sK.appendChild(pr);
  const sheet=el('div','ll-sheet'); sheet.innerHTML='<h2>'+esc(L.name)+' · דף שליפה</h2>'; const sh=el('div'); Diagram(sh,{nodes:AR.nodes,links:AR.links.filter(l=>!l.naive),bounds:AR.bounds,vb:AR.vb,label:'שרטוט',cls:'arch'}).state({}); sheet.appendChild(sh);
  sheet.insertAdjacentHTML('beforeend','<ol>'+AR.talk.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ol>'); sK.appendChild(sheet);
  if(!reel&&L.docs&&L.docs.length){ const dl=el('div','ll-dl','<h3>המסמכים המלאים להורדה</h3><p>האתר הוא ההקדמה. המסמכים הם הגרסה המקצועית המלאה: דרישות ממוספרות, קלט ופלט, מודל נתונים, שרטוטי C4, תרשימי רצף, פריסה, ADR, ובדיקות.</p>');
    L.docs.forEach(d=>{ dl.insertAdjacentHTML('beforeend','<div class="ll-dlr"><b>'+esc(d[0])+'</b><span>עברית: <a href="downloads/'+d[1]+'-he.pdf">PDF</a> · <a href="downloads/'+d[1]+'-he.docx">Word</a></span><span>English: <a href="downloads/'+d[1]+'-en.pdf">PDF</a> · <a href="downloads/'+d[1]+'-en.docx">Word</a></span></div>'); });
    sK.appendChild(dl); }
  sK.insertAdjacentHTML('beforeend','<div class="ll-bridge">'+esc(AR.endQ)+'</div>');
  put(sK);
};
(function(){ const r=document.getElementById('lab'); if(r) window.LLMount(r.dataset.slug,{root:r}); })();
