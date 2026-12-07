/* Case 07 · station analogy widgets (station.js calls U.widget(U,K) when present) and the "מה חדש כאן" box style. */
(function(){
  if(!document.getElementById('tt-st-style')){ const s=document.createElement('style'); s.id='tt-st-style'; s.textContent=`
  .tt-part{fill:#e9eef0;stroke:#5b6b73;stroke-width:1.4}.tt-part.bad{fill:#b3261e;stroke:#b3261e}.tt-part.new{fill:#2f6f68;stroke:#2f6f68}
  .tt-bar{fill:#c47a12}.tt-bar.low{fill:#b3261e}.tt-lbl{font:11px system-ui,sans-serif;fill:#5b6360}
  .tt-pl{fill:#e9eef0;stroke:#2f6f68;stroke-width:2}.tt-pl.err{fill:#b3261e;stroke:#b3261e}.tt-pl.hurt{stroke:#c47a12;stroke-width:3.4;stroke-dasharray:3 2}
  .tt-pitch{fill:#e7f0e4;stroke:#9bb79a}.tt-line{stroke:#9bb79a;fill:none}
  .st-soup-key i.tt-k1{background:#e9eef0;border:1px solid #5b6b73}.st-soup-key i.tt-k2{background:#b3261e}.st-soup-key i.tt-k3{background:#2f6f68}.st-soup-key i.tt-k4{background:#fff;border:2px dashed #c47a12}
  .st-radar{margin:14px 0;padding:12px 14px;border:2px solid #c47a12;border-radius:12px;background:var(--gold-soft,#f6ecd6)}
  .st-radar b.h{display:inline-block;font-size:13px;letter-spacing:.02em;background:#c47a12;color:#fff;padding:2px 8px;border-radius:6px;margin-bottom:6px}
  .st-radar p{margin:4px 0}.st-radar .q{font-weight:600}
  @media (prefers-color-scheme:dark){ .tt-part,.tt-pl{fill:#26303a} .tt-pitch{fill:#1f2b22} .tt-lbl{fill:#c9cfd2} .st-radar{background:#2c2416} }`; document.head.appendChild(s); }

  /* a tiny seeded random, so every visitor sees the same year */
  function rng(seed){ let s=seed>>>0; return ()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }

  /* hangar: 12 parts, a year of flights; run to failure vs the logbook */
  function hangar(U,K){
    const {el,btn,esc,RM}=K; const w=el('div','st-soup tt-hangar'); const NP=12;
    let svg='<svg viewBox="0 0 320 190" role="img" aria-label="שנים-עשר חלקים במטוס, ומונה לכל אחד"><text x="160" y="16" text-anchor="middle" class="tt-lbl">12 חלקים במטוס · מונה לכל חלק</text>';
    for(let i=0;i<NP;i++){ const x=22+(i%4)*76, y=30+Math.floor(i/4)*52; svg+=`<rect class="tt-part" data-i="${i}" x="${x}" y="${y}" width="60" height="22" rx="5"/><rect x="${x}" y="${y+28}" width="60" height="6" rx="3" fill="#d6d9d4"/><rect class="tt-bar" data-b="${i}" x="${x}" y="${y+28}" width="0" height="6" rx="3"/>`; }
    svg+='</svg>';
    w.innerHTML=`<div class="st-soup-fig">${svg}<p class="st-soup-key"><span><i class="tt-k1"></i>${esc(U.keyOk)}</span><span><i class="tt-k2"></i>${esc(U.keyBad)}</span><span><i class="tt-k3"></i>${esc(U.keyNew)}</span></p></div><div class="st-soup-ui"><div class="st-ctl"></div>
      <div class="st-meter"><span><b class="m1">0</b>שבועות</span><span><b class="m2">0</b>תקלות באוויר</span><span><b class="m3">0</b>הוחלפו בהאנגר</span></div><p class="st-say" aria-live="polite">${esc(U.say0)}</p></div>`;
    const ctl=w.querySelector('.st-ctl'), say=w.querySelector('.st-say'), parts=[...w.querySelectorAll('.tt-part')], bars=[...w.querySelectorAll('.tt-bar')];
    const b1=btn('st-btn go',esc(U.b1)), b2=btn('st-btn hot',esc(U.b2)); ctl.append(b1,b2); let timer=null;
    function run(log){ clearInterval(timer); const r=rng(7); const life=[], age=[]; for(let i=0;i<NP;i++){ life.push(.55+r()*.9); age.push(r()*.5); }
      let wk=0, fails=0, swaps=0; const WEEKS=52;
      parts.forEach(p=>p.setAttribute('class','tt-part'));
      const step=()=>{ wk++; for(let i=0;i<NP;i++){ age[i]+=1/26; parts[i].setAttribute('class','tt-part');
          const near=life[i]-age[i]<.08, blind=i===5; /* one part in twelve gives no signal (5% in the POC) */
          if(log&&(age[i]>=.9||(near&&!blind))){ swaps++; parts[i].setAttribute('class','tt-part new'); age[i]=0; life[i]=.55+r()*.9; }
          else if(age[i]>=life[i]){ fails++; parts[i].setAttribute('class','tt-part bad'); age[i]=0; life[i]=.55+r()*.9; }
          bars[i].setAttribute('width',Math.min(60,60*age[i]).toFixed(1)); bars[i].setAttribute('class','tt-bar'+(age[i]>.8?' low':'')); }
        w.querySelector('.m1').textContent=wk; w.querySelector('.m2').textContent=fails; w.querySelector('.m3').textContent=swaps;
        if(wk>=WEEKS){ clearInterval(timer); say.textContent=log?U.sayLog:U.sayRun; } };
      say.textContent='...'; if(RM){ for(let k=0;k<WEEKS;k++) step(); } else timer=setInterval(step,70); }
    b1.onclick=()=>run(false); b2.onclick=()=>run(true);
    return w;
  }

  /* video room: 11 players, a week of games; then the same week with one hurt player nobody knows about */
  function video(U,K){
    const {el,btn,esc,RM}=K; const w=el('div','st-soup tt-video');
    const P=[[160,170],[60,135],[120,140],[200,140],[260,135],[80,95],[160,100],[240,95],[100,55],[160,50],[220,55]];
    let svg='<svg viewBox="0 0 320 190" role="img" aria-label="קבוצה של אחד-עשר שחקנים על מגרש"><rect class="tt-pitch" x="8" y="20" width="304" height="168" rx="8"/><path class="tt-line" d="M8 104h304M160 20v168"/><circle class="tt-line" cx="160" cy="104" r="22"/>';
    P.forEach((p,i)=>{ svg+=`<circle class="tt-pl" data-i="${i}" cx="${p[0]}" cy="${p[1]}" r="9"/>`; });
    svg+='<text x="160" y="14" text-anchor="middle" class="tt-lbl">כל נקודה אדומה: טעות במשחק של היום</text></svg>';
    w.innerHTML=`<div class="st-soup-fig">${svg}<p class="st-soup-key"><span><i class="tt-k1"></i>${esc(U.keyOk)}</span><span><i class="tt-k2"></i>${esc(U.keyBad)}</span><span><i class="tt-k4"></i>${esc(U.keyNew)}</span></p></div><div class="st-soup-ui"><div class="st-ctl"></div>
      <div class="st-meter"><span><b class="m1">0</b>ימים</span><span><b class="m2">0</b>טעויות היום</span><span><b class="m3">?</b>מה הקבוצה למדה</span></div><p class="st-say" aria-live="polite">${esc(U.say0)}</p></div>`;
    const ctl=w.querySelector('.st-ctl'), say=w.querySelector('.st-say'), pl=[...w.querySelectorAll('.tt-pl')];
    const b1=btn('st-btn go',esc(U.b1)), b2=btn('st-btn hot',esc(U.b2)); ctl.append(b1,b2); let timer=null;
    function run(hurt){ clearInterval(timer); const r=rng(11); let d=0; const HURT=6;
      pl.forEach((c,i)=>c.setAttribute('class','tt-pl'+(hurt&&i===HURT?' hurt':'')));
      const step=()=>{ d++; /* errors fall as the team learns; with a hurt player the lesson is wrong, and healthy players start to err */
        const base=Math.round(10*Math.pow(.89,d-1)); const extra=hurt&&d>=3?Math.round((d-2)*1.3):0; const n=base+extra;
        const who=new Set(); if(hurt) who.add(HURT); while(who.size<Math.min(11,n)) who.add(Math.floor(r()*11));
        pl.forEach((c,i)=>c.setAttribute('class','tt-pl'+(who.has(i)?' err':'')+(hurt&&i===HURT?' hurt':'')));
        w.querySelector('.m1').textContent=d; w.querySelector('.m2').textContent=n;
        w.querySelector('.m3').textContent=hurt&&d>=3?'לשמור חזק מדי':(d>1?'לשמור על הכדור':'?');
        if(d>=7){ clearInterval(timer); say.textContent=hurt?U.sayHurt:U.sayRun; } };
      say.textContent='...'; if(RM){ for(let k=0;k<7;k++) step(); } else timer=setInterval(step,650); }
    b1.onclick=()=>run(false); b2.onclick=()=>run(true);
    return w;
  }
  const S=window.STATION||{};
  if(S['Wear Ledger']) S['Wear Ledger'].spec.analogy.widget=hangar;
  if(S['Fleet Memory']) S['Fleet Memory'].spec.analogy.widget=video;
})();
