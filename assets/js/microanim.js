/* microanim.js · small explanatory animations ("what actually happens") for stations and labs.
   window.MA.svg(type, params) → HTML string of an animated SVG (viewBox 240×150).
   window.MA.mount(root) → starts every .ma inside root (they play in a loop while visible).
   Mechanics: elements carry data-t="k"; the runner turns them .on in order (k = 0,1,2…), holds, and restarts.
   CSS (microanim.css) decides what "on" means: fade in (default), .g grow, .mv move by --dx/--dy, .rt rotate to --r,
   .sh shake, .bl blink. prefers-reduced-motion shows the final frame. Text labels are Hebrew, anchored "middle". */
(function(){
  const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const T=(x,y,s,c,t)=>`<text x="${x}" y="${y}" class="ma-t ${c||''}"${t!=null?` data-t="${t}"`:''}>${E(s)}</text>`;
  const doc=(x,y,w,h,c)=>`<g class="${c||''}"><path d="M${x} ${y}h${w-10}l10 10v${h-10}h-${w}z" class="ma-paper"/><path d="M${x+w-10} ${y}v10h10" class="ma-fold"/>${[0,1,2,3].map(i=>`<path d="M${x+6} ${y+16+i*8}h${w-14}" class="ma-line"/>`).join('')}</g>`;
  const person=(x,y,c,t)=>`<g class="${c||''}"${t!=null?` data-t="${t}"`:''}><circle cx="${x}" cy="${y-12}" r="7" class="ma-head"/><path d="M${x-11} ${y+10}q11-22 22 0z" class="ma-body"/></g>`;
  const box=(x,y,w,h,c,t,extra)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" class="${c||'ma-box'}"${t!=null?` data-t="${t}"`:''}${extra||''}/>`;
  const check=(x,y,t,bad)=>bad?`<g data-t="${t}" class="ma-bad"><circle cx="${x}" cy="${y}" r="7"/><path d="M${x-3} ${y-3}l6 6M${x+3} ${y-3}l-6 6"/></g>`:`<g data-t="${t}" class="ma-ok"><circle cx="${x}" cy="${y}" r="7"/><path d="M${x-3.5} ${y}l2.5 2.5l4.5-5"/></g>`;
  const cap=(s)=>s?T(120,145,s,'ma-cap'):'';
  const S={
    /* a file arrives and unfolds into rows of names and data, with a title */
    file(p){ const rows=p.rows||[['Darnell Hayes','MS · 39203','✓ ✗ ✓'],['Ana Ruiz','TX · 78701','✓ ✓ ✓'],['Lee Park','OH · 43004','✗ ✗ ✓'],['Mia Cole','GA · 30303','✓ ✗ ✗']];
      return `<g class="mv" data-t="0" style="--dx:0px;--dy:-30px">${doc(8,96,30,38)}</g>`+
        box(46,14,190,22,'ma-head-bar',1)+T(141,29,p.title||'קובץ בוחרים · ספטמבר 2026','ma-w',1)+
        box(46,38,190,14,'ma-colh',2)+T(198,48,'שם','ma-s',2)+T(122,48,'מיקוד','ma-s',2)+T(68,48,'הצביע','ma-s',2)+
        rows.map((r,i)=>`<g data-t="${3+i}">${box(46,54+i*18,190,16,'ma-row')}${T(198,65+i*18,r[0],'ma-s ma-ltr')}${T(122,65+i*18,r[1],'ma-s ma-ltr')}${T(68,65+i*18,r[2],'ma-s')}</g>`).join('')+
        T(145,136,p.foot||'210 מיליון שורות, כל המדינות','ma-dim',3+rows.length); },
    /* a document travels from a computer to a server */
    upload(p){ return `<rect x="168" y="50" width="56" height="38" rx="4" class="ma-box"/><path d="M160 92h72" class="ma-stroke"/>`+T(196,108,p.from||'הספק','ma-s')+
        `<g class="ma-server"><rect x="18" y="38" width="44" height="58" rx="5" class="ma-box"/>${[0,1,2].map(i=>`<path d="M26 ${52+i*14}h28" class="ma-line"/>`).join('')}</g>`+T(40,110,p.to||'המכון','ma-s')+
        `<g class="mv" data-t="0" style="--dx:-120px;--dy:0px">${doc(184,54,22,28)}</g>`+check(40,30,1)+cap(p.cap); },
    /* a page is scanned row by row; one row may fail */
    scan(p){ const n=5; return doc(70,16,100,112,'')+[...Array(n)].map((_,i)=>check(186,36+i*18,1+i,p.bad&&i===n-2)).join('')+
        `<rect x="66" y="16" width="108" height="6" rx="3" class="ma-beam mv" data-t="0" style="--dx:0px;--dy:104px"/>`+cap(p.cap||'בודקים מבנה, עמודות ותאריך'); },
    /* names turn into encrypted keys behind a lock */
    lock(p){ return box(132,34,96,26,'ma-box')+T(180,51,p.from||'Darnell Hayes','ma-s ma-ltr')+
        `<g data-t="1" class="sh"><rect x="104" y="40" width="18" height="16" rx="3" class="ma-lock"/><path d="M107 40v-5a6 6 0 0 1 12 0v5" class="ma-stroke"/></g>`+
        `<path d="M128 47h-18" class="ma-arrow" data-t="1"/>`+box(12,34,90,26,'ma-box ma-key',2)+T(57,51,p.to||'MS-…8841','ma-s ma-ltr',2)+
        T(180,84,'שם גלוי','ma-dim')+T(57,84,'מזהה מוצפן','ma-dim',2)+cap(p.cap); },
    /* bars per region compared with last month; one drops and the load stops */
    count(p){ const H=[52,40,60,46,58]; return H.map((h,i)=>`<rect x="${40+i*36}" y="${110-h}" width="14" height="${h}" class="ma-ghost"/><rect x="${56+i*36}" y="${110-(i===3&&p.stop!==false?h*.5:h)}" width="14" height="${i===3&&p.stop!==false?h*.5:h}" class="g ${i===3&&p.stop!==false?'ma-hot':'ma-bar'}" data-t="${i}"/>`).join('')+
        `<path d="M30 110h190" class="ma-stroke"/>`+T(64,124,'החודש הקודם','ma-dim')+T(170,124,'החודש','ma-dim')+
        (p.stop!==false?`<g data-t="6" class="sh"><circle cx="164" cy="36" r="14" class="ma-stop"/>${T(164,40,'עצור','ma-w')}</g>`:'')+cap(p.cap); },
    /* a respondent card is compared with candidates in the file; best score wins (or a tie: no match) */
    match(p){ const c=p.cands||[['Darnell Hayes · 1975','0.97'],['Dana Hayes · 1981','0.12']]; const tie=!!p.tie;
      return box(156,50,80,40,'ma-box ma-me')+T(196,66,p.who||'ד. הייז','ma-s')+T(196,80,p.sub||'39203 · 1975','ma-s ma-ltr')+
        c.map((x,i)=>`<g data-t="${1+i}">${box(2,22+i*56,122,36,'ma-box')}${T(63,38+i*56,x[0],'ma-s ma-ltr')}${T(63,52+i*56,'ציון '+x[1],'ma-s '+((tie||i===0)?'ma-acc':'ma-dim'))}</g>`).join('')+
        `<path d="M156 70 C140 70 140 40 124 40" class="ma-link" data-t="3"/><path d="M156 70 C140 70 140 96 124 96" class="ma-link ${tie?'':'ma-faint'}" data-t="3"/>`+
        (tie?`<g data-t="4">${T(140,74,'?','ma-big ma-hot')}</g>`+T(120,140,p.cap||'שני מועמדים קרובים: לא מנחשים','ma-cap',4):check(140,30,4)+T(120,140,p.cap||'נמצא: 0.97, מעל הסף 0.90','ma-cap',4)); },
    /* horizontal bars filling up; a low one gets flagged */
    meter(p){ const b=p.bars||[['כולל',84],['מבוגרים',90],['צעירים',66]]; return b.map((x,i)=>`${T(206,34+i*32,x[0],'ma-s')}<rect x="20" y="${24+i*32}" width="140" height="14" rx="7" class="ma-track"/><rect x="20" y="${24+i*32}" width="${1.4*x[1]}" height="14" rx="7" class="gx ${i===p.flag?'ma-hot':'ma-bar'}" data-t="${i}"/>${T(20+1.4*x[1]+16,35+i*32,x[1]+'%','ma-s',i)}`).join('')+
        (p.flag!=null?`<g data-t="${b.length}" class="bl">${T(120,138,p.cap||'תא נמוך מסומן, ונכתב בדוח','ma-cap ma-hot')}</g>`:cap(p.cap)); },
    /* past participation becomes a probability on a gauge */
    model(p){ const h=p.hist||[['2020','✓'],['2022','✗'],['2024','✓']]; return h.map((x,i)=>`<g data-t="${i}">${box(178,18+i*30,48,24,'ma-box')}${T(194,34+i*30,x[0],'ma-s')}${T(216,35+i*30,x[1],x[1]==='✓'?'ma-acc':'ma-hot')}</g>`).join('')+
        `<path d="M170 60h-36" class="ma-arrow" data-t="3"/>`+
        `<path d="M24 100a52 52 0 0 1 104 0" class="ma-track2"/><g class="rt" data-t="4" style="--r:${-90+180*(p.v||0.31)}deg" transform-origin="76 100"><path d="M76 100v-44" class="ma-needle"/></g><circle cx="76" cy="100" r="5" class="ma-dot"/>`+
        T(76,124,p.out||'סיכוי להצביע: 0.31','ma-s ma-acc',4)+cap(p.cap); },
    /* probabilities move together until their total meets the target line */
    calib(p){ const B=[30,55,72,44,62]; const tg=p.target||52; return `<path d="M20 ${120-tg}h200" class="ma-target"/>`+T(206,120-tg-6,tg+'%','ma-s ma-acc')+
        B.map((h,i)=>`<rect x="${34+i*34}" y="${120-h}" width="20" height="${h}" class="ma-bar g2" data-t="${i===0?1:1}" style="--s:${tg/50}"/>`).join('')+
        `<path d="M20 120h200" class="ma-stroke"/>`+T(120,136,p.cap||'כל הסיכויים זזים יחד, והסדר ביניהם נשמר','ma-cap',2)+T(60,22,'לפני: סכום 70%','ma-dim',0)+T(160,22,'אחרי: '+tg+'%','ma-acc',2); },
    /* people get weights: some count more, some less */
    weight(p){ const W=p.w||[1.6,0.6,1,0.35,1.2]; return W.map((w,i)=>`<g transform="translate(${36+i*42} 70)"><g class="g3" data-t="${1}" style="--s:${w}">${person(0,0)}</g>${T(0,40,'×'+w,'ma-s',2)}</g>`).join('')+
        `<path d="M20 118h200" class="ma-stroke"/>`+T(120,136,p.cap||'כל משיב שווה כמו הסיכוי שלו לבוא','ma-cap',2); },
    /* a chart spikes and a bell rings */
    alarm(p){ return `<path d="M20 110 L60 100 L90 104 L120 98 L150 102" class="ma-lineC"/><path d="M150 102 L176 60 L200 64" class="ma-lineC ma-hotline" data-t="1"/>`+
        `<g class="sh" data-t="2"><path d="M196 24a12 12 0 0 1 12 12v10l4 6h-32l4-6v-10a12 12 0 0 1 12-12z" class="ma-bell"/><circle cx="196" cy="56" r="3" class="ma-bell"/></g>`+
        T(120,24,p.label||'נרשמים חדשים, מחוז הינדס','ma-s')+T(188,82,p.ratio||'×1.8','ma-s ma-hot',1)+cap(p.cap||'קפיצה מעל ×1.5 מרימה דגל'); },
    /* a person not in the file still gets a seat, marked */
    fallback(p){ return person(190,80)+T(190,110,p.who||'לא נמצא בקובץ','ma-s')+box(150,18,80,24,'ma-box ma-x',0)+T(190,34,'אין שורה בקובץ','ma-s ma-hot',0)+
        `<path d="M168 76h-46" class="ma-arrow" data-t="1"/>`+`<g data-t="2">${box(30,52,88,48,'ma-box ma-flag')}${T(74,72,'ממוצע התא','ma-s')}${T(74,88,'+ מה שאמר','ma-s')}</g>`+
        `<g data-t="3">${T(74,40,'⚑ מסומן בדוח','ma-s ma-acc')}</g>`+cap(p.cap); },
    /* a vault keeps rows inside; only a summary leaves; a row request bounces */
    vault(p){ return `<rect x="120" y="20" width="104" height="96" rx="8" class="ma-vault"/><circle cx="208" cy="68" r="8" class="ma-stroke"/>`+[0,1,2,3].map(i=>`<path d="M132 ${36+i*14}h56" class="ma-line"/>`).join('')+
        `<g class="mv" data-t="0" style="--dx:-86px;--dy:0px">${box(126,92,60,20,'ma-box ma-sum')}${T(156,106,'סיכום לתא','ma-s')}</g>`+
        `<g data-t="1">${box(2,22,98,22,'ma-box ma-x')}${T(51,37,p.req||'בקשה: 4,000 שורות','ma-s')}</g><g data-t="2" class="sh">${T(110,42,'✕','ma-big ma-hot')}</g>`+cap(p.cap||'יוצאים רק סיכומים; שורות נשארות בפנים'); },
    /* a page writes itself from tables; one line is pinned; a seal */
    report(p){ return doc(60,10,120,124,'')+[0,1,2,3,4,5].map(i=>`<path d="M72 ${32+i*14}h${i===4?96:80}" class="${i===4?'ma-pin':'ma-line2'}" data-t="${i}"/>`).join('')+
        `<g data-t="7" class="sh"><circle cx="160" cy="118" r="14" class="ma-seal"/>${T(160,122,'✓','ma-w')}</g>`+T(210,92,p.pin||'שורה קבועה','ma-s ma-hot',5)+cap(p.cap); },
    /* the same message through phone, text and mail to a person */
    send(p){ const ch=p.ch||['טלפון','מסרון','מכתב']; return ch.map((c,i)=>`${box(170,18+i*36,58,26,'ma-box')}${T(199,35+i*36,c,'ma-s')}`).join('')+person(40,82)+
        ch.map((c,i)=>`<path d="M168 ${31+i*36} L62 76" class="ma-link ${i===(p.ok==null?2:p.ok)?'':'ma-faint'}" data-t="${i}"/>`).join('')+check(40,40,3)+cap(p.cap||'כשערוץ אחד לא עובד, מנסים ערוץ אחר'); },
    /* STOP closes every channel */
    stop(p){ return person(200,80)+`<g data-t="0">${box(150,22,70,24,'ma-box ma-x')}${T(185,38,'"הסר"','ma-s ma-hot')}</g>`+
        ['טלפון','מסרון','מכתב'].map((c,i)=>`${box(20,24+i*34,64,24,'ma-box')}${T(52,40+i*34,c,'ma-s')}<g data-t="${1+i}">${T(96,41+i*34,'✕','ma-hot ma-big2')}</g>`).join('')+cap(p.cap||'בקשה אחת עוצרת את כל הערוצים'); },
    /* lines are appended to a ledger; nothing is erased */
    ledger(p){ const L=p.lines||['18:02 · טלפון · אין מענה','18:40 · טלפון · תפוס','19:15 · מסרון · נמסר','08:10 · מכתב · נשלח']; return box(30,14,180,112,'ma-box')+L.map((l,i)=>`<g data-t="${i}">${T(120,36+i*24,l,'ma-s')}<path d="M44 ${42+i*24}h152" class="ma-line"/></g>`).join('')+cap(p.cap||'כל ניסיון נרשם, ושום שורה לא נמחקת'); },
    /* effort moves toward the cell that is missing */
    solve(p){ const A=[[80,.75],[80,.75],[40,3]]; return A.map((a,i)=>`${T(214,40+i*34,['עיר','פרבר','כפר'][i],'ma-s')}<rect x="${196-a[0]}" y="${28+i*34}" width="${a[0]}" height="16" rx="8" class="${i===2?'ma-hot':'ma-bar'} g4" data-t="${i===2?1:0}" style="--w:${a[1]}"/>`).join('')+cap(p.cap||'המשמרת הבאה עוברת לתא שחסר'); },
    /* responses pass a filter; bots are stopped */
    filter(p){ return `<path d="M60 20h120l-40 50v40h-40v-40z" class="ma-box"/>`+[0,1,2].map(i=>`<circle cx="${92+i*28}" cy="12" r="5" class="ma-dotA mv" data-t="${i}" style="--dx:${28-i*28}px;--dy:118px"/>`).join('')+
        `<g data-t="3" class="sh">${T(210,40,'🤖','ma-big')}${T(210,60,'נפסל','ma-s ma-hot')}</g>`+cap(p.cap||'תשובה חשודה לא נכנסת לחישוב'); },
    /* random houses are drawn from a full list */
    random(p){ let h=''; let k=0; for(let r=0;r<4;r++) for(let c=0;c<8;c++){ const pick=(r*8+c)%7===3; h+=`<rect x="${20+c*26}" y="${18+r*26}" width="16" height="16" rx="3" class="${pick?'ma-pick':'ma-house'}"${pick?` data-t="${k++}"`:''}/>`; }
      return h+cap(p.cap||'מגרילים כתובות מכל הרשימה, לא רק מי שנרשם'); },
    /* a second, short questionnaire returns */
    wave(p){ return person(40,80)+`<g class="mv" data-t="0" style="--dx:-100px;--dy:0px">${box(150,56,64,30,'ma-box')}${T(182,75,'3 שאלות','ma-s')}</g>`+`<g data-t="1">${check(40,40,1)}</g>`+T(182,40,'שבוע לפני הבחירות','ma-dim')+cap(p.cap||'חוזרים לאותם משיבים, ובודקים מי שינה דעה'); },
    /* tickets ride a rail and wait */
    queue(p){ return `<path d="M20 50h200" class="ma-rail"/>`+[0,1,2].map(i=>`<g class="mv" data-t="${i}" style="--dx:${-60-i*0}px;--dy:0px"><rect x="${150-i*40}" y="54" width="30" height="36" rx="3" class="ma-ticket"/></g>`).join('')+cap(p.cap||'הודעות מחכות בתור, ולא הולכות לאיבוד'); },
    /* a dashboard updates */
    chart(p){ return box(20,14,200,110,'ma-box')+[40,62,30,74,52].map((h,i)=>`<rect x="${42+i*34}" y="${110-h}" width="18" height="${h}" class="ma-bar g" data-t="${i}"/>`).join('')+cap(p.cap); },
    /* a database stores rows */
    db(p){ return `<path d="M80 30v80a40 12 0 0 0 80 0v-80" class="ma-dbb"/><ellipse cx="120" cy="30" rx="40" ry="12" class="ma-dbb"/>`+[0,1,2].map(i=>`<path d="M84 ${56+i*18}a36 10 0 0 0 72 0" class="ma-line" data-t="${i}"/>`).join('')+cap(p.cap); },
    /* gears: generic processing */
    gears(p){ return `<g class="spin" data-t="0" transform-origin="96 70"><circle cx="96" cy="70" r="24" class="ma-gear"/><circle cx="96" cy="70" r="8" class="ma-paper"/></g><g class="spin2" data-t="0" transform-origin="140 92"><circle cx="140" cy="92" r="16" class="ma-gear"/><circle cx="140" cy="92" r="5" class="ma-paper"/></g>`+cap(p.cap); },
    /* a decision tree */
    tree(p){ return `<g>${box(90,14,60,22,'ma-box')}${T(120,29,p.root||'2022?','ma-s')}</g>`+`<path d="M110 36L70 66M130 36l40 30" class="ma-stroke" data-t="0"/>`+
        `<g data-t="1">${box(38,66,64,22,'ma-box')}${T(70,81,p.l1||'הצביע','ma-s')}</g><g data-t="1">${box(138,66,64,22,'ma-box')}${T(170,81,p.l2||'לא','ma-s')}</g>`+
        `<g data-t="2">${T(70,108,p.v1||'0.62','ma-acc')}${T(170,108,p.v2||'0.31','ma-hot')}</g>`+cap(p.cap); },
    /* a shield checks a request against a written rule */
    policy(p){ return `<path d="M120 18l40 14v30c0 28-20 44-40 52c-20-8-40-24-40-52v-30z" class="ma-shield"/>`+T(120,70,'כלל','ma-s')+`<g data-t="0">${T(36,60,p.req||'בקשה','ma-s')}</g><g data-t="1" class="sh">${T(200,60,p.out||'✕ נדחה','ma-s ma-hot')}</g>`+cap(p.cap); },
    /* a clock: scheduled jobs */
    clock(p){ return `<circle cx="120" cy="70" r="44" class="ma-box"/><g class="rt" data-t="0" style="--r:270deg" transform-origin="120 70"><path d="M120 70v-32" class="ma-needle"/></g><path d="M120 70h22" class="ma-needle"/>`+cap(p.cap||'כל לילה, כל חודש: לפי לוח זמנים'); }
  };
  /* pick an animation for a free-text step (lab how-steps) */
  const RULES=[[/מעלה|מעלים|העלא|מגיע מהספק|מהמוכר|SFTP/,'upload'],[/בודק|בדיק|סורק|תקין|מבנה/,'scan'],[/מוצפן|הצפנ|מזהה/,'lock'],[/כמויות|ירידה|מספר השורות|מחוז מול/,'count'],
    [/תאמ|מועמד|ציון|משווה/,'match'],[/שיעור|אחוז ה?התאמה|לפי תא|סופר/,'meter'],[/מודל|לומד|סיכוי|עצי/,'model'],[/כיול|מכייל|יעד|סכום/,'calib'],[/משקל|שקלול|חיתוך/,'weight'],
    [/רישומים|נרשמ|אזעק|קפיצה|דגל|התראה/,'alarm'],[/לא נמצא|חלופי|ממוצע התא/,'fallback'],[/ייצוא|שורות|כספת|סיכומים|שני אנשים|מאשר/,'vault'],[/דוח|הצהרה|מתפרסם|פרסום|דף/,'report'],
    [/מסרון|מכתב|ערוץ|שולח|קישור/,'send'],[/הסר|הסכמה נסגרת|STOP/,'stop'],[/נרשם|רושם|יומן|תיק|ניסיון/,'ledger'],[/מקצה|משמרת|מעביר|מאמץ/,'solve'],[/בוט|חשוד|מהירות|קשב/,'filter'],
    [/מגריל|אקראי|עוגן|כתובות/,'random'],[/גל שני|חוזרים/,'wave'],[/תור|Kafka|אירוע/,'queue'],[/לוח|גרף|מדד/,'chart'],[/טבלה|נשמר|נטענ|PostgreSQL/,'db'],[/כל לילה|כל חודש|שעות|מתוזמ/,'clock']];
  function pick(text){ for(const [re,t] of RULES) if(re.test(text)) return t; return 'gears'; }
  function svg(type,p){ p=p||{}; const f=S[type]||S.gears; return `<svg class="ma ma-${type}" viewBox="0 0 240 150" role="img" aria-label="${E(p.label||p.cap||'')}">${f(p)}</svg>`; }
  /* runner: plays each .ma in steps while it is on screen */
  const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function play(s){ const items=[...s.querySelectorAll('[data-t]')]; const max=items.reduce((m,e)=>Math.max(m,+e.dataset.t),0);
    if(RM){ items.forEach(e=>e.classList.add('on')); return; }
    let k=-1; s._ma=setInterval(()=>{ k++; if(k>max+4){ items.forEach(e=>e.classList.remove('on')); k=-2; return; } items.forEach(e=>{ if(+e.dataset.t===k) e.classList.add('on'); }); },650); }
  function stop(s){ clearInterval(s._ma); s._ma=null; }
  const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{ const s=e.target; if(e.isIntersecting){ if(!s._ma) play(s); } else { stop(s); s.querySelectorAll('[data-t]').forEach(x=>x.classList.remove('on')); } }),{threshold:.3}):null;
  function mount(root){ (root||document).querySelectorAll('svg.ma').forEach(s=>{ if(s._m) return; s._m=1; if(io) io.observe(s); else play(s); }); }
  window.MA={svg,mount,pick,types:Object.keys(S)};
})();
