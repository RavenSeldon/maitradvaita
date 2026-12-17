import { BEATS as N, newScore, scoreStep, scoreTotals } from "./score.js";

const xs = Array.from({length:N},(_,i)=>64+i*96);
let score = newScore();
const by = id => document.getElementById(id);
const svg = (tag, attrs) => {
  const node = document.createElementNS("http://www.w3.org/2000/svg",tag);
  for (const [k,v] of Object.entries(attrs)) node.setAttribute(k,v);
  return node;
};
xs.forEach(x => {
  by("guides").append(svg("path",{d:"M"+x+" 64v162",stroke:"#393033","stroke-dasharray":"2 7"}));
});
const sequence = row => row.length ? row.map(v=>v?"mark":"rest").join(", ") : "empty";
function draw(){
  const { A, B } = score;
  by("marks").replaceChildren();
  [[A,1,"a"],[B,-1,"b"]].forEach(([row,dir,key])=>{
    const y=145-dir*12, commands=[];
    row.forEach((on,i)=>{
      const x=xs[i], peak=y-dir*52;
      if(on){
        commands.push("M"+(x-38)+" "+y+" C"+(x-20)+" "+y+" "+(x-17)+" "+peak+" "+x+" "+peak+" S"+(x+20)+" "+y+" "+(x+38)+" "+y);
        by("marks").append(svg("circle",{cx:x,cy:peak,r:3,fill:key==="a"?"#e8c69a":"#fa897f"}));
      }else{
        by("marks").append(svg("circle",{cx:x,cy:y,r:2,fill:"#9b8881"}));
      }
    });
    by(key+"-line").setAttribute("d",commands.join(" "));
  });
  by("score-description").textContent="First pass: "+sequence(A)+". Second pass: "+sequence(B)+".";
}
function render(moveFocus=false){
  draw();
  const { phase, A, B } = score;
  const active=phase==="a"||phase==="b", handoff=phase==="handoff", done=phase==="done";
  for(const id of ["note","rest"]) by(id).hidden=!active;
  by("begin").hidden=!handoff;
  by("reset").hidden=!done;
  by("coda").hidden=!done;
  if(active){
    const row=phase==="a"?A:B;
    by("count").textContent="Pass "+(phase==="a"?1:2)+" of 2 · Beat "+(row.length+1)+" of "+N;
    by("stage").textContent=phase==="a"?"Make the first phrase.":"Answer without erasing.";
    if(moveFocus) by("note").focus();
  } else if(handoff) {
    by("count").textContent="Pass 1 of 2 · Complete";
    by("stage").textContent="Hand it over, or answer your own phrase.";
    by("begin").focus();
  } else {
    const { both, different, neither } = scoreTotals(score);
    by("count").textContent="Two passes · Complete";
    by("stage").textContent="Read both lines.";
    by("reading").textContent=both+" of "+N+" beats marked by both. "+different+" marked by one. "+neither+" left open by both. The second pass didn’t have to agree to belong here.";
    by("stage").focus();
  }
}
function choose(type) {
  const before = score;
  score = scoreStep(score, type);
  if (before === score) return;
  render(type === "answer" || type === "reset");
  if (type === "answer" || type === "reset") {
    by("report").textContent=type === "answer" ? "Second pass ready." : "Score cleared. First pass ready.";
    return;
  }
  const row = before.phase === "a" ? score.A : score.B;
  const outcome = score.phase === "handoff" ? "First pass complete." :
    score.phase === "done" ? "Second pass complete." : by("count").textContent+".";
  by("report").textContent="Beat "+row.length+(type === "mark"?" marked. ":" left open. ")+outcome;
}
for (const [button, action] of Object.entries({ note:"mark", rest:"rest", begin:"answer", reset:"reset" })) {
  by(button).addEventListener("click",()=>choose(action));
}
if (new URLSearchParams(location.search).get("from") === "palace") {
  by("exit").href="../../#/expansions";
  by("exit").textContent="Return to the expansions";
}
by("panel").hidden=false;render();
