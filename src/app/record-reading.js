// A local outline over rendered, visible record content. It never changes routes.
export function mountRecordReading(article) {
  if (!article || article.querySelector('.record-reading-nav')) return;
  const overview = article.querySelector('.primary-record');
  const sources = overview?.querySelector('.citations');
  const children = [...article.querySelectorAll('.chamber-records .child-record')];
  const relations = [...article.querySelectorAll('.threads > .relation-card')];
  if (!overview || (!children.length && !relations.length)) return;
  const sections = [
    {label:'Record overview', target:overview},
    ...(sources ? [{label:'Sources & provenance', target:sources.querySelector('summary'), disclosure:sources}] : []),
    ...(children.length ? [{label:`Contained records (${children.length})`,target:article.querySelector('.chamber-records h2')}] : []),
    ...(relations.length ? [{label:`Connections (${relations.length})`,target:article.querySelector('.threads h2')}] : []),
  ];
  const groups = [
    ['Sections', sections],
    ['Contained records',children.map(el=>({label:el.querySelector('h3')?.textContent.trim(),target:el.querySelector('h3')}))],
    ['Recorded connections',relations.map((el,i)=>({label:`${i+1}. ${el.querySelector('h3')?.textContent.trim()}`,target:el.querySelector('h3')}))],
  ];
  const nav=document.createElement('nav');nav.className='record-reading-nav';nav.setAttribute('aria-label','On this record');
  const label=document.createElement('label');label.htmlFor='record-reading-jump';label.textContent='On this record';
  const select=document.createElement('select');select.id='record-reading-jump';select.append(new Option('Jump to a section or connection…',''));
  const targets=[];
  for(const [name,items] of groups) {
    if(!items.length) continue;
    const group=document.createElement('optgroup');group.label=name;
    for(const item of items) if(item.target) {
      group.append(new Option(item.label,String(targets.length)));targets.push(item);
    }
    select.append(group);
  }
  select.addEventListener('change',()=>{
    if(select.value==='') return;
    const item=targets[Number(select.value)];if(!item) return;
    if(item.disclosure) item.disclosure.open=true;
    item.target.tabIndex=-1;
    item.target.focus({preventScroll:true});
    item.target.scrollIntoView({block:'start',behavior:'instant'});
    select.value='';
  });
  nav.append(label,select);
  article.querySelector('.place-actions')?.after(nav);
  article.classList.add('record-reading-enabled');
}
