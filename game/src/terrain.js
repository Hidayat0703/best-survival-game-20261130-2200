// The ridge, trees, stones, and weather. Seeded decoration never consumes simulation RNG.
import { CYCLE, RIDGE } from './config.js';
import { ellipse, glow, line, polygon, text } from './paint.js';
export function drawTerrain(c, state) {
  const dusk = Math.max(0, Math.min(1, (state.elapsed - 40) / 37));
  c.fillStyle = dusk > .5 ? '#18383a' : '#526753'; c.fillRect(0, 0, 1800, 1200);
  // Broken escarpments and a cold, still tarn frame the warm central clearing.
  polygon(c, [[0,0],[1800,0],[1800,290],[1510,240],[1400,330],[1230,260],[1090,315],[920,235],[720,320],[530,245],[350,340],[160,265],[0,325]], '#213f42');
  polygon(c, [[0,0],[1800,0],[1800,200],[1560,140],[1430,225],[1270,160],[1060,230],[860,155],[640,240],[480,170],[290,245],[0,180]], '#294e50');
  for (let y = 95; y < 260; y += 24) line(c, [[150, y], [1550, y - 13]], '#b4d6c00c', 2);
  polygon(c, [[0,770],[240,785],[390,860],[510,850],[620,990],[760,1005],[900,1150],[1500,1200],[0,1200]], '#122d36');
  polygon(c, [[0,740],[240,760],[400,830],[535,824],[655,965],[780,974],[940,1140],[1800,1170],[1800,1200],[900,1160],[745,1016],[613,1000],[495,860],[380,866],[224,800],[0,800]], '#829287');
  line(c, [[0,742],[240,762],[397,832],[535,826],[650,967],[780,979]], '#c8c2a460', 3);
  // A winding footpath through the clearing.
  c.strokeStyle = dusk > .5 ? '#42605a' : '#8b8b66'; c.lineWidth = 106; c.lineCap = 'round';
  c.beginPath(); c.moveTo(540,1200); c.bezierCurveTo(800,860,1110,890,920,600); c.bezierCurveTo(810,430,1100,340,1230,190); c.stroke();
  c.strokeStyle = '#b8ad7f15'; c.lineWidth = 73; c.stroke();
  for (const f of state.flecks) {
    if (f.y < 310) continue;
    const hue = f.v < .3 ? '#c3bb8250' : f.v < .7 ? '#102f3440' : '#a8bc8b35';
    if (f.v < .18) line(c, [[f.x-3,f.y],[f.x,f.y-6],[f.x+2,f.y-1]], hue, 1);
    else ellipse(c, f.x, f.y, f.r * 2, f.r * .65, hue);
  }
  ellipse(c, RIDGE.x, RIDGE.y, 95, 51, '#99a17a24');
  if (!state.camp) {
    c.save(); c.setLineDash([4,7]); c.strokeStyle = '#e6d4a567'; c.lineWidth = 2;
    c.beginPath(); c.ellipse(RIDGE.x,RIDGE.y,43,25,0,0,6.28); c.stroke(); c.restore();
    text(c, 'SHELTERED HEARTH', RIDGE.x, RIDGE.y - 48, 12, '#e5dcc1', 'center');
  }
  // The ridge marker, an original landmark rather than a borrowed asset.
  line(c, [[1260,440],[1260,355]], '#c2aa79', 5);
  polygon(c, [[1262,355],[1322,369],[1262,387]], '#c97b52');
  line(c, [[1250,440],[1271,440]], '#364948', 7);
}
export function drawResource(c, node, t) {
  const shake = node.shake > 0 ? Math.sin(node.shake * 80) * 4 : 0;
  c.save(); c.translate(node.x + shake, node.y);
  if (node.kind === 'wood') {
    ellipse(c, 12, 9, 37, 16, '#091f2c43');
    polygon(c, [[-8,6],[-6,-50],[4,-60],[8,7]], '#715746');
    if (node.depleted) { ellipse(c,0,0,13,7,'#b69a6b'); line(c,[[-9,0],[8,1]],'#6f694d',2); c.restore(); return; }
    const scale = .88 + node.variant * .36; c.scale(scale, scale);
    polygon(c, [[-51,-29],[-28,-56],[-40,-53],[-18,-83],[-26,-79],[0,-124],[26,-80],[18,-83],[40,-52],[29,-55],[52,-28],[20,-32],[34,-7],[-34,-7],[-20,-33]], '#133f3c');
    polygon(c, [[0,-124],[0,-14],[-34,-7],[-20,-33],[-51,-29],[-28,-56],[-40,-53],[-18,-83],[-26,-79]], '#2d5b47');
    line(c, [[-22,-62],[-7,-74],[-11,-58],[-36,-34]], '#95ac6555', 3);
    line(c, [[6,-98],[19,-77],[11,-81]], '#739b653f', 2);
  } else if (node.kind === 'stone') {
    ellipse(c,3,8,35,13,'#0a232d43');
    if (!node.depleted) {
      polygon(c,[[-30,4],[-27,-21],[-5,-39],[23,-29],[35,-4],[13,12]],'#7e9290');
      polygon(c,[[-27,-21],[-5,-39],[23,-29],[7,-12]],'#b5bda3');
      polygon(c,[[7,-12],[23,-29],[35,-4],[13,12]],'#566e70');
      line(c,[[-18,-14],[-4,-21],[3,-15]],'#e0d8b1a0',2);
    } else { ellipse(c,-8,1,13,6,'#7b8a7d'); ellipse(c,12,7,7,4,'#b2b69d'); }
  } else {
    ellipse(c,0,6,33,14,'#0c283343');
    for (let i=0;i<5;i++) ellipse(c,Math.cos(i*2.5)*18,-8+Math.sin(i*3)*9,18,17,i%2?'#466649':'#65805b');
    if (!node.depleted) for (let i=0;i<9;i++) { const x=Math.sin(i*3.7)*26,y=-12+Math.cos(i*2.3)*14; ellipse(c,x,y,4.7,4.3,'#dc7b69'); ellipse(c,x-1,y-1,1.4,1.1,'#ffd19e'); }
  }
  c.restore();
}
export function drawWeather(c, state, camera) {
  if (state.elapsed >= CYCLE.dusk && state.elapsed < CYCLE.dawn) {
    c.strokeStyle = '#b0ced333'; c.lineWidth=1;
    for(let i=0;i<95;i++) { const x=(i*137+state.elapsed*105)%1440-80, y=(i*193+state.elapsed*410)%850-80; line(c,[[x,y],[x-7,y+18]],'#b9d9df30'); }
  }
  if (state.elapsed > CYCLE.dusk) for(let i=0;i<28;i++) {
    const x=(i*173)%1280+Math.sin(state.elapsed*.4+i)*14, y=170+(i*79)%430+Math.cos(state.elapsed*.7+i)*12;
    glow(c,x,y,9,'#c9e89c20'); ellipse(c,x,y,1.4,1.4,'#d4e9a5ae');
  }
}
