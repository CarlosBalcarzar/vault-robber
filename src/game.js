import {ground,makeLevels} from './levels.js';
export const STEP=1/60;
const rewards=[[10,5000],[250,750],[500,1000],[750,1250],[1000,5000]];
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
export function createGame(){
  const levels=makeLevels();
  return {levels,scene:'street',phase:'play',score:0,taken:0,total:Object.values(levels).reduce((n,l)=>n+l.safes.length,0),time:0,sounds:[],notice:'',noticeTime:0,
    p:{x:72,y:ground,vy:0,dir:1,standing:true,climb:false,crouch:false,kick:0,hp:10,max:10,shield:0,vest:false,food:0,bomb:0,weapon:null,ammo:0,immune:0,cool:0,drop:ground}};
}
export function nearDoor(l,p){return l.doors.find(d=>Math.abs(d.x-p.x)<21 && Math.abs(p.y-ground)<6);}
function tell(g,msg){g.notice=msg;g.noticeTime=2;}
function hit(g,n){
  const p=g.p;if(p.immune>0||g.phase!=='play')return;
  if(p.vest)n=Math.ceil(n/1.5);
  const blocked=Math.min(p.shield,n);p.shield-=blocked;p.hp=Math.max(0,p.hp-n+blocked);
  p.immune=1.25;g.sounds.push('daño');
  if(!p.hp)g.phase='dead';
}
function travel(g,d){
  const l=g.levels[d.target], exit=l.doors.find(v=>v.id===d.peer);
  Object.assign(g.p,{x:exit.x,y:ground,vy:0,standing:true,climb:false,crouch:false,drop:ground,kick:0});
  g.scene=l.id;g.noticeTime=0;
}
function move(g,l,k){
  const p=g.p;
  const ladder=l.ladders.find(a=>Math.abs(p.x-a.x)<14&&p.y>=a.top-1&&p.y<=a.bottom+1);
  if(p.climb&&(k.left||k.right||k.jump))p.climb=false;
  if(ladder&&((k.up&&p.y>ladder.top)||(k.down&&p.y<ladder.bottom))){p.climb=true;p.standing=false;}
  if(p.climb&&ladder){
    p.crouch=false;p.x=ladder.x;p.y=clamp(p.y+((+!!k.down)-(+!!k.up))*1.65,ladder.top,ladder.bottom);p.vy=0;p.drop=p.y;
    if(p.y===ladder.top||p.y===ladder.bottom){p.climb=false;p.standing=true;}
    return;
  }
  p.climb=false;p.crouch=!!k.down&&p.standing;
  const dx=(+!!k.right)-(+!!k.left);
  if(dx&&!p.crouch){p.dir=dx;p.x=clamp(p.x+dx*2.25,10,l.width-10);}
  if(k.jump&&p.standing&&!p.crouch){p.vy=-6.25;g.sounds.push('salto');}
  const old=p.y;p.vy+=0.30;p.y+=p.vy;p.drop=Math.min(p.drop,p.y);p.standing=false;
  const surfaces=[...l.platforms,{x:0,y:ground,w:l.width}];
  for(const s of surfaces){
    if(p.vy>=0&&old<=s.y&&p.y>=s.y&&p.x+6>s.x&&p.x-6<s.x+s.w){
      p.y=s.y;p.vy=0;p.standing=true;
      if(p.y-p.drop>155)hit(g,Math.floor((p.y-p.drop-155)/20));
      p.drop=p.y;break;
    }
  }
}
function collect(g,l){
  const p=g.p;
  for(const item of l.items){
    item.wait=Math.max(0,item.wait-STEP);
    if(item.wait||Math.abs(item.x-p.x)>17||Math.abs(item.y-p.y)>18)continue;
    switch(item.kind){
      case 'bomba':if(p.bomb)continue;p.bomb=1;break;
      case 'dinamita':case 'resortera':
        if(p.weapon===item.kind&&p.ammo===(item.kind==='dinamita'?3:6))continue;
        p.weapon=item.kind;p.ammo=item.kind==='dinamita'?3:6;break;
      case 'vendas':case 'botiquín':if(p.hp===p.max)continue;p.hp=Math.min(p.max,p.hp+(item.kind==='vendas'?4:15));break;
      case 'comida':if(p.food===10)continue;p.food++;p.max+=2;p.hp+=2;break;
      case 'chaleco':if(p.vest)continue;p.vest=true;break;
      case 'escudo':if(p.shield===p.max)continue;p.shield=Math.min(p.max,p.shield+5);break;
    }
    item.wait=6;g.sounds.push(({comida:'comida',vendas:'vendas','botiquín':'botequin',chaleco:'tesoro2'})[item.kind]??'objeto');tell(g,'Recogido · '+item.kind);
  }
  for(const s of l.safes){
    if(s.status!=='open'||Math.abs(p.x-s.x)>19||Math.abs(p.y-s.y)>19)continue;
    s.status='empty';g.taken++;g.score+=s.value;g.sounds.push(s.sound);tell(g,'Botín +$'+s.value);
  }
}
function weapons(g,l,k){
  const p=g.p;
  if(k.attack&&p.crouch){
    const s=l.safes.find(s=>s.status==='closed'&&Math.abs(s.x-p.x)<37&&Math.abs(s.y-p.y)<5);
    if(!p.bomb)tell(g,'Recoge una bomba');
    else if(!s)tell(g,'Acércate a una caja cerrada');
    else {p.bomb=0;s.status='armed';l.shots.push({type:'bomba',x:s.x,y:s.y-12,t:1.8,safe:s});}
  }else if(k.attack&&!p.climb){p.kick=0.18;}
  if(k.fire&&p.ammo&&p.cool<=0){
    const rock=p.weapon==='resortera';p.ammo--;p.cool=rock?0.25:0.6;
    l.shots.push({type:p.weapon,x:p.x,y:p.y-17,vx:p.dir*(rock?6:2.6),vy:-3,t:rock?1.4:1.1});
    if(rock)g.sounds.push('resoltera');
  }
}
function simulateRoom(g,l,active){
  const p=g.p;
  function knockDown(e){if(e.down>0)return;e.down=6;if(active)g.sounds.push('guardDown');}
  for(const e of l.guards){
    if(e.down>0){e.down-=STEP;if(e.down<=0&&active)g.sounds.push('guardBack');continue;}
    e.x+=0.58*e.dir;if(e.x<=e.min||e.x>=e.max)e.dir*=-1;
    if(!active)continue;
    const ahead=(e.x-p.x)*p.dir;
    if(p.kick>0&&ahead>=0&&ahead<35&&Math.abs(p.y-e.y)<24)knockDown(e);
    else if(Math.abs(e.x-p.x)<13&&Math.abs(e.y-p.y)<26)hit(g,5);
  }
  for(const a of l.shots){
    a.t-=STEP;
    if(a.type==='flash')continue;
    if(a.vx)a.x+=a.vx;
    if(a.type==='resortera'){
      for(const e of l.guards)if(e.down<=0&&Math.abs(e.x-a.x)<11&&Math.abs(e.y-15-a.y)<17){knockDown(e);a.t=0;}
      continue;
    }
    if(a.type==='dinamita'){a.vy+=0.16;const prev=a.y;a.y+=a.vy;
      for(const s of [...l.platforms,{x:0,y:ground,w:l.width}])if(prev<=s.y&&a.y>=s.y&&a.x>=s.x&&a.x<=s.x+s.w){a.y=s.y;a.vy=0;a.vx=0;break;}}
    if(a.t>0)continue;
    if(active)g.sounds.push(a.type);
    const radius=a.type==='bomba'?63:43;
    if(active&&Math.hypot(p.x-a.x,p.y-14-a.y)<radius)hit(g,a.type==='bomba'?20:10);
    for(const e of l.guards)if(Math.hypot(e.x-a.x,e.y-14-a.y)<radius)knockDown(e);
    if(a.safe){a.safe.status='open';const tier=Math.floor(Math.random()*rewards.length);a.safe.sound=['tesoro2','objeto','objeto','tesoro1','tesoro1'][tier];const [lo,hi]=rewards[tier];a.safe.value=lo+Math.floor(Math.random()*(hi-lo+1));}
    l.shots.push({type:'flash',x:a.x,y:a.y,radius,t:0.24});
  }
  l.shots=l.shots.filter(a=>a.t>0);
}
export function tick(g,k={}){
  if(g.phase!=='play')return;
  const p=g.p,l=g.levels[g.scene];g.time+=STEP;g.noticeTime-=STEP;
  for(const key of ['kick','immune','cool'])p[key]=Math.max(0,p[key]-STEP);
  const d=nearDoor(l,p);if(k.enter&&d){travel(g,d);return;}
  move(g,l,k);collect(g,l);weapons(g,l,k);
  for(const room of Object.values(g.levels))simulateRoom(g,room,room===l);
  if(g.phase==='play'&&g.scene==='street'&&p.x<=75&&g.taken===g.total)g.phase='won';
}
