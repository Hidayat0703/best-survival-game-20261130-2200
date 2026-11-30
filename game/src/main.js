// Browser boot and fixed-step loop. There is no screenshot shortcut or hidden state setter.
import { SEED, STEP } from './config.js';
import { createInput } from './input.js';
import { createWorld } from './world.js';
import { createRenderer } from './render.js';
import { createSound } from './sound.js';
const canvas=document.querySelector('#game'), status=document.querySelector('#status');
const input=createInput(canvas), renderer=createRenderer(canvas), sound=createSound();
let world=createWorld(SEED), paused=false, accumulator=0, last=null;
let pending=[];
// Read-only observations for accessibility and honest browser testing.
window.__emberfall = () => JSON.parse(JSON.stringify({ ...world.state, flecks: undefined, camera: renderer.camera, paused }));
function frame(now) {
  const dt=last===null?0:Math.min(.1,(now-last)/1000); last=now;
  const command=input.read();
  if(command.presses.length) sound.unlock();
  if(command.presses.includes('Enter')|| (world.state.phase==='title'&&command.presses.includes('Click'))) {
    if(world.state.phase==='won'||world.state.phase==='lost') world=createWorld(SEED);
    if(world.state.phase==='title') world.start();
  }
  if(command.presses.some(key=>key==='KeyP'||key==='Escape') && world.state.phase==='play') paused=!paused;
  // Craft cards are also real clickable controls.
  if(command.presses.includes('Click')&&command.pointer.x>=1034&&command.pointer.y>=209&&command.pointer.y<407) {
    command.presses=command.presses.filter(key=>key!=='Click');
    command.presses.push(`Digit${Math.floor((command.pointer.y-209)/66)+1}`);
  } else if(command.pointer.y>=625 && command.presses.includes('Click')) command.presses=command.presses.filter(key=>key!=='Click');
  renderer.updateCamera(world.state);
  command.pointer={x:command.pointer.x+renderer.camera.x,y:command.pointer.y+renderer.camera.y};
  if(!paused) {
    pending.push(...command.presses.filter(key=>key!=='KeyP'&&key!=='Escape'&&key!=='Enter'));
    accumulator+=dt;
    while(accumulator>=STEP) { world.step(STEP,{...command,presses:pending}); pending=[]; accumulator-=STEP; }
  } else { accumulator=0; pending=[]; }
  if(world.state.cue) { sound.play(world.state.cue); world.state.cue=null; }
  renderer.draw(world.state,paused);
  const s=world.state;
  status.textContent=`${s.phase}. Day ${s.day}. Health ${Math.ceil(s.player.health)}. Hunger ${Math.ceil(s.player.hunger)}. ${s.message}`;
  requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange',()=> { if(document.hidden&&world.state.phase==='play') paused=true; });
requestAnimationFrame(frame);
