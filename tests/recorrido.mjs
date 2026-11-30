import assert from 'node:assert/strict';
import {createGame,tick} from '../src/game.js';
const g=createGame();const p=g.p;
function run(n,k={}){for(let i=0;i<n;i++){tick(g,k);assert.equal(g.phase,'play');}}
function walk(x){for(let i=0;Math.abs(p.x-x)>2&&i<1000;i++)run(1,{left:p.x>x,right:p.x<x,attack:i%18===0});assert.ok(Math.abs(p.x-x)<=2);}
function door(){run(1,{up:true,enter:true});}
function bomb(x){walk(x);run(1,{down:true,attack:true});assert.equal(p.bomb,0);walk(x-86);run(112);walk(x);}
for(const [id,bx,ladder,upper,lower] of [['pawn',360,250,465,0],['depot',780,318,680,425],['bank',1220,350,778,578]]){
 walk(bx);door();assert.equal(g.scene,id);walk(105);
 if(lower){bomb(lower);walk(105);run(365);}
 walk(ladder);run(80,{up:true});assert.ok(p.y<230);bomb(upper);walk(ladder);run(85,{down:true});
 walk(g.levels[id].width-55);door();assert.equal(g.scene,'street');assert.equal(p.x,bx+146);
}
assert.equal(g.taken,5);walk(80);
for(let i=0;i<6;i++)tick(g,{left:true});assert.equal(g.phase,'won');
console.log('Recorrido completo con controles: 5 botines, 6 puertas de entrada/salida, fuga.',g.score,p.hp);
const fresh=createGame();assert.equal(fresh.taken,0);assert.equal(fresh.p.hp,10);
for(const room of Object.values(fresh.levels))for(const d of room.doors){const back=fresh.levels[d.target].doors.find(p=>p.id===d.peer);assert.equal(back.target,room.id);assert.equal(back.peer,d.id);}
const supplies=createGame(),sp=supplies.p;
for(const [room,kind,check] of [
  ['street','comida',()=>sp.max===12],['street','bomba',()=>sp.bomb===1],
  ['pawn','vendas',()=>sp.hp===5],['bank','botiquín',()=>sp.hp===sp.max],
  ['bank','chaleco',()=>sp.vest],['depot','escudo',()=>sp.shield===5],
  ['pawn','dinamita',()=>sp.ammo===3],['depot','resortera',()=>sp.ammo===6]
]){
  supplies.scene=room;const item=supplies.levels[room].items.find(i=>i.kind===kind);
  if(kind==='vendas')sp.hp=1;
  sp.x=item.x;sp.y=item.y;tick(supplies);assert.ok(check(),kind);
  if(kind==='dinamita'||kind==='resortera'){
    const count=sp.ammo;sp.cool=0;tick(supplies,{fire:true});assert.equal(sp.ammo,count-1);
    assert.ok(supplies.levels[room].shots.some(s=>s.type===kind));
  }
}
const early=createGame();tick(early,{left:true});assert.equal(early.phase,'play');
console.log('Suministros, disparos, conexiones de puertas, inicio limpio y fuga anticipada: OK.');
