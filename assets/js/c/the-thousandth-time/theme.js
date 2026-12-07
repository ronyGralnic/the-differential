/* Case 07 · the-thousandth-time · themed backdrops (engine: case-theme.js) and animated fall figures (engine: reel-fx.js, cut.anim).
   Theme: the night shift in a robot unit in Brooklyn. Pallets and parcels, amber status lights, a blueprint grid, coiled cables
   and a bend counter that keeps ticking. Everything decorative, dark and quiet behind the text. */
(function(){
  const AMB='#e8a33a', TEAL='#4fb3a2', IVO='#e8e2d0', RED='#d8553a', SKY='#6f8fc4', DIM='#8a93a8';
  const grid=(w,h)=>`<svg viewBox="0 0 ${w} ${h}"><defs><pattern id="ttg" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#1d2a3a" stroke-width="1"/></pattern></defs><rect width="${w}" height="${h}" fill="url(#ttg)"/></svg>`;
  const leds=(n)=>`<svg viewBox="0 0 ${n*22+10} 30">${Array.from({length:n},(_,i)=>`<circle cx="${12+i*22}" cy="15" r="5" fill="${i%5===2?RED:AMB}" opacity=".85">${i%3===0?`<animate attributeName="opacity" values=".2;.9;.2" dur="${2+i%4}s" repeatCount="indefinite"/>`:''}</circle>`).join('')}</svg>`;
  const pallet=()=>`<svg viewBox="0 0 160 120"><rect x="10" y="96" width="140" height="12" fill="#1a2230" stroke="#2c3850"/>${[[16,60,60,36],[80,52,64,44],[30,24,52,36],[86,16,50,36]].map(([x,y,w,h])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#1c2233" stroke="#3a465e"/><path d="M${x+w/2} ${y}v${h}" stroke="${AMB}" stroke-width="1.2" opacity=".5"/>`).join('')}</svg>`;
  const coil=()=>`<svg viewBox="0 0 160 110"><path d="M10 90 C40 10 70 10 80 55 S120 100 150 20" fill="none" stroke="${TEAL}" stroke-width="3" opacity=".7"/><path d="M10 96 C40 16 70 16 80 61 S120 106 150 26" fill="none" stroke="#2c3850" stroke-width="2"/></svg>`;
  const counter=()=>`<svg viewBox="0 0 220 70"><rect x="4" y="8" width="212" height="54" rx="8" fill="#101622" stroke="${DIM}"/><text x="110" y="44" fill="${AMB}" font-size="24" text-anchor="middle" font-family="IBM Plex Mono, monospace">19,999,9<tspan>87<animate attributeName="opacity" values="1;.2;1" dur="1.2s" repeatCount="indefinite"/></tspan></text></svg>`;
  const arm=()=>`<svg viewBox="0 0 160 160"><rect x="60" y="130" width="40" height="18" rx="4" fill="#1c2233" stroke="${IVO}"/><g><path d="M80 130 L80 90 L120 60 L140 74" stroke="${IVO}" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="80" cy="90" r="6" fill="${AMB}"/><circle cx="120" cy="60" r="6" fill="${AMB}"/><animateTransform attributeName="transform" type="rotate" values="0 80 130;-6 80 130;0 80 130" dur="6s" repeatCount="indefinite"/></g></svg>`;
  const skyline=()=>`<svg viewBox="0 0 1060 150" preserveAspectRatio="none"><path d="M0 150 V100 h60 v-36 h80 v36 h50 v-64 h70 v64 h40 v-22 h90 v22 h30 v-84 h60 v84 h50 v-44 h70 v44 h40 v-30 h90 v30 h50 v-70 h60 v70 h40 v-28 h70 v28 h50 V150z" fill="#0a0d16"/><path d="M0 132 H1060" stroke="${AMB}" stroke-width="1" opacity=".25"/>${Array.from({length:50},(_,i)=>`<rect x="${14+i*21}" y="${108+(i%3)*10}" width="6" height="6" fill="${[5,19,33,44].includes(i)?AMB:'#1a2030'}"/>`).join('')}</svg>`;
  const stars=()=>`<svg viewBox="0 0 600 200">${Array.from({length:34},(_,i)=>`<circle cx="${(i*131)%600}" cy="${(i*67)%200}" r="${i%6===0?1.5:.9}" fill="${IVO}" opacity="${.25+(i%4)*.12}"/>`).join('')}</svg>`;
  window.CASE_THEME=window.CASE_THEME||{};
  window.CASE_THEME['the-thousandth-time']={
    reel:{bg:'radial-gradient(110% 70% at 85% 0%, rgba(232,163,58,.12), transparent 55%), radial-gradient(110% 60% at 10% 100%, rgba(79,179,162,.10), transparent 60%), linear-gradient(#0b0f1a, #07090f 70%)',
      items:[
        {svg:grid(620,260),at:0,x:'0%',y:'0%',w:620,op:.5,depth:-10,cls:'wide'},
        {svg:leds(9),at:0,x:'64%',y:'4%',w:220,op:.45,depth:40},
        {svg:arm(),at:.08,x:'4%',y:'14%',w:150,op:.4,depth:90,cls:'float'},
        {svg:counter(),at:.2,x:'74%',y:'30%',w:200,op:.4,depth:140,cls:'float'},
        {svg:coil(),at:.32,x:'6%',y:'44%',w:180,op:.35,depth:60},
        {svg:pallet(),at:.46,x:'70%',y:'56%',w:170,op:.35,depth:120},
        {svg:leds(6),at:.6,x:'4%',y:'68%',w:150,op:.35,depth:100,cls:'float'},
        {svg:pallet(),at:.72,x:'60%',y:'76%',w:140,op:.3,depth:40},
        {svg:skyline(),at:.85,x:'0%',y:'86%',w:1060,op:.6,cls:'wide'}]},
    sky:{bg:'radial-gradient(90% 40% at 50% 100%, rgba(232,163,58,.12), transparent 70%), radial-gradient(60% 40% at 15% 15%, rgba(79,179,162,.14), transparent 70%), linear-gradient(#090c16, #0d1220 60%, #121827)',
      items:[
        {svg:stars(),at:0,x:'0%',y:'0%',w:620,op:.7,cls:'wide'},
        {svg:leds(9),at:0,x:'70%',y:'3%',w:200,op:.25},
        {svg:grid(480,200),at:.1,x:'8%',y:'10%',w:480,op:.25,depth:40,cls:'drift'},
        {svg:arm(),at:.25,x:'54%',y:'26%',w:130,op:.3,depth:60,cls:'float'},
        {svg:counter(),at:.38,x:'4%',y:'40%',w:180,op:.26,depth:80,cls:'float'},
        {svg:coil(),at:.5,x:'26%',y:'52%',w:170,op:.24},
        {svg:pallet(),at:.65,x:'6%',y:'66%',w:120,op:.3,depth:50},
        {svg:skyline(),at:.85,x:'0%',b:'0%',w:1060,op:.6,cls:'wide'}]}
  };

  /* ---------- animated falls (cut.anim) ---------- */
  const FX=window.REEL_FX||{};
  const frame=(inner,label)=>`<svg viewBox="0 0 420 250" role="img" aria-label="${label}"><rect x="4" y="4" width="412" height="242" rx="12" fill="#121522" stroke="#323a52"/>${inner}</svg>`;
  const tx=(x,y,s,c,sz,extra)=>`<text x="${x}" y="${y}" fill="${c||IVO}" font-size="${sz||13}" text-anchor="middle" font-family="TD Hebrew, sans-serif" ${extra||''}>${s}</text>`;
  const appear=(b,d)=>`<animate attributeName="opacity" from="0" to="1" begin="${b}s" dur="${d||.5}s" fill="freeze"/>`;
  const cap=(fig,t)=>{ const p=document.createElement('p'); p.className='ct-cap'; p.style.cssText='text-align:center;margin:4px 0 0;font-size:14px;color:#c8cbd6;line-height:1.6'; p.textContent=t; fig.append(p); };
  const set=(name,fn)=>{ if(FX[name]&&FX[name].cut) FX[name].cut.anim=fn; };
  const box=(x,y,t,col)=>`<rect x="${x-40}" y="${y-16}" width="80" height="32" rx="4" fill="#1c2233" stroke="${col||IVO}"/>${tx(x,y+5,t,col||IVO,12)}`;

  // Fleet Memory · falls at architecture: a worn finger's slip is learned as a brain mistake, and healthy hands crack glasses
  set('Fleet Memory',fig=>{ fig.innerHTML=frame(
    `${tx(210,26,'מה הצי למד מהמעידה של #214?',IVO,13)}
     ${box(350,70,'#214 מועד',AMB)}${box(250,70,'קטע')}${box(150,70,'מתייג')}
     <path d="M308 70H292M208 70H192" stroke="${IVO}"/>
     <rect x="110" y="104" width="80" height="34" rx="4" fill="none" stroke="${RED}" stroke-width="2" stroke-dasharray="5 4"/>${tx(150,126,'גוף או מוח?',RED,12)}
     <path d="M150 88V104" stroke="${RED}" stroke-dasharray="3 3"/>
     <g opacity="0">${appear(.9)}${box(150,170,'מאמן')}<path d="M150 138V154" stroke="${IVO}"/>${tx(150,206,'"ללחוץ חזק יותר"',AMB,12)}</g>
     <g opacity="0">${appear(1.8)}${Array.from({length:10},(_,i)=>`<circle cx="${250+(i%5)*30}" cy="${150+Math.floor(i/5)*34}" r="9" fill="${TEAL}"/>`).join('')}${tx(310,224,'הבריאים',TEAL,12)}</g>
     <g opacity="0">${appear(2.8)}${[0,3,7].map(i=>`<path d="M${244+(i%5)*30} ${144+Math.floor(i/5)*34} l12 12 M${256+(i%5)*30} ${144+Math.floor(i/5)*34} l-12 12" stroke="${RED}" stroke-width="2.5"/>`).join('')}${tx(310,128,'4.1% מהכוסות נסדקות',RED,12)}</g>`,
    'שרטוט: מעידה של רובוט עם גיד שחוק עוברת במתייג בלי תשובה לשאלה גוף או מוח, המאמן לומד ללחוץ חזק, וברובוטים הבריאים כוסות נסדקות');
    cap(fig,'הקופסה המקווקוות לא נפלה. היא אף פעם לא הייתה שם. וכל הצי לומד לפצות על אצבע אחת עייפה.'); });

  // Soft Zone · falls at the POC: the zone cannot see behind the sofa
  set('Soft Zone',fig=>{ fig.innerHTML=frame(
    `${tx(210,26,'מה החיישן רואה בסלון?',IVO,13)}
     <circle cx="260" cy="135" r="86" fill="none" stroke="${SKY}" stroke-dasharray="6 5"/>${tx(330,62,'אזור ההגנה',SKY,11)}
     <rect x="246" y="120" width="28" height="30" rx="4" fill="#1c2233" stroke="${IVO}"/>${tx(260,140,'🤖','',14)}
     <path d="M260 135 L120 70 L120 200 Z" fill="${SKY}" opacity=".12"/>
     <rect x="180" y="150" width="60" height="26" rx="5" fill="#3a2d22" stroke="${AMB}"/>${tx(210,168,'ספה',AMB,11)}
     <g opacity="0">${appear(1)}<circle cx="200" cy="196" r="9" fill="${RED}"/>${tx(200,226,'הנכד',RED,12)}</g>
     <g opacity="0">${appear(2)}<path d="M260 135 L200 196" stroke="${RED}" stroke-width="2" stroke-dasharray="4 4"/>${tx(100,110,'18.9 בשעה',RED,14)}${tx(100,130,'בתוך האזור,',IVO,11)}${tx(100,146,'והבקר לא יודע',IVO,11)}</g>`,
    'שרטוט: רובוט באמצע אזור הגנה, ספה, ונכד מאחוריה שהחיישן לא רואה');
    cap(fig,'במפעל, החיישנים רואים מעבר נקי. בבית יש ספה, ומאחוריה ילד. בטיחות כזו אי אפשר לאשר.'); });

  // Remote Pilot · falls at ideation: the glass reaches the floor before the remote hand
  set('Remote Pilot',fig=>{ fig.innerHTML=frame(
    `${tx(210,26,'מי מגיע קודם: הכוס, או היד?',IVO,13)}
     <line x1="40" y1="200" x2="380" y2="200" stroke="${DIM}"/>${tx(380,222,'0',DIM,11)}${tx(40,222,'0.6 שנ\'',DIM,11)}
     <circle cx="330" cy="60" r="10" fill="none" stroke="${TEAL}" stroke-width="2"><animate attributeName="cy" from="60" to="190" begin=".4s" dur=".7s" fill="freeze"/></circle>
     <g opacity="0">${appear(1.1)}${tx(300,180,'0.25: על הרצפה',RED,12)}</g>
     <g opacity="0">${appear(1.6)}<path d="M60 120 H160" stroke="${AMB}" stroke-width="5" stroke-linecap="round"/>${tx(110,104,'היד של לין',AMB,12)}${tx(110,150,'0.35 עד 0.6',AMB,12)}</g>`,
    'שרטוט: כוס נופלת לרצפה ברבע שנייה, והיד של המפעיל מגיעה אחרי');
    cap(fig,'מוקד מרחוק טוב בהחלטות איטיות. הפעם האלף נכשלת ברגע מהיר.'); });

  set('Twin Gym',fig=>{ fig.innerHTML=frame(
    `${tx(210,26,'מה התאום יודע?',IVO,13)}
     <rect x="40" y="60" width="140" height="120" rx="6" fill="#1c2233" stroke="${IVO}"/>${tx(110,84,'הבית, היום',IVO,12)}
     <rect x="240" y="60" width="140" height="120" rx="6" fill="none" stroke="${SKY}" stroke-dasharray="5 4"/>${tx(310,84,'התאום, מהסריקה',SKY,12)}
     <g opacity="0">${appear(1)}${tx(110,140,'🐕',IVO,28)}</g><g opacity="0">${appear(1.8)}${tx(310,140,'?',RED,28)}</g>`,
    'בית עם כלב חדש, ותאום דיגיטלי שאין בו כלב');
    cap(fig,'התאום יודע מה היה ביום הסריקה. הפעם האלף קורית אחרי.'); });
  set('Shadow Suit',fig=>{ fig.innerHTML=frame(
    `${tx(210,26,'מה החליפה מקליטה?',IVO,13)}
     <circle cx="130" cy="80" r="16" fill="none" stroke="${IVO}" stroke-width="2"/><path d="M130 96 V160 M130 116 L100 140 M130 116 L160 140 M130 160 L110 210 M130 160 L150 210" stroke="${IVO}" stroke-width="2"/>
     ${tx(130,234,'תנועה של אדם',TEAL,12)}
     <g opacity="0">${appear(1.2)}<path d="M260 120 C290 70 320 70 330 110 S360 160 380 90" fill="none" stroke="${AMB}" stroke-width="3"/>${tx(320,180,'כבל שמתבלה',AMB,12)}${tx(320,200,'אין נתון ✗',RED,12)}</g>`,
    'אדם בחליפה מוקלט, וכבל שמתבלה שאין עליו מידע');
    cap(fig,'החליפה מלמדת את התנועה הראשונה. על הכבל ברובוט היא לא יודעת כלום.'); });
  set('Lease Club',fig=>{ fig.innerHTML=frame(
    `${tx(210,26,'לאן הולך הכשל?',IVO,13)}
     ${box(110,110,'פגי',AMB)}${box(310,110,'החברה',SKY)}
     <path d="M150 104 H270" stroke="${TEAL}" stroke-width="2"/>${tx(210,96,'300 דולר',TEAL,12)}
     <g opacity="0">${appear(1)}${tx(310,170,'רובוט נשבר, חודש 8',RED,12)}</g>
     <g opacity="0">${appear(1.8)}${tx(210,214,'הכשל עבר ידיים. הוא לא נעלם.',IVO,13)}</g>`,
    'פגי משלמת לחברה, והרובוט עדיין נשבר');
    cap(fig,'מנוי משנה מי משלם. הוא לא משנה כמה זמן הרובוט מחזיק.'); });
})();
