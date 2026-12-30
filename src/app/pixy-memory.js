// One local, opt-in shelf. Keep only room routes and a line locator. Never
// persist labels, passages, pointer samples or the contents of a selection.
const key='palace-pixy-places-v1';
const room=href=>typeof href==='string' && /^#\/[a-z0-9%_/-]{1,256}$/i.test(href);
const validMark=m=>m && ['index','nodeIndex','offset','signature'].every(k=>Number.isSafeInteger(m[k]) && m[k]>=0)
  && typeof m.context==='string' && m.context.length<180;

export function locator(text) {
  // A change detector, so an edited block cannot silently inherit a mark.
  let tag=0;
  for (let i=0;i<text.length;i++) tag=(Math.imul(tag,31)+text.charCodeAt(i))>>>0;
  return tag;
}

export function shelf(storage=()=>localStorage) {
  function read() {
    try {
      const items=JSON.parse(storage().getItem(key));
      if (!Array.isArray(items)) return null;
      return items.filter(item=>room(item?.href)).slice(0,7).map(({href,mark})=>({
        href,mark:validMark(mark)?mark:undefined
      }));
    } catch { return null; }
  }
  function write(items) {
    try {
      if (items===null) storage().removeItem(key);
      else storage().setItem(key,JSON.stringify(items));
      return true;
    } catch { return false; }
  }
  return {
    enabled:()=>read()!==null,
    enable:()=>write(read() || []),
    forget:()=>write(null),
    clear:()=>read()===null || write([]),
    stops(resolve) {
      return (read() || []).map(({href})=>resolve(href)).filter(Boolean);
    },
    remember(href,mark) {
      const items=read();
      if (!items || !room(href)) return false;
      const existing=items.find(item=>item.href===href);
      const entry={href,mark:mark===undefined?existing?.mark:mark};
      return write([entry,...items.filter(item=>item!==existing)].slice(0,7));
    },
    recall(href,context) {
      const mark=read()?.find(item=>item.href===href)?.mark;
      return mark?.context===context ? mark : null;
    }
  };
}
export const places=shelf();
