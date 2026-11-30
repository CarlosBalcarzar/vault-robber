// Resources from the original prototype. Start music only after the player's first input.
const tracks={
  intro:'8 - Ending Theme',street:'1 - Good Enough Main Theme',pawn:'2 - Good Enough Reprise Version',
  depot:'3 - Basement Theme',bank:'4 - Cavern Theme',won:'5 - Area Clear Theme',dead:'9 - Game Over'
};
const special={guardDown:'sound-effect-5',guardBack:'sound-effect-10',deathScreen:'SFX 3'};
export function createAudio(){
  const portable=document.body.dataset.portable==='true';
  const base=portable?'./public/audio/':'./audio/';
  const effects=new Map();
  let music=null,current='',warnAt=0;
  function play(a){a.play().catch(error=>{if(error.name!=='AbortError')console.warn('Audio:',a.src,error.message);});}
  function sound(key){
    if(!effects.has(key))effects.set(key,new Audio(base+(special[key]??key+'-sonido')+'.mp3'));
    const a=effects.get(key);a.volume=.45;a.currentTime=0;play(a);
  }
  function track(key){
    if(current===key){if(music.paused&&!music.ended)play(music);return;}
    if(music){music.onended=null;music.pause();}
    current=key;music=new Audio(base+tracks[key]+'.mp3');music.volume=.28;
    music.loop=!['intro','won','dead'].includes(key);
    if(key==='dead')music.onended=()=>sound('deathScreen');
    play(music);
  }
  function pause(){music?.pause();for(const a of effects.values())a.pause();}
  function update(g){
    const intro=current==='intro'&&g.time<1.65&&!music.ended&&g.scene==='street';
    if(!intro&&current!==g.scene)track(g.scene);
    if(g.p.hp/g.p.max>.4){warnAt=0;return;}
    if(g.time>=warnAt&&g.p.hp>0){sound('poco-vida');warnAt=g.time+2;}
  }
  function begin(){warnAt=0;track('intro');}
  function resume(){if(music)play(music);}
  return {sound,track,pause,update,begin,resume};
}
