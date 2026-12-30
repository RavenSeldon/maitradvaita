import {glass} from './pixy-glass.js';
// A small orthographic puppet. One unit is the radius of the ruby shell.
// +x right, +y down, +z towards the viewer. Wings hinge behind the face.
const { PI, sin, cos, max, sqrt } = Math;
export const clamp = (x, low, high) => Math.max(low, Math.min(high, x));

function wash(gradient, stops) {
  for (const [at, ink] of stops) gradient.addColorStop(at, ink);
  return gradient;
}

export function glow(c, x, y, r, ink, strength = 1) {
  const a = c.globalAlpha;
  c.globalAlpha *= strength;
  c.fillStyle = wash(c.createRadialGradient(x,y,0,x,y,r),
    [[0,ink],[.21,ink+'99'],[.52,ink+'42'],[1,ink+'00']]);
  c.fillRect(x-r,y-r,2*r,2*r);
  c.globalAlpha = a;
}

export function star(c,x,y,r,ink) {
  c.beginPath();
  c.moveTo(x,y-r*1.36);
  c.quadraticCurveTo(x,y,x+r,y);
  c.quadraticCurveTo(x,y,x,y+r*1.36);
  c.quadraticCurveTo(x,y,x-r,y);
  c.quadraticCurveTo(x,y,x,y-r*1.36);
  c.fillStyle=ink;
  c.fill();
}

