// Interface in the same paper, copper and pine palette as the ridge.
import { COLORS as C, CYCLE, RECIPES, timeOfDay } from './config.js';
import { ellipse, line, panel, polygon, text } from './paint.js';
function meter(c, label, value, x, y, color, width=234) {
  text(c,label,x,y,13,C.muted); text(c,`${Math.ceil(value)} / 100`,x+width,y,13,C.paper,'right',700);
  c.fillStyle='#071e28'; c.fillRect(x,y+12,width,8); c.fillStyle=color; c.fillRect(x,y+12,width*value/100,8);
}
function icon(c, kind, x, y) {
  if(kind==='wood') { line(c,[[x-9,y+7],[x+9,y-7]],'#b9885b',12); ellipse(c,x+9,y-7,6,6,'#e4bd83'); ellipse(c,x+9,y-7,3,3,'#a47c55'); }
  if(kind==='stone') polygon(c,[[x-12,y+7],[x-10,y-6],[x+1,y-13],[x+13,y-4],[x+10,y+10]],'#acb6a4','#d1d6bc');
  if(kind==='berry') { ellipse(c,x-5,y+3,6,6,'#db8976'); ellipse(c,x+6,y+3,6,6,'#f2a084'); ellipse(c,x,y-5,6,6,'#c76d65'); line(c,[[x,y-9],[x+6,y-15]],'#afc990',3); }
  if(kind==='torch') { line(c,[[x-4,y+12],[x+4,y-3]],'#d0ae74',4); polygon(c,[[x-2,y-3],[x-4,y-11],[x+4,y-20],[x+10,y-8],[x+5,y]],'#ffb25c'); }
  if(kind==='spear') { line(c,[[x-10,y+13],[x+9,y-10]],'#d5ba86',3); polygon(c,[[x+16,y-19],[x+4,y-14],[x+12,y-7]],'#e0e5cf'); }
}
export function drawHud(c, state, paused) {
  const p=state.player, period=timeOfDay(state.elapsed);
  panel(c,22,20,302,112,'#10292ff2');
  text(c,'THE RIDGE / VITALS',40,41,12,C.gold,'left',700);
  meter(c,'HEALTH',p.health,40,64,C.red,266); meter(c,'HUNGER',p.hunger,40,103,'#c7cb88',266);
  panel(c,448,20,384,86,'#10292ff2');
  text(c,`DAY ${state.day}  ·  ${period}`,468,44,19,C.paper,'left',700);
  const minutes=Math.floor(15*60+Math.min(state.elapsed,160)/160*15*60)%1440;
  text(c,`${String(Math.floor(minutes/60)).padStart(2,'0')}:${String(minutes%60).padStart(2,'0')}`,811,44,18,C.gold,'right',700);
  const bands=[['DAY','#b7c38b'],['DUSK','#dc9870'],['NIGHT','#627e97'],['DAWN','#d6c69a']];
  bands.forEach(([name,color],i)=> { c.fillStyle=color; c.fillRect(468+i*86,65,80,4); text(c,name,468+i*86,84,10,C.muted); });
  const marker=468+Math.min(state.elapsed/160,1)*338;
  polygon(c,[[marker-4,57],[marker+4,57],[marker,63]],C.paper);
  panel(c,1034,20,224,99,'#10292ff2');
  text(c,'EMBERFALL',1052,45,23,C.gold,'left',600,'Georgia');
  text(c,'ONE NIGHT ON THE RIDGE',1052,71,10,C.muted,'left',700);
  text(c,state.weather,1052,97,14,C.paper);
  panel(c,1034,142,224,298,'#10292ff0');
  text(c,'MAKE IT TO DAWN',1052,166,16,C.paper,'left',700);
  text(c,'Gather. Build. Keep the flame.',1052,189,12,C.muted);
  RECIPES.forEach((recipe,i)=> {
    const y=224+i*66;
    const made=i===0?!!state.camp:i===1?p.torch>0:p.spear;
    const can=state.inventory.wood>=recipe.wood&&state.inventory.stone>=recipe.stone;
    panel(c,1049,y-15,25,27,made?'#45614b':'#273f40'); text(c,String(i+1),1062,y,15,C.gold,'center',700);
    text(c,recipe.title,1086,y,16,made?C.mint:C.paper,'left',700);
    text(c,`${recipe.wood} wood + ${recipe.stone} stone${made?'  ✓':''}`,1086,y+22,12,made?C.mint:can?C.gold:C.muted);
  });
  if(state.camp) {
    panel(c,1034,453,224,113,'#10292ff0');
    text(c,'YOUR CAMPFIRE',1052,478,13,C.gold,'left',700);
    meter(c,'FUEL',state.camp.fuel,1052,503,'#eca263',187);
    text(c,'[F]  1 wood → 25 fuel',1052,544,13,C.paper);
  }
  panel(c,22,625,798,73,'#10292ff5');
  const slots=[['wood',state.inventory.wood,'WOOD'],['stone',state.inventory.stone,'STONE'],['berry',state.inventory.berry,'BERRIES'],['torch',Math.ceil(p.torch),'TORCH'],['spear',p.spear?'✓':'—','SPEAR']];
  slots.forEach(([kind,value,label],i)=> {
    const x=42+i*150; icon(c,kind,x+12,660);
    text(c,label,x+37,647,10,C.muted,'left',700); text(c,String(value),x+37,672,23,C.paper,'left',600);
    if(i<4) line(c,[[x+131,641],[x+131,682]],'#7a8e7350');
  });
  panel(c,838,625,420,73,'#10292ff5');
  text(c,'WASD move   ·   CLICK gather / strike',857,648,14,C.paper);
  text(c,'E eat   ·   SPACE dodge   ·   P pause',857,674,13,C.muted);
  if(state.messageTime>0) { panel(c,274,568,718,37,'#112b30e8'); text(c,state.message,633,587,15,C.gold,'center'); }
  else if(state.camp) { text(c,'[R] hold to rest at the hearth  ·  Time, hunger & fire all pass faster',640,596,13,C.paper,'center'); }
  if(paused) { panel(c,22,146,226,32,'#e1c58a'); text(c,'PAUSED  ·  P TO RESUME',135,162,12,'#263e3f','center',700); }
}
export function drawTitle(c) {
  c.fillStyle='#081c29a8'; c.fillRect(0,0,1280,720);
  text(c,'A SMALL TALE OF FIRE & TEETH',640,151,15,C.gold,'center',600);
  text(c,'Emberfall',640,230,98,C.paper,'center',500,'Georgia');
  text(c,'ONE NIGHT ON THE RIDGE',640,302,21,C.gold,'center',500);
  line(c,[[513,337],[767,337]],'#bfad7b66');
  text(c,'The sun is leaving. The wolves are not.',640,376,22,C.paper,'center',400,'Georgia');
  text(c,'Turn timber and stone into one small circle of safety.',640,414,17,C.muted,'center');
  panel(c,442,469,396,58,'#d6b67b'); text(c,'ENTER THE RIDGE   [ENTER]',640,498,18,'#17333a','center',700);
  text(c,'WASD move   ·   Mouse gather   ·   1 / 2 / 3 craft',640,568,15,C.paper,'center');
  text(c,'E eat berries   ·   F feed fire   ·   R rest at camp   ·   P pause',640,600,13,C.muted,'center');
  text(c,'AN ORIGINAL, HAND-DRAWN CANVAS SURVIVAL GAME',640,672,10,'#a5b6a0','center');
}
export function drawEnding(c,state) {
  c.fillStyle='#081c29bc'; c.fillRect(0,0,1280,720);
  const won=state.phase==='won';
  text(c,won?'DAWN, AT LAST.':'THE RIDGE KEEPS ITS SILENCE.',640,252,48,C.paper,'center',500,'Georgia');
  text(c,won?'You carried a little warmth through the longest dark.':'A living fire buys time. Berries buy one more journey.',640,326,20,C.gold,'center');
  text(c,`${state.stats.gathered} gathered   /   ${state.stats.crafted} crafted   /   ${state.stats.kills} wolves driven back`,640,388,17,C.muted,'center');
  panel(c,471,453,338,54,'#d6b67b'); text(c,'TRY ANOTHER NIGHT  [ENTER]',640,480,16,'#17333a','center',700);
}
