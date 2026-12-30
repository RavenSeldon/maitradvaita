// One cached light field for the curved surface. A ray meeting the shell
// at angle i turns by 2(i - r) across its two interfaces. Sample three
// slightly different refractive indices against a stylised split sky.
let field;
export function glass(c,turn) {
  if (!field) {
    const side=224;
    field=document.createElement('canvas');
    field.width=field.height=side;
    const brush=field.getContext('2d');
    const pixels=brush.createImageData(side,side);
    const bell=x=>Math.exp(-x*x);
    const index=[1.46,1.49,1.53];
    for(let j=0;j<side;j++) for(let i=0;i<side;i++) {
      const x=(2*i+1)/side-1, y=(2*j+1)/side-1;
      const radius=Math.hypot(x,y);
      if(radius>=1 || radius<.34) continue;
      const z=Math.sqrt(1-radius*radius), incidence=Math.asin(radius);
      const reflection=.05+.95*(1-z)**5;
      const offset=4*(j*side+i);
      const highlight=bell((x+.38)/.34)*bell((y+.61-.49*x-.18)/.085);
      const window=bell((radius-.855)/.048)*bell((y+.71)/.29);
      const angle=Math.atan2(y,x);
      for(let channel=0;channel<3;channel++) {
        const bend=2*(incidence-Math.asin(radius/index[channel]));
        const rays=bell((bend-.77-.125*Math.sin(angle*2+.9))/.075);
        const spill=bell((bend-.61-.12*x)/.19)*Math.max(0,y+.2);
        const dusk=.5+.5*Math.cos(4*angle-channel*1.55+3*bend);
        pixels.data[offset+channel]=
          205*highlight+window*(94+channel*34)+
          (24+channel*29)*rays*dusk+(105-channel*22)*spill+
          reflection*(75+160*dusk);
      }
      pixels.data[offset+3]=255*Math.min(1,(radius-.34)*4);
    }
    brush.putImageData(pixels,0,0);
  }
  c.save();
  c.globalCompositeOperation='screen';
  c.rotate(turn);
  c.drawImage(field,-1,-1,2,2);
  c.restore();
}
