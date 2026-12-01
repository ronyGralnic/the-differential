/* learnlab-link.js · adds a "מעבדת השרטוט" entry to the spec and architecture panels of candidates that have a
   learning lab page. Config on the page: <body data-labs='{"Second Call":"lab-second-call.html"}'>. */
(function(){
  let map={}; try{ map=JSON.parse(document.body.dataset.labs||'{}'); }catch(e){ return; }
  document.querySelectorAll('.node-head[data-name]').forEach(h=>{
    const url=map[h.dataset.name]; if(!url) return;
    let node=h.parentElement; while(node&&!node.querySelector('.doc-panel')) node=node.parentElement; if(!node) return;
    [['spec','#spec','האפיון'],['arch','#arch','הארכיטקטורה']].forEach(([k,hash,he])=>{
      const p=node.querySelector('.doc-panel[data-doc="'+k+'"]'); if(!p||p.querySelector('.ll-entry')) return;
      const a=document.createElement('a'); a.className='ll-entry'; a.href=url+hash;
      a.innerHTML='<span class="ll-entry-k">חדש · מעבדת השרטוט</span><b>ללמוד את '+he+' של '+h.dataset.name+', צעד אחרי צעד</b><span>שרטוט שנבנה מול העיניים, סיפור אחד, כל הטכנולוגיות, ותרגול שבסופו תשרטטו לבד. הפרק הישן נשאר כאן למטה.</span>';
      const intro=p.querySelector(':scope > .doc-intro'); if(intro) intro.after(a); else p.prepend(a);
    });
  });
})();
