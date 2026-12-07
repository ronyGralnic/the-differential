/* station.js · the journey stations for spec and architecture (from Case 06 on).
   A station is the overview layer: about 8 minutes, one analogy world, one picture, a few decisions, and a natural
   hand-off to the lab page (the deep layer). It replaces the older long spec/arch panels for candidates listed in
   window.STATION (keyed by the candidate's name as in .node-head[data-name]). Data it reads:
   window.STATION[name] (the edited station text), window.SPEC[slug] (promise, features, decisions, techs),
   window.ARCH[slug] (container cards, feature map, decisions), window.LAB[slug] (diagram nodes, links, tools).
   The SVG diagrams are drawn by window.LLKit (learnlab.js), so the station and the lab use the same shapes.
   Accessibility: real buttons, aria-pressed/aria-live, a text version of every diagram, reduced motion respected. */
(function(){
  const ST=window.STATION||{}; if(!Object.keys(ST).length||!window.LLKit) return;
  const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el=(t,c,h)=>{ const e=document.createElement(t); if(c) e.className=c; if(h!=null) e.innerHTML=h; return e; };
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const btn=(c,h)=>{ const b=el('button',c,h); b.type='button'; return b; };
  let uid=0;

  function route(C,kind,lab){
    const r=el('nav','st-route'); r.setAttribute('aria-label','מבנה הפרק');
    r.innerHTML=`<span class="st-r on"><i>1</i><b>סקירה</b><small>${esc(C.time)} · אתם כאן</small></span><span class="st-r-ar" aria-hidden="true">←</span>`+
      `<a class="st-r" href="#" data-go="${lab}${kind}"><i>2</i><b>מעבדה</b><small>${esc(C.labTime)} · ממשיכים לגלול למטה</small></a>`;
    return r;
  }
  function head(C){ return el('header','st-head',`<p class="st-k">${esc(C.k)}</p><h3 class="st-h">${esc(C.h)}</h3><p class="st-lead">${C.lead}</p>`); }
  function sec(h,p){ const s=el('section','st-sec'); s.innerHTML=`<h4 class="st-sh">${esc(h)}</h4>`+(p?`<p class="st-p">${p}</p>`:''); return s; }

  /* a decision: pick first, then see what was chosen, why, the price, and the road not taken */
  function decision(d,i){
    const box=el('div','st-dec'); const n=uid++;
    box.innerHTML=`<p class="st-dq"><b>${i+1}.</b> ${esc(d.q)}</p><p class="st-dh">${esc(d.hint)}</p>`;
    const row=el('div','st-dopts'); row.setAttribute('role','group'); row.setAttribute('aria-label','בחרו דרך');
    const out=el('div','st-dout'); out.setAttribute('aria-live','polite');
    d.options.forEach((o,j)=>{ const b=btn('st-dopt',`<b>${esc(o[0])}</b><span>${esc(o[1])}</span>`); b.setAttribute('aria-pressed','false');
      b.onclick=()=>{ row.querySelectorAll('button').forEach((x,k)=>{ x.setAttribute('aria-pressed',String(k===j)); x.classList.toggle('mine',k===j); x.classList.toggle('ours',k===d.chosen); });
        const same=j===d.chosen, other=d.options.findIndex((_,k)=>k!==d.chosen), story=(d.stories||[])[other];
        out.innerHTML=`<p class="st-verdict ${same?'ok':'no'}">${same?'בחרתם כמונו.':'בחרתם אחרת. הנה מה בחרנו, ולמה:'}</p><p><b>${esc(d.choice)}</b> ${esc(d.why)}</p><p class="st-price">${esc(d.price)}</p>`+
          (story?`<p class="st-road"><b>הדרך שלא נבחרה (תרחיש בדוי):</b> ${esc(story)}</p>`:''); };
      row.append(b); });
    box.append(row,out); return box;
  }
  function next(N,href){
    const c=el('div','st-next');
    c.innerHTML=`<p class="st-k">השלב הבא בפרק</p><h4>${esc(N.h)}</h4><p>${esc(N.p)}</p><ul>${N.list.map(x=>'<li>'+esc(x)+'</li>').join('')}</ul><a class="st-go" href="${href}">${esc(N.btn)} ←</a>`;
    return c;
  }
  function docs(D){
    const f=(b,l)=>`<a href="downloads/${b}-${l}.pdf">PDF</a><a href="downloads/${b}-${l}.docx">Word</a>`;
    const c=el('div','st-docs');
    c.innerHTML=`<h4>${esc(D.h)}</h4><p>${esc(D.p)}</p><div class="st-doc-main"><b>${esc(D.main[0])}</b><span><i>עברית</i>${f(D.main[1],'he')}</span><span><i>English</i>${f(D.main[1],'en')}</span></div>`+
      `<p class="st-doc-old">גם להורדה: ${D.old.map(o=>`${esc(o[0])} (<a href="downloads/${o[1]}-he.pdf">עברית</a> · <a href="downloads/${o[1]}-en.pdf">English</a>)`).join(' · ')}</p>`;
    return c;
  }
  function techKind(S,name){ const T=S.techs||{}; const k=Object.keys(T).find(x=>x===name||x.startsWith(name)); return k?T[k].kind:'shelf'; }

  /* ===================== SPEC ===================== */
  function soupWidget(U){
    const w=el('div','st-soup'); const top=12, low=12;
    let svg='<svg viewBox="0 0 320 190" aria-hidden="true"><path class="st-pot" d="M40 50 h240 v90 q0 40 -40 40 h-160 q-40 0 -40 -40z"/><path class="st-pot-rim" d="M28 50 h264"/>'+
      '<rect class="st-layer t" x="44" y="56" width="232" height="44" rx="4"/><rect class="st-layer b" x="44" y="132" width="232" height="40" rx="12"/>';
    for(let i=0;i<top;i++) svg+=`<circle class="st-dt" cx="${62+i*18}" cy="${70+(i%2)*14}" r="5"/>`;
    for(let i=0;i<low;i++) svg+=`<circle class="st-db" cx="${62+i*18}" cy="${146+(i%2)*12}" r="5"/>`;
    svg+='<g class="st-ladle"><path d="M300 0 L196 92"/><ellipse cx="190" cy="98" rx="14" ry="7"/></g></svg>';
    w.innerHTML=`<div class="st-soup-fig">${svg}<p class="st-soup-key"><span><i></i>${esc(U.top)}</span><span><i class="b"></i>${esc(U.bottom)}</span></p></div><div class="st-soup-ui"><div class="st-ctl"></div><div class="st-spoons" aria-hidden="true"></div>
      <div class="st-meter"><span><b class="m1">0</b>כפות</span><span><b class="m2">0%</b>מהתחתית</span><span><b class="m3">?</b>מה הטבח חושב</span></div><p class="st-say" aria-live="polite">${esc(U.say0)}</p></div>`;
    const ctl=w.querySelector('.st-ctl'), sp=w.querySelector('.st-spoons'), say=w.querySelector('.st-say'), ladle=w.querySelector('.st-ladle');
    const b1=btn('st-btn go',esc(U.b1)), b2=btn('st-btn hot',esc(U.b2)); ctl.append(b1,b2);
    let n=0, deep=0;
    function taste(stir){ if(n>=30){ n=0; deep=0; sp.innerHTML=''; }
      for(let i=0;i<10;i++){ const low=stir&&i%2===1; const s=el('i',low?'b':'t'); sp.append(s); n++; if(low) deep++; }
      w.querySelector('.m1').textContent=n; w.querySelector('.m2').textContent=Math.round(100*deep/n)+'%';
      w.querySelector('.m3').textContent=deep/n>.3?'מאוזן':(deep?'משתפר':'מלוח');
      say.textContent=stir?U.sayStir:U.sayTop;
      w.classList.toggle('stir',!!stir); if(!RM){ ladle.classList.remove('dip','deep'); void ladle.getBBox(); ladle.classList.add(stir?'deep':'dip'); } }
    b1.onclick=()=>taste(w.classList.contains('stir')); b2.onclick=()=>taste(true);
    return w;
  }
  function portionsWidget(U){
    const w=el('div','st-soup st-port'); const N=44, PL=36; let svg='<svg viewBox="0 0 320 190" aria-hidden="true"><rect class="st-tbl" x="20" y="70" width="280" height="50" rx="8"/>';
    for(let i=0;i<N;i++){ const top=i<22, k=top?i:i-22, x=27+k*12.4, y=top?52:138; svg+=`<circle class="st-seat" data-i="${i}" cx="${x.toFixed(1)}" cy="${y}" r="5.2"/>`; if(i<PL) svg+=`<circle class="st-plate" cx="${x.toFixed(1)}" cy="${top?80:110}" r="4"/>`; }
    svg+='</svg>';
    w.innerHTML=`<div class="st-soup-fig">${svg}<p class="st-soup-key"><span><i class="pl"></i>${esc(U.keyPlate)}</span><span><i class="b"></i>${esc(U.keyGuest)}</span><span><i class="r"></i>${esc(U.keyNew)}</span></p></div><div class="st-soup-ui"><div class="st-ctl"></div>
      <div class="st-meter"><span><b class="m1">36</b>מנות שהוזמנו</span><span><b class="m2">0</b>אורחים שהגיעו</span><span><b class="m3">?</b>האוכל</span></div><p class="st-say" aria-live="polite">${esc(U.say0)}</p></div>`;
    const ctl=w.querySelector('.st-ctl'), say=w.querySelector('.st-say'), seats=[...w.querySelectorAll('.st-seat')];
    const b1=btn('st-btn go',esc(U.b1)), b2=btn('st-btn hot',esc(U.b2)); ctl.append(b1,b2); let timer=null;
    function run(total,surprise){ clearInterval(timer); seats.forEach(c=>c.classList.remove('in','new')); w.querySelector('.m3').textContent='?'; let k=0;
      const fin=()=>{ w.querySelector('.m3').textContent=total>PL?'חסר':'מספיק'; say.textContent=surprise?U.saySurprise:U.sayNormal; };
      const step=()=>{ if(k>=total){ clearInterval(timer); fin(); return; } seats[k].classList.add(k>=PL?'new':'in'); k++; w.querySelector('.m2').textContent=k; };
      if(RM){ while(k<total) step(); fin(); } else timer=setInterval(step,55); }
    b1.onclick=()=>run(35,false); b2.onclick=()=>run(44,true);
    return w;
  }
  function renderSpec(host,C,S,lab){
    const P=C.spec;
    host.append(route(P,'spec',lab), head(P));
    const MA=window.MA;
    const pr=el('div','st-promise'); pr.innerHTML=`<h4>${esc(P.promiseT)}</h4>`+(P.promise||S.promise.map(x=>({h:'',p:esc(x)}))).map((x,i)=>
      `<div class="st-pr">${MA&&x.a?`<div class="st-pr-a">${MA.svg(x.a[0],x.a[1])}</div>`:''}<div class="st-pr-t"><b><i>${i+1}</i>${x.h}</b><p>${x.p}</p></div></div>`).join('')+`<p class="st-nopr">${esc(P.noPromise)}</p>`;
    host.append(pr);
    /* a small "what is new here" box, when the case brief carried a frontier item (from Case 07 on) */
    if(P.radar){ const R=P.radar; host.append(el('aside','st-radar',`<b class="h">${esc(R.h)}</b><p><b>${esc(R.name)}</b> · <a href="${esc(R.src)}" target="_blank" rel="noopener">המקור</a></p><p>${esc(R.p)}</p><p class="q">${esc(R.q)}</p>`)); }
    /* the analogy */
    const U=P.soup||P.analogy; const s1=sec(U.h,esc(U.p)); s1.append(typeof U.widget==='function'?U.widget(U,{el,btn,esc,RM}):(U.type==='portions'?portionsWidget(U):soupWidget(U))); s1.insertAdjacentHTML('beforeend',`<p class="st-p">${U.after}</p><p class="st-real">${esc(U.real)}</p>`); host.append(s1);
    /* the kitchen of features */
    const s2=sec(P.mapH,esc(P.mapP)); const FEAT={}; S.features.forEach(f=>FEAT[f.n]=f);
    const grid=el('div','st-layers'); const card=el('div','st-card'); card.setAttribute('aria-live','polite');
    P.layers.forEach((L,i)=>{ const col=el('div','st-layer-col'); col.innerHTML=`<p class="st-lh"><i>${i+1}</i>${esc(L[1])}</p><p class="st-ld">${esc(L[2])}</p>`;
      L[3].forEach(n=>{ const b=btn('st-feat'+(P.core.includes(n)?' core':''),`<i>${n}</i><span>${esc(P.short[n])}</span>`); b.dataset.n=n; b.setAttribute('aria-pressed','false'); b.onclick=()=>{ show(n); const r=card.getBoundingClientRect(); if(r.top>innerHeight-80) card.scrollIntoView({behavior:RM?'auto':'smooth',block:'start'}); }; col.append(b); });
      grid.append(col); if(i<P.layers.length-1) grid.append(el('span','st-flow','<span aria-hidden="true">←</span>')); });
    s2.append(grid, el('p','st-note',esc(P.coreNote)), card);
    function show(n){ const f=FEAT[n], D=P.dilemma[n];
      grid.querySelectorAll('.st-feat').forEach(b=>{ const on=+b.dataset.n===n; b.classList.toggle('on',on); b.setAttribute('aria-pressed',String(on)); });
      const fa=(P.fa||{})[n];
      card.innerHTML=`<p class="st-cn"><i>${n}</i>${esc(f.title)}</p>
        <div class="st-fbody">${MA&&fa?`<div class="st-fa">${MA.svg(fa[0],fa[1]||{})}</div>`:''}<div class="st-ftxt">
        <p class="st-what">${(P.what||{})[n]||esc(f.line)}</p>
        ${(P.happens||{})[n]?`<p class="st-hap"><b>מה קורה בפועל</b>${P.happens[n]}</p>`:''}
        <p class="st-kit"><b>${esc(P.worldLabel||'במטבח')}</b>${esc(P.kitchen[n])}</p></div></div>`;
      const dl=el('div','st-dil'); dl.innerHTML=`<p><b>הרגע הקשה:</b> ${esc(D[0])}</p>`; const row=el('div','st-dil-o'); const out=el('p','st-dil-out'); out.setAttribute('aria-live','polite');
      D[1].forEach(o=>{ const b=btn('st-btn sm',esc(o[0])); b.onclick=()=>{ row.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b)); out.className='st-dil-out '+(o[2]?'bad':'good'); out.textContent=o[1]; }; row.append(b); });
      dl.append(row,out); card.append(dl);
      card.insertAdjacentHTML('beforeend',`<p class="st-more"><a href="#" data-go="${lab}s-day">${esc(P.labCard)}</a></p>`); if(MA) MA.mount(card); }
    show(P.first||1); host.append(s2); if(MA) MA.mount(pr);
    /* three decisions */
    const s3=sec(P.decH,esc(P.decP)); P.decIdx.forEach((k,i)=>s3.append(decision(S.decisions[k],i))); s3.append(el('p','st-note',`${esc(P.decMore)} <a href="#" data-go="${lab}s-dec">להחלטות במעבדה ↓</a>`)); host.append(s3);
    /* closed / open */
    const s4=sec(P.closeH); s4.append(el('div','st-co',`<div class="c"><b>נסגר</b><ul>${P.closed.map(x=>'<li>'+esc(x)+'</li>').join('')}</ul></div><div class="o"><b>נשאר פתוח</b><ul>${P.open.map(x=>'<li>'+esc(x)+'</li>').join('')}</ul></div>`)); host.append(s4);
  }

  /* ===================== ARCHITECTURE ===================== */
  function renderArch(host,C,S,A,L,lab){
    const P=C.arch, LA=L.arch, kit=window.LLKit({},{});
    host.append(route(P,'arch',lab), head(P), el('p','st-kitline',esc(P.kitchen)));
    const nodesL2=()=>LA.nodes.map(n=>Object.assign({},n,{x:P.pos[n.id][0],y:P.pos[n.id][1]}));
    const linksL2=()=>LA.links.filter(l=>!l.naive).map(l=>Object.assign({},l)).concat(P.extraLinks.map(l=>Object.assign({},l)));
    /* the map, two zoom levels */
    const s1=sec(P.mapH,P.mapP);
    const tabs=el('div','st-tabs'); tabs.setAttribute('role','tablist');
    const fig=el('div','st-fig'); const note=el('p','st-fnote'); const legend=el('div','st-legend');
    legend.innerHTML=P.shapes.map(s=>`<span><i class="sw k-${s[0]}"></i>${esc(s[1])}</span>`).join('');
    const feats=el('div','st-where'); feats.innerHTML=`<p><b>${esc(P.featH)}</b> ${esc(P.featP)}</p>`; const fr=el('div','st-where-r'); feats.append(fr);
    const card=el('div','st-ccard'); card.setAttribute('aria-live','polite'); card.innerHTML='<p class="st-hint">לחצו על רכיב בשרטוט, או בחרו פיצ\'ר.</p>';
    let D=null, level='l2';
    function cardFor(id){ const c=A.cards[id]; const n=LA.nodes.find(x=>x.id===id); if(!c&&!n) return;
      const name=c?c.name:n.t, tech=c&&c.tech&&c.tech.length?c.tech:(n&&n.s?[n.s]:[]);
      card.innerHTML=`<p class="st-cn">${esc(name)}${c&&c.en?` <small>${esc(c.en)}</small>`:''}</p>${c&&c.role?`<p>${esc(c.role)}</p>`:''}${c&&c.never?`<p class="st-never"><b>אף פעם לא:</b> ${esc(c.never)}</p>`:''}`+
        (tech.length?`<div class="st-chips"><b>טכנולוגיה</b>${tech.map(t=>`<span class="st-chip">${esc(t)}</span>`).join('')}</div>`:'')+
        (P.glass[id]?`<p class="st-kit"><b>${esc(P.worldLabel||'במטבח')}</b>${esc(P.glass[id])}</p>`:''); }
    function draw(lv){ level=lv; fig.innerHTML='';
      tabs.querySelectorAll('button').forEach(b=>{ const on=b.dataset.l===lv; b.classList.toggle('on',on); b.setAttribute('aria-selected',String(on)); });
      if(lv==='l1'){ const l1=LA.l1; D=kit.Diagram(fig,{vb:P.l1.vb,nodes:l1.nodes.map(n=>Object.assign({},n,{x:P.l1.pos[n.id][0],y:P.l1.pos[n.id][1]})),links:l1.links.map(l=>l.slice()),label:'שרטוט הקשר (C4 רמה 1) של '+L.name,cls:'arch'}); D.state({});
        note.textContent=P.l1note; feats.hidden=true; card.hidden=true; }
      else { D=kit.Diagram(fig,{vb:P.vb,nodes:nodesL2(),links:linksL2(),bounds:P.bounds,label:'שרטוט הרכיבים (C4 רמה 2) של '+L.name,cls:'arch',focus:1,
          onNode:id=>{ D.state({links:[],hi:[id],dim:true}); fr.querySelectorAll('button').forEach(b=>b.classList.remove('on')); cardFor(id); }});
        D.state({links:[],marks:P.missMarks||{}}); note.textContent=P.l2note; feats.hidden=false; card.hidden=false; } }
    P.tabs.forEach(t=>{ const b=btn('st-tab',esc(t[1])); b.dataset.l=t[0]; b.setAttribute('role','tab'); b.onclick=()=>draw(t[0]); tabs.append(b); });
    (A.map||[]).forEach(m=>{ const b=btn('st-wf',`<i>${m[0]}</i>${esc(m[1])}`); b.setAttribute('aria-pressed','false');
      b.onclick=()=>{ if(level!=='l2') draw('l2'); fr.querySelectorAll('button').forEach(x=>{ x.classList.toggle('on',x===b); x.setAttribute('aria-pressed',String(x===b)); }); D.state({links:[],hi:m[2],dim:true}); cardFor(m[2].find(id=>A.cards[id]&&A.cards[id].tech&&A.cards[id].tech.length)||m[2][0]); };
      fr.append(b); });
    const zl=el('div','st-zones'); zl.innerHTML=Object.keys(P.zones).map(k=>`<span><b>${esc(P.zones[k][0])}</b> ${esc(P.zones[k][1])}</span>`).join('');
    /* the text version of the diagram, for screen readers and small screens */
    const tv=el('details','st-textv'); tv.innerHTML='<summary>השרטוט כטקסט: כל הרכיבים לפי מקום</summary>'+
      P.bounds.map(b=>{ const ids=LA.nodes.filter(n=>{ const p=P.pos[n.id]; return p&&p[0]>=b.x&&p[0]<=b.x+b.w&&p[1]>=b.y&&p[1]<=b.y+b.h; }).map(n=>n.id);
        return `<h5>${esc(b.t)}</h5><ul>${ids.map(id=>{ const c=A.cards[id], n=LA.nodes.find(x=>x.id===id); return `<li><b>${esc(c?c.name:n.t)}</b>${n.s?' ('+esc(n.s)+')':''}${c&&c.role?': '+esc(c.role):''}</li>`; }).join('')}</ul>`; }).join('')+
      `<h5>מחוץ לגבולות</h5><ul>${LA.nodes.filter(n=>{ const p=P.pos[n.id]; return !P.bounds.some(b=>p[0]>=b.x&&p[0]<=b.x+b.w&&p[1]>=b.y&&p[1]<=b.y+b.h); }).map(n=>{ const c=A.cards[n.id]; return `<li><b>${esc(c?c.name:n.t)}</b>${n.s?' ('+esc(n.s)+')':''}${c&&c.role?': '+esc(c.role):''}</li>`; }).join('')}</ul>`;
    s1.append(tabs,fig,legend,zl,note,feats,card,tv); draw('l2'); host.append(s1);

    /* one message through the kitchen */
    const s2=sec(P.traceH,P.traceP); const tf=el('div','st-fig crop'); const box=el('div','st-trace');
    const T=kit.Diagram(tf,{vb:P.vb,nodes:nodesL2(),links:linksL2(),bounds:P.bounds,label:P.traceH,cls:'arch'});
    const CR=P.crop||[0,70,640,590]; T.svg.setAttribute('viewBox',CR.join(' '));
    const dots=el('div','st-dots'); const txt=el('div','st-ttxt'); txt.setAttribute('aria-live','polite'); const ctl=el('div','st-tctl');
    const prev=btn('st-btn sm','→ הקודם'), nxt=btn('st-btn go sm','הבא ←'); ctl.append(prev,dots,nxt);
    /* system snapshot: one chip per component, coloured by what has happened to it so far */
    const SID=P.statusIds||LA.nodes.filter(n=>!['person'].includes(n.kind)).map(n=>n.id);
    const nameOf=id=>{ const c=A.cards[id], n=LA.nodes.find(x=>x.id===id); return c?c.name:(n?n.t:id); };
    const snap=el('div','st-snap'); snap.innerHTML='<p class="st-snap-h">תמונת מצב של המערכת</p><div class="st-snap-g">'+SID.map(id=>`<span class="st-sc" data-id="${id}"><i aria-hidden="true"></i>${esc(nameOf(id))}</span>`).join('')+'</div>'+
      '<p class="st-snap-k"><span class="k-idle"><i></i>עוד לא נגע</span><span class="k-on"><i></i>עובד עכשיו</span><span class="k-done"><i></i>סיים</span><span class="k-bad"><i></i>נכשל או חסר</span></p>';
    let ti=0;
    P.trace.forEach((_,i)=>{ const d=btn('st-dot',String(i+1)); d.setAttribute('aria-label','צעד '+(i+1)); d.onclick=()=>go(i); dots.append(d); });
    function go(i){ ti=Math.max(0,Math.min(P.trace.length-1,i)); const s=P.trace[ti];
      T.state({links:s.l,hi:s.hi,hiL:[s.l[s.l.length-1]],dim:true,marks:s.marks||{}}); T.pulse(s.l[s.l.length-1],s.icon||'✉️',true);
      dots.querySelectorAll('button').forEach((d,j)=>{ d.classList.toggle('on',j===ti); d.classList.toggle('done',j<ti); d.setAttribute('aria-current',j===ti?'step':'false'); });
      const done=new Set(), bad=new Set(); P.trace.slice(0,ti+1).forEach((x,j)=>{ if(j<ti) x.hi.forEach(id=>done.add(id)); Object.entries(x.marks||{}).forEach(([id,m])=>{ if(m[0]==='bad') bad.add(id); }); });
      snap.querySelectorAll('.st-sc').forEach(c=>{ const id=c.dataset.id, n=LA.nodes.find(x=>x.id===id); const st=bad.has(id)?'bad':(s.hi.includes(id)?'on':(done.has(id)?'done':(n&&n.kind==='miss'?'bad':'idle'))); c.className='st-sc s-'+st; });
      txt.innerHTML=`<p class="st-tt"><span>${ti+1} / ${P.trace.length}</span> ${esc(s.t)}</p><p>${s.p}</p>${s.k?`<p class="st-kit"><b>${esc(P.worldLabel||'במטבח')}</b>${esc(s.k)}</p>`:''}`+(ti===P.trace.length-1?`<p class="st-tend">${esc(P.traceEnd)}</p>`:'');
      prev.disabled=ti===0; nxt.textContent=ti===P.trace.length-1?'מההתחלה ↺':'הבא ←'; }
    prev.onclick=()=>go(ti-1); nxt.onclick=()=>go(ti===P.trace.length-1?0:ti+1);
    const trw=el('div','st-tr'); const side=el('div','st-tr-side'); box.append(txt,ctl); side.append(box,snap); trw.append(side,tf); s2.append(trw); go(0); host.append(s2);

    /* one decision */
    const s3=sec(P.decH,P.decP); P.decIdx.forEach((k,i)=>s3.append(decision(A.decisions[k],i))); s3.append(el('p','st-note',`${esc(P.decMore)} <a href="#" data-go="${lab}a-build">לשבור ותקן במעבדה ↓</a>`)); host.append(s3);
    /* technologies at a glance */
    const s4=sec(P.techH,esc(P.techP)); const tw=el('div','st-techs');
    P.techKinds.forEach(k=>{ const list=(LA.tools||[]).filter(t=>t.k===k[0]); if(!list.length) return;
      tw.insertAdjacentHTML('beforeend',`<div class="st-tk"><p><b>${esc(k[1])}</b> ${esc(k[2])}</p><div>${list.map(t=>`<span class="st-chip k-${k[0]}" title="${esc(t.cat||'')}">${esc(t.n)}<small>${esc(t.cat||'')}</small></span>`).join('')}</div></div>`); });
    s4.append(tw, el('p','st-note',`${esc(P.techMore)} <a href="#" data-go="${lab}a-tools">לארגז הכלים במעבדה ↓</a>`)); host.append(s4);
  }

  /* ===================== mount ===================== */
  /* station → bridge → the lab (LLMount, same sheet, keep scrolling) → the documents */
  function bridge(){ return el('div','st-bridge','<span aria-hidden="true">↓</span><b>הסקירה נגמרה כאן. ממשיכים לגלול: המעבדה</b>'); }
  function mount(){
    document.querySelectorAll('.node-head[data-name]').forEach(h=>{
      const C=ST[h.dataset.name]; if(!C) return;
      const S=(window.SPEC||{})[C.slug], A=(window.ARCH||{})[C.slug], L=(window.LAB||{})[C.slug]; if(!S||!A||!L) return;
      let node=h.parentElement; while(node&&!node.querySelector('.doc-panel')) node=node.parentElement; if(!node) return;
      const pre=C.slug+'-', labHosts={};
      [['spec',renderSpec],['arch',renderArch]].forEach(([k,fn])=>{
        const p=node.querySelector('.doc-panel[data-doc="'+k+'"]'); if(!p||p.querySelector('.st')) return;
        [...p.children].forEach(c=>{ if(!c.classList.contains('doc-intro')) c.remove(); });
        const host=el('div','st st-'+k); p.append(host);
        try{ if(k==='spec') fn(host,C,S,pre); else fn(host,C,S,A,L,pre); }catch(e){ host.textContent='שגיאה בטעינת התחנה.'; if(window.console) console.error(e); }
        host.append(bridge()); labHosts[k]=el('div','ll-emb'); host.append(labHosts[k]); host.dataset.docs=k;
      });
      if(labHosts.spec&&labHosts.arch&&window.LLMount){ try{ window.LLMount(C.slug,{spec:labHosts.spec,arch:labHosts.arch,prefix:C.slug}); }catch(e){ if(window.console) console.error(e); } }
      ['spec','arch'].forEach(k=>{ const host=node.querySelector('.st-'+k); if(host) host.append(docs(C[k].docs)); });
      node.addEventListener('click',e=>{ const a=e.target.closest('[data-go]'); if(!a) return; e.preventDefault(); const t=document.getElementById(a.dataset.go); if(t) t.scrollIntoView({behavior:RM?'auto':'smooth',block:'start'}); });
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount); else mount();
})();