export function drawPixy(c,x,y,r,{time=0,yaw=0,pitch=0,roll=0,joy=0,speed=0,asleep=false,small=false}={}) {
  c.save();
  c.translate(x,y);
  c.rotate(roll);
  c.scale(r,r);
  c.lineCap='round';
  const sides = [-1,1];
  // Keep both eyes inside the radiant core during a fast turn.
  yaw=.67*Math.tanh(yaw/.67);
  const beat = asleep ? .45+.2*sin(2*time) : sin(18*time + .65*sin(5*time)+.37*sin(8*time));
  const project = (u,v,w) => {
    const z = w*cos(yaw)-u*sin(yaw);
    return [u*cos(yaw)+w*sin(yaw), v*cos(pitch)+z*sin(pitch), z*cos(pitch)-v*sin(pitch)];
  };
  function oval(x,y,a,b,ink,angle=0) {
    c.fillStyle=ink;
    c.beginPath();
    c.ellipse(x,y,a,b,angle,0,2*PI);
    c.fill();
  }
  function stroke(ink,width) {
    c.strokeStyle=ink;
    c.lineWidth=width;
    c.stroke();
  }
  const pulse=1+.055*sin(time*3.1)+.18*joy;
  glow(c,0,0,5.2*pulse,'#fc001f',.58);
  glow(c,0,0,2.8*pulse,'#ff0000');
  c.save();
  c.globalCompositeOperation='lighter';
  // Needle rays in the corona and drifting dust, with no per-frame random seed.
  for(let i=0;i<(small?24:63);i++) {
    const a=i*2.4+.08*time;
    const d=1.14+.84*(1+sin(i*11.3+time*.42));
    if (i<(small?10:28)) {
      c.beginPath();c.moveTo(cos(a)*.8,sin(a)*.8);c.lineTo(d*cos(a),d*sin(a));
      stroke('#ff2a3026',.007);
    }
    const q=.013+.028*(.5+.5*sin(15*i+time*2));
    star(c,d*cos(a),d*sin(a),q,i%3?'#ff506c':'#ffcf7f');
  }
  c.restore();

  // Two pairs of bowed membranes. Each point turns in depth around its root.
  for (const side of sides) for (const lower of [true,false]) {
    const hinge = .33 + (lower ? -.32 : .41)*beat + .12*speed - side*yaw*.23;
    const lift = (lower ? .49 : -.83) + .14*beat + (asleep ? .36 : 0) + .055*side*sin(3*time);
    const length = lower ? 1.88 : 3.52;
    const wing = (t,h=0) => {
      const u = length*t, v = h*(lower ? .35 : .47) - .18*sin(PI*t);
      const out = u*cos(lift) - v*sin(lift);
      return project(side*(.49+out*cos(hinge)),(lower?.2:-.12)+u*sin(lift)+v*cos(lift),
        -.48-out*sin(hinge)+.26*sin(PI*t));
    };
    const pt = (...args) => wing(...args).slice(0,2);
    const tip=pt(1,0);
    c.beginPath();
    c.moveTo(...pt(0));
    c.bezierCurveTo(...pt(.18,-.72),...pt(.65,-1.48),...tip);
    c.bezierCurveTo(...pt(.77,.67),...pt(.4,1.85),...pt(0));
    c.fillStyle=wash(c.createLinearGradient(...pt(0),...tip),
      [[0,'#ff0b16eb'],[.38,'#ff002fc4'],[.58+.04*beat,'#ff164080'],
       [.73+.04*beat,'#ff527bad'],[.81,'#c57bf5c7'],[.89,'#98ffefce'],[.94,'#fff5abcc'],[1,'#fff0d9']]);
    c.fill();
    stroke('#fe123951',.17);
    stroke('#ff315b97',.075);
    stroke('#fff2be',.021);
    // A narrow travelling sheen follows the hinge rather than the clock.
    const band=clamp(.69+.12*beat+.19*yaw*side,.36,.91);
    const sheen=wash(c.createLinearGradient(...pt(0),...tip),[
      [0,'#ffffff00'],[band-.18,'#ff91cd00'],[band-.045,'#ff8ce760'],
      [band,'#fff2eab5'],[band+.03,'#77ebffa1'],[band+.09,'#9084ed00']]);
    c.fillStyle=sheen;c.fill();
    c.save();
    c.clip();
    c.globalCompositeOperation='lighter';
    for(let j=-4;j<=4;j+=small?4:1) {
      c.beginPath();c.moveTo(...pt(0));
      c.bezierCurveTo(...pt(.35,j*.4),...pt(.76,-j*.16),...tip);
      stroke(j%2?'#ff507449':'#ffe4d966',.011);
    }
    c.beginPath();
    c.moveTo(...pt(0));
    c.quadraticCurveTo(...pt(.56,.42),...tip);
    for (let i=1;i<6;i+=small?2:1) {
      const t=i*.14;
      c.moveTo(...pt(t,.1));
      c.quadraticCurveTo(...pt(t+.08,-.35),...pt(t+.29,-1));
      c.moveTo(...pt(t,.12));
      c.quadraticCurveTo(...pt(t+.17,.33),...pt(t+.22,1.1));
    }
    stroke('#ffe5dca8',.017);
    if (!small) for(let i=0;i<10;i++) oval(...pt(.34+i*.06,.56+.12*sin(i*9)),.025,.025,'#fff4cb');
    c.restore();
    c.save();
    c.globalCompositeOperation='lighter';
    glow(c,...pt(.62),.76,'#ff0b21',.41);
    glow(c,...tip,.42,'#ff597e',.86);
    star(c,...tip,.093,'#fff8ec');
    c.restore();
  }

  // Two swept points catch the light of the core along their inner edges.
  for(const s of sides) {
    const p=(u,v,w=0)=>project(u*s,v,w).slice(0,2);
    const tip=p(.88,-1.66-.05*sin(time*4+s),-.18);
    c.beginPath();c.moveTo(...p(.22,-.78));
    c.bezierCurveTo(...p(.66,-.95),...p(.82,-1.25),...tip);
    c.bezierCurveTo(...p(1.1,-1.21),...p(.94,-.8),...p(.76,-.51));
    c.closePath();
    c.fillStyle=wash(c.createLinearGradient(...tip,...p(.78,-.52)),
      [[0,'#ffe3aa'],[.2,'#ff2e2b'],[.49,'#b30023'],[.72,'#eb0018'],[1,'#ffbe81']]);
    c.fill();stroke('#ff183c66',.1);stroke('#fff3ad',.027);
    glow(c,...tip,.28,'#ff4d3b');
    star(c,...tip,.063,'#ffefbf');
  }

  // A nearly white, breathing light behind a ruby meniscus. Her gaze moves
  // the hot spot as well as the features on the near hemisphere.
  const [cx,cy]=project(0,0,.49);
  const shell=wash(c.createRadialGradient(cx,cy,0,0,0,1),[
    [0,'#ffffff'],[.24*pulse,'#fffbe8'],[.405*pulse,'#ffd0a8'],[.63*pulse,'#ff402b'],
    [.81,'#f00016'],[.93,'#a3002a'],[.98,'#ff4a70'],[1,'#ffd6a5']]);
  oval(0,0,1,1,shell);
  if (r>14) glass(c,-roll*.72+.16*yaw+.05*sin(time*1.8));
  c.save();
  c.globalCompositeOperation='lighter';
  glow(c,cx,cy,1.4*pulse,'#ff381f',.52);
  function arc(radius,a,b,color,width) {
    c.beginPath();c.arc(0,0,radius,a,b);stroke(color,width);
  }
  const glint=.19*sin(time*2)+yaw*.3;
  arc(.94,3.2+glint,4.54+glint,'#ff618d',.022);
  arc(.91,3.7+glint,4.22+glint,'#9fffee',.022);
  arc(.94,.04+glint,1.54+glint,'#fa4956',.044);
  arc(.91,.4+glint,1.26+glint,'#7095ff',.035);
  for (let i=0;i<5;i++) {
    const a=i*1.3+time*.56, d=.87+.24*sin(2*a+i);
    arc(1+.09*i,a,a+.53,'#ff442256',.012);
    star(c,d*cos(a),d*sin(a),.049,'#fff9bb');
  }
  glow(c,-.46,-.72,.34,'#ffdf9f',.8);
  star(c,-.46,-.72,.14,'#fffade');
  c.save();c.scale(1,.038);
  glow(c,0,0,3.28*pulse,'#ff3332',.48);
  c.restore();
  c.restore();

  // Features float a little inside the glass, with less parallax than the rim.
  const face=(u,v)=>project(u,v,.71*sqrt(max(0,1-u*u-v*v)));
  const blink=asleep?1:max(joy,clamp((sin(2.25*time+.7*sin(3*time))-.987)*83,0,1));
  for(const s of sides) {
    const [ex,ey,ez]=face(.29*s,.045);
    if(ez<.04) continue;
    const w=clamp(ez,.18,1);
    if (blink>.75) {
      c.beginPath();c.moveTo(ex-.105*w,ey+.032);
      c.quadraticCurveTo(ex,ey+(asleep?.15:-.15),ex+.105*w,ey+.032);
      stroke('#b40a26',.049);
    } else {
      oval(ex,ey,.076*w,.127*(1-blink),'#900022');
      oval(ex-.014,ey-.052,.029*w,.04*(1-blink),'#fff7cc');
    }
  }
  const [mx,my,mz]=face(0,.205);
  if (mz>.25) {
    c.beginPath();c.moveTo(mx-.082*mz,my);
    c.quadraticCurveTo(mx,my+.098+joy*.094,mx+.082*mz,my);
    stroke('#b91124',.032);
  }
  c.restore();
}
