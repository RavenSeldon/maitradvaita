// Optional phone controls; primary movement, LIGHT and LASER remain visible.
export function mountCityHud(button){
 const setOpen=open=>{document.body.classList.toggle('city-tools-open',open);button.setAttribute('aria-expanded',String(open));};
 button.addEventListener('click',()=>setOpen(button.getAttribute('aria-expanded')!=='true'));
 for(const type of ['pointerdown','pointerup','keydown','keyup'])button.addEventListener(type,e=>e.stopPropagation());
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&button.getAttribute('aria-expanded')==='true'){
   e.preventDefault();e.stopImmediatePropagation();setOpen(false);button.focus();
  }
 },true);
 return {close:()=>setOpen(false)};
}
