/* Case 07 · stage 01 story content (the-thousandth-time). Engine: story.js. Same contract as Case 03-06:
   AV, CAST, castLabel, WHO, whoLabel, bothKeys, SC (scenes), interAt (index of the interactive scene), inter(sEls), tlSvg(), EV, ICO, QZ, qzFin.
   Timeline: broken axis (2004-2020 compressed, 2021-2027 wide, 2028-2041 compressed) so recent events never crowd.
   Framing: three places a robot enters · the door (Daniela), the data factory (Lin), the home (Peggy). No sides. */
window.STORY=window.STORY||{};
window.STORY['the-thousandth-time']=function(api){
  const {H,T,d}=api;
  const AV={
   daniela:`<svg viewBox="0 0 60 60" class="st-av-svg" aria-hidden="true"><circle cx="30" cy="30" r="28" class="av-bg"/><path d="M16 36 q-3 -26 14 -26 q17 0 14 26 q-3 -14 -14 -14 q-11 0 -14 14z" class="av-hair" style="fill:#3a2418"/><circle cx="30" cy="30" r="12" class="av-face" style="fill:#c58c62"/><circle cx="26" cy="29" r="1.6" class="av-eye"/><circle cx="34" cy="29" r="1.6" class="av-eye"/><path d="M26 35 q4 3 8 0" class="av-mouth"/><path d="M17 20 h26 v-4 q-13 -6 -26 0z" style="fill:#c0392b"/><path d="M12 58 q4 -14 18 -14 q14 0 18 14z" class="av-body" style="fill:#2c5e8a"/><rect x="38" y="46" width="12" height="10" rx="1" style="fill:#c9a36a"/></svg>`,
   lin:`<svg viewBox="0 0 60 60" class="st-av-svg" aria-hidden="true"><circle cx="30" cy="30" r="28" class="av-bg"/><path d="M18 27 q1 -14 12 -14 q11 0 12 14 q-4 -6 -12 -6 q-8 0 -12 6z" class="av-hair" style="fill:#1b1b1b"/><circle cx="30" cy="30" r="12" class="av-face" style="fill:#e2b98f"/><circle cx="26" cy="30" r="1.5" class="av-eye"/><circle cx="34" cy="30" r="1.5" class="av-eye"/><path d="M27 36 h6" class="av-mouth"/><path d="M15 26 q15 -20 30 0" fill="none" stroke="#444" stroke-width="2.5"/><rect x="12" y="24" width="5" height="9" rx="2" style="fill:#444"/><rect x="43" y="24" width="5" height="9" rx="2" style="fill:#444"/><path d="M12 58 q4 -14 18 -14 q14 0 18 14z" class="av-body" style="fill:#3f6e5a"/></svg>`,
   peggy:`<svg viewBox="0 0 60 60" class="st-av-svg" aria-hidden="true"><circle cx="30" cy="30" r="28" class="av-bg"/><path d="M15 33 q-2 -23 15 -23 q17 0 15 23 q-4 -12 -15 -12 q-11 0 -15 12z" class="av-hair" style="fill:#d8d4cf"/><circle cx="30" cy="31" r="12" class="av-face" style="fill:#f0cdb0"/><circle cx="25.5" cy="30" r="4" class="av-glass"/><circle cx="34.5" cy="30" r="4" class="av-glass"/><circle cx="25.5" cy="30" r="1.3" class="av-eye"/><circle cx="34.5" cy="30" r="1.3" class="av-eye"/><path d="M26 37 q4 2 8 0" class="av-mouth"/><path d="M12 58 q4 -14 18 -14 q14 0 18 14z" class="av-body" style="fill:#8e5b8f"/></svg>`
  };
  const CAST=[
   ['daniela','דניאלה רייס, 34, שליחה בברוקלין','הדלת. פעמיים בשבוע היא מוסרת חבילות ליחידה של Reflex, ובפעם הראשונה כמעט ברחה. היא רואה את הרובוטים מבחוץ, כמו רוב העולם: מרשימים, מצחיקים, ולא בטוח שהם יחזיקו מעמד.'],
   ['lin','לין האו, 27, מפעיל מרחוק במפעל נתונים בשנגחאי','המפעל. שמונה שעות ביום הוא מזיז רובוט בחנות מדומה, משקפי מציאות מדומה על הראש. כל תנועה שלו נשמרת כשיעור. הוא רואה מבפנים כמה עולה כל שיעור.'],
   ['peggy','פגי אוקונור, 74, מורה בגמלאות בפיטסבורג','הבית. גרה לבד מאז שבעלה נפטר. אחרי נפילה במטבח בחורף, הבן שלה שולח לה קישור לרובוט ביתי. היא לא צריכה רובוט שמופיע. היא צריכה רובוט שעובד גם ביום השלוש-מאות.']];
  const WHO={
   1:['daniela','"בפעם הראשונה שהוא פתח לי, כמעט זרקתי את החבילה. בפעם העשרים כבר אמרתי לו בוקר טוב. השאלה שלי פשוטה: הוא יפתח לי גם בעוד שנה?"'],
   2:['daniela','"ראיתי סרטון של רובוט שמצייר גשר. יפה. אבל אני רוצה לראות אותו סוחב את הארגז של 30 קילו שאני סוחבת, כל יום."'],
   3:['lin','"כשהתחלתי, הרובוט שאני מפעיל עלה יותר ממשכורת של עשר שנים שלי. היום הוא עולה כמו מכונית טובה. ככה זה מרגיש מבפנים."'],
   4:['lin','"החברים שלי מראים לי את הסרטונים מבייג\'ינג. אני מסתכל על הרובוטים בחנות שלנו, שמנסים בפעם השלוש-מאות להרים פחית, ומבין למה הם צריכים אותי."'],
   5:['lin','"הרובוט שלי עושה את התנועה מושלם על המדף שלנו. הזיזו את המדף עשרה סנטימטרים, והוא היה צריך אותי שוב לשבוע."'],
   6:['lin','"אני שיעור מהלך. כל תנועה שלי שווה משהו, אבל רק בפעם הראשונה. את המאה העשרים שלה כבר אף אחד לא צריך."'],
   7:['peggy','"הבן שלי אומר שהרובוט עושה כביסה. שאלתי אותו: כמה כביסות? כי מכונת הכביסה הראשונה שלי החזיקה 22 שנה."'],
   8:['peggy','"אני לא רוצה משהו חזק בבית. אני רוצה משהו שעוצר כשהנכדה עוברת לידו. ואם בגלל זה הוא איטי, שיהיה איטי."'],
   9:['both','דניאלה רואה את הרובוט בדלת, לין מלמד אותו במפעל, ופגי אולי תצטרך אותו בבית. הם לא מכירים זה את זה. את שלושתם תפגשו שוב בכל שלב.']};
  const SC=[];
  // 1 · the door in Brooklyn
  SC.push({n:'הדלת בברוקלין', svg:()=>
    T(200,26,'"צלצלו ומסרו את החבילה ל-Reflex"','sv-h')+
    `<g class="a-up"${d(.1)}><rect x="40" y="50" width="120" height="200" rx="4" class="sv-pod"/><rect x="60" y="66" width="80" height="26" rx="3" class="sv-dom"/>${T(100,84,'Reflex','sv-l')}<circle cx="146" cy="150" r="5" class="sv-co hot"/></g>`+
    `<g class="a-in-r"${d(.7)}><rect x="236" y="66" width="44" height="40" rx="10" class="sv-dom"/><circle cx="250" cy="84" r="4" class="sv-co hot"/><circle cx="266" cy="84" r="4" class="sv-co hot"/><rect x="226" y="110" width="64" height="80" rx="8" class="sv-pod"/><path d="M226 124 l-26 34 l10 6 M290 124 l26 34 l-10 6" stroke="var(--ink)" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M196 166 l-8 -6 M196 166 l-8 6 M320 166 l8 -6 M320 166 l8 6" stroke="var(--accent)" stroke-width="4" stroke-linecap="round"/><rect x="232" y="194" width="52" height="30" rx="4" class="sv-dom"/><circle cx="242" cy="232" r="9" class="sv-co"/><circle cx="274" cy="232" r="9" class="sv-co"/></g>`+
    `<g class="a-pop"${d(1.4)}><line x1="336" y1="66" x2="336" y2="240" class="sv-dash"/>${T(358,156,'2 מ\'','sv-l')}</g>`+
    `<g class="a-pop"${d(1.9)}>${T(258,262,'צבתות במקום ידיים · גלגלים במקום רגליים','sv-l dim')}</g>`+
    T(200,288,'רוב היחידות במתקן: מעמיסות ופורקות משטחים, ואוספות נתונים','sv-l dim')});
  // 2 · the promise
  SC.push({n:'ההבטחה', svg:()=>
    T(200,26,'המוח כבר כאן?','sv-h')+
    [['זריזות יד',90,100,'אדם'],['מהירות וכוח',70,150,'אדם'],['הוראה בעל פה',0,120,'פעם: תכנות']].map(([l,h,r,c],i)=>
      `<g class="a-up"${d(.2+i*.4)}>${T(330,70+i*44,l,'sv-l','end')}<rect x="120" y="${58+i*44}" width="${r}" height="14" rx="4" class="sv-bar warm a-grow-x"${d(.4+i*.4)}/>${h?`<rect x="120" y="${74+i*44}" width="${h}" height="8" rx="3" class="sv-bar cold"/>`:''}${T(112,70+i*44,'רובוט','sv-l sm','end')}</g>`).join('')+
    `<g class="a-in-l"${d(1.6)}><rect x="40" y="200" width="150" height="64" rx="8" class="sv-pod"/><path d="M60 250 q30 -40 60 0 q30 -40 60 0" fill="none" stroke="var(--risk)" stroke-width="3" class="a-draw"${d(2)}/><line x1="64" y1="250" x2="64" y2="224" stroke="var(--risk)" stroke-width="3"/><line x1="176" y1="250" x2="176" y2="224" stroke="var(--risk)" stroke-width="3"/>${T(115,214,'הגולדן גייט, בזרוע','sv-l sm')}</g>`+
    `<g class="a-in-r"${d(2.2)}><rect x="214" y="200" width="150" height="64" rx="8" class="sv-dom"/>${T(289,226,'מודל שפה + מצלמה','sv-l')}${T(289,248,'לימד את עצמו','sv-l hot')}</g>`+
    T(200,288,'פעם תכנתו כל תנועה. היום נותנים מטרה','sv-l dim')});
  // 3 · price falls
  SC.push({n:'המחיר צונח', svg:()=>
    T(200,26,'אותה מכונה, עשרים שנה אחר כך','sv-h')+
    `<line x1="40" y1="220" x2="200" y2="220" class="sv-base"/>`+
    `<rect x="56" y="60" width="54" height="160" rx="5" class="sv-bar cold a-grow"${d(.2)}/><text x="83" y="52" text-anchor="middle" class="sv-v sm cold a-up"${d(.4)}>$1M</text>`+
    `<rect x="132" y="212" width="54" height="8" rx="2" class="sv-bar warm a-grow"${d(.9)}/><text x="159" y="204" text-anchor="middle" class="sv-v sm warm a-up"${d(1.1)}>$<tspan data-to="50">0</tspan>K</text>`+
    T(83,240,'אמצע שנות ה-2000','sv-l sm')+T(159,240,'2026','sv-l')+
    `<g class="a-in-l"${d(1.4)}><rect x="222" y="58" width="150" height="170" rx="8" class="sv-pod"/>${T(297,82,'Unitree, מחיר ממוצע','sv-l')}${T(297,108,'2023','sv-l dim')}<text x="297" y="134" text-anchor="middle" class="sv-v sm">593,400 ¥</text>${T(297,160,'2025','sv-l dim')}<text x="297" y="186" text-anchor="middle" class="sv-v sm hot">166,400 ¥</text><text x="297" y="214" text-anchor="middle" class="sv-l hot">ירידה של <tspan data-to="72">0</tspan>%</text></g>`+
    T(200,270,'מנועי רחפנים + סוללות של רכבים חשמליים','sv-l dim')+T(200,290,'"הירידה במחיר מטורפת" · ריגטי, NYU','sv-l dim')});
  // 4 · show or work
  SC.push({n:'מופע או עבודה', svg:()=>
    T(200,26,'לאן הלכו הרובוטים של חצי 2026?','sv-h')+
    `<g class="a-up"${d(.2)}><circle cx="110" cy="146" r="70" class="sv-pod"/><path d="M110 146 L110 76 A70 70 0 1 1 49.4 181 Z" class="sv-dom hot a-pop"${d(.6)}/>${T(110,150,'60%+','sv-v md')}${T(110,236,'בידור, נתונים, מחקר','sv-l')}</g>`+
    `<g class="a-in-r"${d(1.2)}><rect x="220" y="60" width="160" height="100" rx="8" class="sv-dom"/>${T(300,84,'Unitree · אוגוסט 2026','sv-l')}<polyline points="236,146 260,138 284,100 308,84 332,90 356,72" fill="none" stroke="var(--accent)" stroke-width="3" class="a-draw"${d(1.5)}/><text x="300" y="124" text-anchor="middle" class="sv-l hot">עלייה של יותר מ-<tspan data-to="400">0</tspan>%</text></g>`+
    `<g class="a-pop"${d(2)}>${T(300,190,'יום מסחר ראשון','sv-l dim')}${T(300,214,'מחיר הנפקה: 150.8 ¥','sv-l dim')}</g>`+
    T(200,276,'קפיצה לגובה, טניס שולחן · Counterpoint, חצי ראשון 2026','sv-l dim')});
  // 5 · the blind gymnast
  SC.push({n:'המתעמל העיוור', svg:()=>
    T(200,26,'מושלם בסימולציה, עד המדרכה','sv-h')+
    `<rect x="30" y="50" width="150" height="110" rx="8" class="sv-dom"/>${T(105,70,'סימולציה','sv-l')}`+Array.from({length:8},(_,i)=>`<circle cx="${50+i*16}" cy="${130-((i*13)%40)}" r="5" class="sv-co a-blink"${d(i*.15)}/>`).join('')+T(105,150,'אלפים בשנייה · זמן מחשב','sv-l sm')+
    `<rect x="220" y="50" width="150" height="110" rx="8" class="sv-pod"/>${T(295,70,'עולם אמיתי','sv-l')}<circle cx="295" cy="120" r="7" class="sv-co hot a-blink"/>${T(295,150,'אחד, בזמן שעון','sv-l sm')}`+
    `<line x1="30" y1="246" x2="370" y2="246" class="sv-base"/><rect x="250" y="232" width="34" height="14" class="sv-dom"/>${T(267,268,'מדרכה','sv-l hot')}`+
    `<g class="a-topple"${d(1.2)}><circle cx="200" cy="196" r="10" class="sv-co"/><rect x="188" y="190" width="24" height="5" class="sv-co hot"/><line x1="200" y1="206" x2="200" y2="230" stroke="var(--ink)" stroke-width="5"/><line x1="200" y1="230" x2="190" y2="246" stroke="var(--ink)" stroke-width="4"/><line x1="200" y1="230" x2="210" y2="246" stroke="var(--ink)" stroke-width="4"/></g>`+
    T(200,290,'"המתעמל העיוור" · ג\'ים פאן, Nvidia','sv-l dim')});
  // 6 · hungry for data
  SC.push({n:'רעב לנתונים', svg:()=>
    T(200,26,'כמה עולה שיעור אחד?','sv-h')+
    [['Asimov · ביקור ראשון','חינם','חדש = שווה'],['Asimov · ביקור חוזר','10 דולר לשעה','חוזר = שווה פחות'],['Tau · עם רובוט','60 דולר לשעה','הרובוט מנקה']].map(([a,b,c],i)=>
      `<g class="a-in-l"${d(.2+i*.4)}><rect x="30" y="${48+i*52}" width="220" height="42" rx="6" class="${i?'sv-pod':'sv-dom'}"/>${T(140,66+i*52,a,'sv-l')}${T(140,82+i*52,c,'sv-l dim sm')}<text x="315" y="${74+i*52}" text-anchor="middle" class="sv-l ${i===2?'hot':''}">${b}</text></g>`).join('')+
    `<g class="a-up"${d(1.6)}><rect x="30" y="212" width="160" height="50" rx="6" class="sv-dom"/>${T(110,232,'AgiBot · מפעל נתונים','sv-l')}${T(110,252,'3,000 מ"ר · חנות מדומה','sv-l dim')}</g>`+
    `<g class="a-up"${d(2)}><rect x="210" y="212" width="160" height="50" rx="6" class="sv-pod"/>${T(290,232,'צי של 10,000','sv-l')}${T(290,252,'מהר יותר מיוטיוב','sv-l hot')}</g>`+
    T(200,288,'מי מוכן שיצלמו את הכלים המלוכלכים שלו?','sv-l dim')});
  // 7 · the body wears (interactive)
  SC.push({n:'הגוף מתבלה', inter:true, svg:()=>
    T(200,24,'כבל אחד, 20 מיליון כיפופים. מתי הוא נגמר?','sv-h')+
    `<path id="st-bw-cable" d="M80 150 q60 -90 120 0" fill="none" stroke="var(--ink)" stroke-width="9" stroke-linecap="round"/><circle cx="80" cy="150" r="10" class="sv-co"/><circle cx="200" cy="150" r="10" class="sv-co"/>`+
    `<rect x="236" y="70" width="140" height="96" rx="8" class="sv-dom"/>${T(306,92,'הכבל ייגמר בעוד','sv-l')}<text id="st-bw-out" x="306" y="132" text-anchor="middle" class="sv-v md"></text><text id="st-bw-sub" x="306" y="154" text-anchor="middle" class="sv-l dim"></text>`+
    `<rect x="40" y="196" width="320" height="16" rx="8" class="sv-pod"/><rect id="st-bw-bar" x="40" y="196" width="0" height="16" rx="8" style="fill:var(--risk);opacity:.75"/>`+
    `<text id="st-bw-dir" x="200" y="244" text-anchor="middle" class="sv-l"></text>`+
    T(200,282,'Reflex: לפחות 20M כיפופים · 10 בדקה, 24/7 ≈ 4 שנים','sv-l dim')});
  // 8 · strong or safe
  SC.push({n:'חזק או בטוח', svg:()=>
    T(200,30,'אותו רובוט, שני מקומות','sv-h')+
    `<g class="a-in-l"${d(.2)}><rect x="30" y="50" width="160" height="130" rx="6" class="sv-pod"/>${Array.from({length:7},(_,i)=>`<line x1="${42+i*22}" y1="84" x2="${42+i*22}" y2="104" class="sv-dash"/>`).join('')}${T(110,74,'בכלוב','sv-l')}<text x="110" y="140" text-anchor="middle" class="sv-v md cold"><tspan data-to="100">0</tspan></text>${T(110,166,'יחידות בשעה (המחשה)','sv-l sm')}</g>`+
    `<g class="a-in-r"${d(.7)}><rect x="210" y="50" width="160" height="130" rx="6" class="sv-dom"/>${T(290,74,'ליד אנשים','sv-l')}<circle cx="290" cy="132" r="34" fill="none" stroke="var(--risk)" stroke-width="2" stroke-dasharray="5 4"/><text x="290" y="140" text-anchor="middle" class="sv-v md warm"><tspan data-to="60">0</tspan></text>${T(290,176,'יחידות בשעה (המחשה)','sv-l sm')}</g>`+
    `<g class="a-pop"${d(1.4)}>${T(200,206,'1x: סריג נורדי · Sprout: נסוג כשדוחפים · Threehalves: לא נכנס בדלת','sv-l')}</g>`+
    `<g class="a-pop"${d(1.9)}>${T(200,234,'רגליים: יקרות ולא יציבות · גלגלים: חזקים ובטוחים','sv-l dim')}</g>`+
    T(200,266,'תקן שיתיר לרובוט מהיר ליד אדם: עוד אין','sv-l hot')});
  // 9 · the home as a proving ground
  SC.push({n:'הבית כמגרש ניסוי', svg:()=>
    T(200,26,'מי ישלם, ועל מה?','sv-h')+
    `<g class="a-up"${d(.2)}><path d="M40 120 L110 60 L180 120 V230 H40Z" class="sv-pod"/>${T(110,150,'1.6M','sv-v md')}${T(110,176,'בתים בארה"ב, 2040','sv-l')}${T(110,200,'~$30,000 · Morgan Stanley','sv-l sm')}</g>`+
    `<line x1="220" y1="230" x2="380" y2="230" class="sv-base"/>`+
    `<rect x="236" y="${230-40}" width="50" height="40" rx="4" class="sv-bar cold a-grow"${d(.8)}/><text x="261" y="${222-40}" text-anchor="middle" class="sv-v sm cold a-up"${d(1)}>$5K</text>`+
    `<rect x="310" y="${230-160}" width="50" height="160" rx="4" class="sv-bar warm a-grow"${d(1.2)}/><text x="335" y="${222-160}" text-anchor="middle" class="sv-v sm warm a-up"${d(1.4)}>$20K</text>`+
    T(261,250,'מוכנים לשלם','sv-l sm')+T(335,250,'1x גובה','sv-l sm')+
    T(200,282,'לוקח כביסה: גיבור · לוקח עבודה: נבל','sv-l dim')});

  // timeline · broken axis
  const AX=[[2004,40],[2020,230],[2021,262],[2023,330],[2025,470],[2026,560],[2026.95,800],[2028,830],[2041,970]];
  const X=y=>{ if(y<=AX[0][0]) return AX[0][1]; for(let i=1;i<AX.length;i++){ const [y0,x0]=AX[i-1],[y1,x1]=AX[i]; if(y<=y1) return x0+(y-y0)/(y1-y0)*(x1-x0); } return 970; };
  const EV=[
   [2005,'bot','אמצע שנות ה-2000','במעבדה של לודוביק ריגטי: אחד הרובוטים דמויי האדם הראשונים שלו, בכמיליון דולר.',3],
   [2022.75,'bot2','ספטמבר 2022','טסלה מציגה אב-טיפוס של Optimus. לפי הדיווח, הוא הצית את גל העניין בתחום.',2],
   [2023.4,'yuan','2023','המחיר הממוצע של רובוט Unitree: 593,400 יואן (כ-82,600 דולר).',3],
   [2024.4,'box','2024','AgiBot פותחת "מפעל נתונים" של 3,000 מ"ר בשנגחאי, עם חנות נוחות מדומה.',6],
   [2025.5,'yuan2','2025','המחיר הממוצע של Unitree: 166,400 יואן. ירידה של 72% בשנתיים.',3],
   [2026.3,'pie','חצי ראשון 2026','לפי Counterpoint, יותר מ-60% מהמשלוחים: בידור, איסוף נתונים ומחקר.',4],
   [2026.55,'medal','קיץ 2026','משחקי הרובוטים דמויי האדם בבייג\'ינג: קפיצה לגובה וטניס שולחן.',4],
   [2026.63,'chart','19 באוגוסט 2026','מניות Unitree מונפקות בשנגחאי ועולות ביותר מ-400% ביום הראשון.',4],
   [2026.9,'doc','28 בנובמבר 2026','התדריך של The Economist: "הרובוטים מגיעים, אבל אולי לא כמו שמבטיחים".',9],
   [2031,'home','2031','התחזית של קירתנה גופלקרישנן, Google DeepMind: מיליון רובוטים בבתים בארה"ב.',9],
   [2035,'flag','2035','לפי ראובן סקריבן, סין תשמור על ההובלה לפחות עד אז.',4],
   [2040,'home2','2040','Morgan Stanley: 1.6 מיליון רובוטים בבתים בארה"ב, בכ-30,000 דולר.',9]];
  const ICO={
   bot:'<rect x="-7" y="-12" width="14" height="10" rx="3" class="ti-doc"/><rect x="-9" y="-1" width="18" height="13" rx="3" class="ti-doc"/><circle cx="-3" cy="-7" r="1.6" class="ti-hot"/><circle cx="3" cy="-7" r="1.6" class="ti-hot"/>',
   bot2:'<rect x="-7" y="-12" width="14" height="10" rx="3" class="ti-doc"/><rect x="-9" y="-1" width="18" height="13" rx="3" class="ti-hot"/>',
   yuan:'<circle r="11" class="ti-doc"/><text x="0" y="4" text-anchor="middle" style="font-size:12px;fill:var(--ink)">¥</text>',
   yuan2:'<circle r="11" class="ti-hot"/><text x="0" y="4" text-anchor="middle" style="font-size:12px;fill:#fff">¥</text>',
   box:'<rect x="-11" y="-9" width="22" height="18" rx="2" class="ti-doc"/><line x1="-11" y1="-2" x2="11" y2="-2" class="ti-line"/><rect x="-3" y="-9" width="6" height="7" class="ti-hot"/>',
   pie:'<circle r="11" class="ti-doc"/><path d="M0 0 L0 -11 A11 11 0 1 1 -8 7.5 Z" class="ti-hot"/>',
   medal:'<circle cy="3" r="8" class="ti-hot"/><path d="M-6 -12 L-2 -4 M6 -12 L2 -4" class="ti-line"/>',
   chart:'<rect x="-11" y="-9" width="22" height="18" rx="2" class="ti-doc"/><polyline points="-8,6 -3,2 2,4 8,-6" fill="none" class="ti-line" style="stroke:var(--risk);stroke-width:2"/>',
   doc:'<rect x="-9" y="-11" width="18" height="22" rx="2" class="ti-doc"/><line x1="-5" y1="-4" x2="5" y2="-4" class="ti-line"/><line x1="-5" y1="2" x2="5" y2="2" class="ti-line"/>',
   home:'<path d="M-11 0 L0 -10 L11 0 V10 H-11Z" class="ti-doc"/>',
   home2:'<path d="M-11 0 L0 -10 L11 0 V10 H-11Z" class="ti-hot"/>',
   flag:'<line x1="-6" y1="-11" x2="-6" y2="11" class="ti-line"/><rect x="-6" y="-11" width="16" height="10" class="ti-hot"/>'};
  const QZ=[
   ['למה, לפי הדיווח, קפיצות לגובה וטניס שולחן אומרים מעט על מה שרובוט באמת יכול לעשות?',['כי הרובוטים בסרטונים נשלטים מרחוק','כי מה שנלמד בסימולציה מבוצע כמו תרגיל בעיניים עצומות, ונשבר מול הפתעה','כי אף אחד לא מודד אותם'],1,'זו בעיית "המתעמל העיוור". התרגיל מושלם במקום שבו הסימולציה דומה למציאות, עד שמדרכה או ילד נכנסים לדרך. לין רואה את זה כל פעם שמזיזים מדף.'],
   ['Reflex רוצה כבלים שיחזיקו 20 מיליון כיפופים. כמה זמן זה, ברובוט שעובד 24/7 ועושה את התנועה עשר פעמים בדקה?',['כ-40 שנה','כ-4 שנים','כ-4 חודשים'],1,'10 בדקה × 60 × 24 × 365 זה כ-5.3 מיליון כיפופים בשנה, כלומר כ-4 שנים עד 20 מיליון. נשמע הרבה, עד שזוכרים שפגי מצפה מהרובוט שלה לפחות כמו ממכונת כביסה.'],
   ['מה, לפי הדיווח, הופך את הבית למגרש ניסוי טבעי לרובוטים?',['בבית אין ילדים','בבית לא צריך כוח עצום, והעבודה פחות אינטנסיבית, אז הרובוט מספיק להחזיר את המחיר לפני שהוא מתבלה','בבית אין תקנים'],1,'בבית קל יותר להיות בטוחים, והשחיקה איטית יותר. אבל זה גם המקום שבו הפעם האלף הכי חשובה: אין שם מהנדס בתורנות, יש את פגי.']];
  return {AV,CAST,WHO,SC,QZ,EV,ICO, interAt:6,
    castLabel:'שלוש דמויות שילוו אתכם (בדויות, מבוססות על אירועים אמיתיים)',
    whoLabel:{daniela:'ומה זה עושה לדניאלה',lin:'ומה זה עושה ללין',peggy:'ומה זה עושה לפגי',both:'שלוש הדמויות'},
    bothKeys:['daniela','lin','peggy'],
    inter(sEls){
  (function(){ const sc=sEls[6]; const box=H('div','st-rg');
    const mk=(lab,id,v,min,max,step,unit)=>{ const l=H('label','st-rg-l'); const s=H('span','',lab); const o=H('b'); const r=H('input'); r.type='range'; r.min=min; r.max=max; r.step=step; r.value=v; r.id=id; r.setAttribute('aria-label',lab); l.append(s,o,r); box.append(l); return [r,o,unit]; };
    const [fi,fo]=mk('כמה פעמים בדקה התנועה חוזרת','st-bw-f',10,1,30,1);
    const [hi,ho]=mk('כמה שעות ביום הרובוט עובד','st-bw-h',24,2,24,1);
    sc.append(box);
    const svg=sc.querySelector('svg'); const out=svg.querySelector('#st-bw-out'), sub=svg.querySelector('#st-bw-sub'), dir=svg.querySelector('#st-bw-dir'), bar=svg.querySelector('#st-bw-bar');
    const LIFE=20e6;
    function draw(){ const f=+fi.value, h=+hi.value; fo.textContent=f+' בדקה'; ho.textContent=h+' שעות';
      const perYear=f*60*h*365; const years=LIFE/perYear;
      out.textContent=years>=1?years.toFixed(1)+' שנים':Math.round(years*12)+' חודשים';
      sub.textContent=Math.round(perYear/1e6*10)/10+' מיליון כיפופים בשנה';
      bar.setAttribute('width',Math.max(4,Math.min(320,320*Math.min(1,4/years))));
      dir.textContent=years>15?'כמו מכונת כביסה טובה: הכבל כנראה לא יהיה הבעיה':(years>3?'כמה שנים, ואז מישהו צריך לדעת שהגיע הזמן להחליף':(years>1?'פחות מתקופת האחריות של רוב המכשירים בבית':'מתבלה לפני שהוא מספיק להחזיר את המחיר')); }
    fi.addEventListener('input',draw); hi.addEventListener('input',draw); draw(); })();
    },
    tlSvg(){
    let s=`<svg viewBox="0 0 1000 326" class="tl-svg" role="img" aria-label="ציר זמן מאמצע שנות ה-2000 ועד 2040: מרובוט של מיליון דולר, דרך הנפקת Unitree, ועד התחזיות לבתים. החלקים של 2004 עד 2020 ושל 2028 עד 2041 מכווצים">`;
    s+=`<rect x="${X(2004)}" y="40" width="${X(2020)-X(2004)}" height="176" class="tl-band"/><text x="${(X(2004)+X(2020))/2}" y="58" text-anchor="middle" class="tl-band-t">15 שנה (מכווץ)</text>`;
    s+=`<rect x="${X(2021)}" y="40" width="${X(2026.95)-X(2021)}" height="176" class="tl-band"/><text x="${(X(2021)+X(2026.95))/2}" y="58" text-anchor="middle" class="tl-band-t">העשור שבו הכל זז</text>`;
    s+=`<rect x="${X(2028)}" y="40" width="${X(2041)-X(2028)}" height="176" class="tl-future"/><text x="${(X(2028)+X(2041))/2}" y="58" text-anchor="middle" class="tl-band-t dim">תחזיות (מכווץ)</text>`;
    [X(2020)+16,X(2028)-14].forEach(x=>{ s+=`<path d="M${x-5} 200 l7 -14 M${x+3} 200 l7 -14" stroke="var(--ink-dim)" stroke-width="2"/>`; });
    [[2005,'2005'],[2015,'2015'],[2022,'2022'],[2023,'2023'],[2024,'2024'],[2025,'2025'],[2026,'2026'],[2031,'2031'],[2040,'2040']].forEach(([y,l])=>{ s+=`<text x="${X(y)}" y="234" text-anchor="middle" class="tl-ax">${l}</text>`; });
    // price line: illustrative, from about $1M to about $50K (Righetti, in the report)
    s+=`<polyline points="${X(2005)},90 ${X(2015)},110 ${X(2020)},136 ${X(2023)},150 ${X(2025)},186 ${X(2026.9)},200" class="tl-line" style="fill:none"/>`;
    s+=`<text x="${X(2026.9)}" y="86" class="tl-cap" text-anchor="start">מחיר רובוט (המחשה): ממיליון ל-50 אלף דולר</text>`;
    const LV=[262,296,262,296,262,296,262,296,262,296,262,296]; EV.forEach(([y,ic,lab],i)=>{ const x=X(y), yy=LV[i];
      s+=`<g class="tl-ev" data-i="${i}" tabindex="0" role="button" aria-label="${lab}: ${EV[i][3]}" style="--i:${i}"><line x1="${x}" y1="216" x2="${x}" y2="${yy-14}" class="tl-stem"/><g transform="translate(${x} ${yy})"><circle r="15" class="tl-ic-bg"/>${ICO[ic]}</g></g>`; });
    s+='</svg>';
      return s; },
    qzFin:'<p>ענית נכון על <b></b>. שימו לב: כל התשובות מצביעות על אותו מקום. הבעיה היא לא לגרום לרובוט להצליח פעם אחת, אלא להמשיך להצליח, מול הפתעות ומול השחיקה. בשלב הבא נפרוש את זה על הלוח, עם הממצאים. מוכנים?</p><a class="qz-next" href="problems.html">לשלב 02: הבעיות ←</a>'};
};
