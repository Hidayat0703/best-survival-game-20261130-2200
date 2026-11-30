// Camera, painter order and light compositing. The scene is always live game state.
import { CYCLE, MAP, clamp } from './config.js';
import { drawTerrain, drawResource, drawWeather } from './terrain.js';
import { drawCampfire, drawTraveller, drawWolf } from './actors.js';
import { drawHud, drawTitle, drawEnding } from './hud.js';
import { ellipse, glow, line, panel, text } from './paint.js';
export function createRenderer(canvas) {
  const c=canvas.getContext('2d'); canvas.width=1280; canvas.height=720;
  const shade=document.createElement('canvas'); shade.width=1280; shade.height=720;
  const light=shade.getContext('2d');
  const camera={x:260,y:270};
  function updateCamera(state) {
    camera.x=clamp(state.player.x-616,40,MAP.width-1190);
    camera.y=clamp(state.player.y-410,40,MAP.height-660);
  }
  function hole(x,y,radius,alpha=1) {
    const gradient=light.createRadialGradient(x,y,radius*.15,x,y,radius);
    gradient.addColorStop(0,`rgba(0,0,0,${alpha})`); gradient.addColorStop(.65,`rgba(0,0,0,${alpha*.8})`); gradient.addColorStop(1,'rgba(0,0,0,0)');
    light.fillStyle=gradient; light.fillRect(x-radius,y-radius,radius*2,radius*2);
  }
  function draw(state, paused=false) {
    updateCamera(state);
    c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,1280,720);
    c.save(); c.translate(-camera.x,-camera.y);
    drawTerrain(c,state);
    if(state.camp?.fuel>0) {
      glow(c,state.camp.x,state.camp.y-12,215,'#ffc26b41');
      c.save(); c.setLineDash([3,13]); c.strokeStyle='#ffd48a25'; c.lineWidth=2;
      c.beginPath(); c.ellipse(state.camp.x,state.camp.y,163,94,0,0,6.28); c.stroke(); c.restore();
    }
    const objects=state.resources.map(node=>({y:node.y,draw:()=>drawResource(c,node,state.elapsed)}));
    if(state.camp) objects.push({y:state.camp.y,draw:()=>drawCampfire(c,state.camp,state.elapsed)});
    for(const wolf of state.wolves) objects.push({y:wolf.y,draw:()=>drawWolf(c,wolf,state.elapsed)});
    objects.push({y:state.player.y,draw:()=>drawTraveller(c,state.player,state.elapsed)});
    objects.sort((a,b)=>a.y-b.y).forEach(object=>object.draw());
    for(const particle of state.particles) { c.globalAlpha=Math.min(1,particle.life*2); ellipse(c,particle.x,particle.y,3,3,particle.color); } c.globalAlpha=1;
    c.restore();
    const dark=clamp((state.elapsed-43)/40,0,.67)*(state.elapsed>CYCLE.dawn?clamp((160-state.elapsed)/12,0,1):1);
    light.globalCompositeOperation='source-over'; light.clearRect(0,0,1280,720); light.fillStyle=`rgba(3,17,35,${dark})`; light.fillRect(0,0,1280,720);
    light.globalCompositeOperation='destination-out';
    if(state.camp?.fuel>0) hole(state.camp.x-camera.x,state.camp.y-camera.y,245,.97);
    hole(state.player.x-camera.x,state.player.y-camera.y,80+state.player.torch*1.2,.9);
    c.drawImage(shade,0,0);
    drawWeather(c,state,camera);
    // Atmospheric edge shade, under every interface and world label.
    const vignette=c.createRadialGradient(630,360,280,630,360,810); vignette.addColorStop(0,'#041b2300'); vignette.addColorStop(1,'#03132299'); c.fillStyle=vignette; c.fillRect(0,0,1280,720);
    c.save(); c.translate(-camera.x,-camera.y);
    for(const float of state.floats) text(c,float.text,float.x,float.y,17,float.color,'center',700);
    if(state.camp) { text(c,'HEARTH',state.camp.x,state.camp.y-86,12,'#ffdc9f','center',700); }
    for(const wolf of state.wolves) if(wolf.hp>0 && wolf.x-camera.x>130 && wolf.x-camera.x<1000 && wolf.y-camera.y>160 && wolf.y-camera.y<520)
      text(c,wolf.kind.toUpperCase(),wolf.x,wolf.y-43,12,'#dce4ce','center',700);
    c.restore();
    if(state.phase==='title') drawTitle(c);
    else { drawHud(c,state,paused); if(state.phase==='won'||state.phase==='lost') drawEnding(c,state); }
  }
  return { draw, camera, updateCamera };
}
