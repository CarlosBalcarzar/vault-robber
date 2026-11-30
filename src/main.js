import {createGame,tick,STEP} from './game.js';
import {createAudio} from './audio.js';
import {paint} from './render.js';
const el=id=>document.getElementById(id), canvas=document.querySelector('canvas');
let g=createGame(),screen='intro',last=0,acc=0;
const held=new Set(),pressed=new Set(),audio=createAudio();
function menu(mode){
  screen=mode;held.clear();pressed.clear();acc=0;el('overlay').hidden=mode==='play';
  if(mode==='play')return;
  if(mode==='pause')audio.pause();else audio.track(mode);
  const options={pause:['Pausa','La partida está en pausa.','Continuar'],dead:['Sin vida','Botín recogido: $'+g.score+'.','Volver a intentar'],won:['¡Escapaste!','Recuperaste las '+g.taken+' cajas y escapaste con $'+g.score+'.','Nuevo golpe']};
  const parts=options[mode];if(parts){el('title').textContent=parts[0];el('desc').textContent=parts[1];el('start').textContent=parts[2];}
  el('start').focus();
}
function start(){if(screen==='pause')audio.resume();else audio.begin();if(screen==='won'||screen==='dead')g=createGame();menu('play');el('start').blur();}
el('start').onclick=start;el('pause').onclick=()=>menu('pause');
el('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{g.notice='Usa F11 para pantalla completa';g.noticeTime=3;}};
const codes=new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','KeyX','KeyZ','KeyP','Escape','Enter']);
window.addEventListener('keydown',e=>{
  if(!codes.has(e.code))return;
  if(e.target instanceof HTMLButtonElement&&['Enter','Space'].includes(e.code))return;
  e.preventDefault();if(e.repeat)return;
  if(screen!=='play'){if(e.code==='Enter'||(screen==='pause'&&['KeyP','Escape'].includes(e.code)))start();return;}
  if(['KeyP','Escape'].includes(e.code)){menu('pause');return;}
  held.add(e.code);pressed.add(e.code);
});
window.addEventListener('keyup',e=>held.delete(e.code));
window.addEventListener('blur',()=>{if(screen==='play')menu('pause');});
function frame(now){
  acc+=Math.min(.1,(now-last)/1000);last=now;
  if(screen==='play'){
    while(acc>=STEP&&g.phase==='play'){
      tick(g,{left:held.has('ArrowLeft'),right:held.has('ArrowRight'),up:held.has('ArrowUp'),down:held.has('ArrowDown'),enter:pressed.has('ArrowUp'),jump:pressed.has('Space'),attack:pressed.has('KeyX'),fire:pressed.has('KeyZ')});
      pressed.clear();acc-=STEP;
    }
    for(const name of g.sounds)audio.sound(name);g.sounds.length=0;
    if(g.phase!=='play')menu(g.phase);else audio.update(g);
  }else acc=0;
  paint(canvas,g);
  const p=g.p;el('loc').textContent=g.levels[g.scene].name;el('money').textContent='$'+g.score;el('boxes').textContent=g.taken+' / '+g.total;
  el('stats').textContent='Vida '+p.hp+'/'+p.max+' · Escudo '+p.shield+(p.vest?' · Chaleco':'')+' · Bombas '+p.bomb+(p.weapon?' · '+p.weapon+' ×'+p.ammo:'');
  el('msg').textContent=g.taken===g.total?'← Vuelve a la camioneta':g.noticeTime>0?g.notice:'Roba las cajas de los tres edificios';
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
