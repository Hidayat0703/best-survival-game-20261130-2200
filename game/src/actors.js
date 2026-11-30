// Hand-drawn traveller, hearth, and two readable wolf silhouettes.
import { ellipse, glow, line, polygon, text } from './paint.js';
export function drawCampfire(c, camp, elapsed) {
  ellipse(c,camp.x,camp.y+7,55,27,'#172e3480');
  c.save(); c.translate(camp.x,camp.y);
  for(let i=0;i<11;i++) { const a=i/11*6.28; ellipse(c,Math.cos(a)*37,Math.sin(a)*19,9,6,i%2?'#9a9f89':'#687f79'); }
  line(c,[[-25,12],[22,-7]],'#4b3b30',11); line(c,[[-20,-9],[25,13]],'#735039',11);
  line(c,[[-23,9],[22,-10]],'#b17a44',2);
  if(camp.fuel>0) {
    const flicker=Math.sin(elapsed*12)*3;
    glow(c,0,-12,85,'#ff9d3d4a');
    polygon(c,[[-21,5],[-26,-15],[-10,-12],[-14,-34],[-1,-61-flicker],[10,-35],[19,-40],[18,-18],[29,-8],[18,8]],'#ed683b');
    polygon(c,[[-13,7],[-15,-12],[-5,-26],[0,-43-flicker],[6,-21],[15,-9],[11,9]],'#ffca69');
    polygon(c,[[-4,8],[-7,-6],[1,-22],[7,4]],'#fff0bb');
    for(let i=0;i<8;i++) { const h=(elapsed*29+i*13)%95; ellipse(c,Math.sin(i*2+h*.035)*16,-h-28,1.5,2.5,`rgba(255,196,101,${1-h/95})`); }
  }
  c.restore();
}
export function drawTraveller(c, p, elapsed) {
  c.save(); c.translate(p.x,p.y);
  c.scale(1.22,1.22);
  ellipse(c,4,9,23,10,'#071f2e66');
  if (p.hurt > 0) c.globalAlpha=.5+Math.sin(p.hurt*40)*.3;
  const stride = Math.sin(elapsed*8)*2;
  line(c,[[-8,0],[-10,9+stride]],'#172d36',8); line(c,[[8,0],[11,9-stride]],'#172d36',8);
  polygon(c,[[-13,-27],[10,-29],[21,4],[3,11],[-22,1]],'#c86b4b','#e49a62',1.5);
  polygon(c,[[-13,-25],[-21,-4],[-10,6],[-2,-16]],'#8d4b3c');
  ellipse(c,-1,-34,12,12,'#eac498');
  polygon(c,[[-14,-31],[-12,-45],[0,-51],[13,-40],[13,-28],[5,-34],[-7,-32]],'#263b3d');
  line(c,[[-6,-24],[14,-20],[20,-11]],'#efb76d',6);
  polygon(c,[[-16,-19],[-25,-12],[-24,2],[-13,3]],'#8d8d69','#c3af7c',1);
  const a=p.facing, reach=p.attack>0?30:0;
  if(p.spear) {
    const x=Math.cos(a)*(27+reach), y=Math.sin(a)*(27+reach);
    line(c,[[x-Math.cos(a)*32,y-Math.sin(a)*32-15],[x+Math.cos(a)*36,y+Math.sin(a)*36-15]],'#d4b581',4);
    c.save(); c.translate(x+Math.cos(a)*39,y+Math.sin(a)*39-15); c.rotate(a); polygon(c,[[12,0],[-6,-5],[-3,5]],'#dae1cf'); c.restore();
  }
  if(p.torch>0) {
    line(c,[[14,-14],[26,-37]],'#b89465',5); glow(c,27,-43,45,'#ffb84b67');
    polygon(c,[[20,-39],[21,-52],[29,-63],[32,-49],[36,-42],[29,-33]],'#ffab4c');
    polygon(c,[[25,-39],[28,-51],[32,-41]],'#fff0ad');
  }
  if(p.attack>0) { c.strokeStyle='#ffe2a69c'; c.lineWidth=3; c.beginPath(); c.arc(0,-12,p.spear?70:43,a-.6,a+.6); c.stroke(); }
  c.restore();
}
export function drawWolf(c, wolf, elapsed) {
  if(wolf.hp<=0) return;
  c.save(); c.translate(wolf.x,wolf.y);
  c.scale(1.22,1.22);
  const ash=wolf.kind==='Ash wolf';
  ellipse(c,0,8,32,11,'#061d2b70');
  c.rotate(wolf.angle);
  const fur=ash?'#bd9d77':'#9eaca5', dark=ash?'#806e62':'#526d73';
  const pace=Math.sin(elapsed*9+wolf.x)*3;
  line(c,[[-14,-8],[-22,-15+pace]],dark,7); line(c,[[-12,8],[-24,16-pace]],dark,7);
  line(c,[[10,-7],[17,-16-pace]],fur,6); line(c,[[10,7],[18,15+pace]],fur,6);
  polygon(c,[[-24,-8],[-42,-12],[-33,-1],[-21,5]],dark);
  polygon(c,[[-25,-9],[-9,-17],[12,-13],[27,-9],[35,-2],[27,8],[12,13],[-14,11]],fur,dark,1.5);
  polygon(c,[[-23,-7],[-8,-12],[12,-8],[7,1],[-12,7]],dark);
  polygon(c,[[15,-11],[17,-24],[26,-13],[30,-7],[39,-4],[39,2],[28,7],[17,10]],fur);
  ellipse(c,30,-5,2.8,2.1,'#ffd68d'); ellipse(c,39,-1,3,3,'#12232a');
  c.restore();
  if(wolf.windup>0) { c.strokeStyle='#f3a16f'; c.lineWidth=2; c.beginPath(); c.arc(wolf.x,wolf.y,45,0,6.28*wolf.windup/.55); c.stroke(); }
}
