import {buildings,ground} from './levels.js';
import {nearDoor} from './game.js';
const colors={bomba:'#f0b65e',dinamita:'#ef7668',resortera:'#aa9978',escudo:'#80d5df',vendas:'#faf0dd','botiquín':'#f4ad9e',chaleco:'#91ad91',comida:'#efb373'};
const icons={bomba:'B',dinamita:'D',resortera:'Y',escudo:'S',vendas:'+',botiquín:'✚',chaleco:'V',comida:'C'};
export function paint(canvas,g){
  const ctx=canvas.getContext('2d'),w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,2);
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
  const scale=Math.min(h/344,w/320), view=w/scale, cam=Math.max(0,Math.min(g.levels[g.scene].width-view,g.p.x-view*.4));
  ctx.setTransform(dpr*scale,0,0,dpr*scale,0,(h-344*scale)*dpr/2);
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h);};
  const label=(x,y,msg,c='#fff1d0',size=8,align='center')=>{ctx.fillStyle=c;ctx.font='bold '+size+'px monospace';ctx.textAlign=align;ctx.fillText(msg,x,y);};
  const l=g.levels[g.scene],p=g.p;
  const bg=ctx.createLinearGradient(0,10,0,292);bg.addColorStop(0,'#171c36');bg.addColorStop(.56,'#6f5366');bg.addColorStop(1,'#c18170');
  rect(0,-1000,view,2400,bg);ctx.save();ctx.translate(-Math.round(cam),0);
  if(l.id==='street'){
    rect(140+cam*.65,67,27,27,'#e6c28b');
    for(let i=0;i<95;i++){const x=i*23+cam*.62,y=42+(i*43)%78;rect(x,y,1,1,'#dabdb1');}
    for(let i=-2;i<65;i++){
      const x=i*44+cam*.53,y=110+Math.abs(i*39)%67;
      rect(x,y,39,ground-y,'#373346');rect(x+5,y-5,30,5,'#373346');
      for(let row=y+9;row<230;row+=13)for(let col=4;col<34;col+=9)if((col+row+i)%4===0)rect(x+col,row,3,5,'#a78371');
    }
    for(const b of buildings){
      const x=b.street-64,top=105-(buildings.indexOf(b)%2)*20,c=b.color;
      rect(x,top,256,ground-top,'#262a37');rect(x-5,top-5,266,7,c);
      for(let yy=top+8;yy<ground;yy+=13)rect(x,yy,256,1,'#343341');
      for(let i=0;i<8;i++){
        const xx=x+9+i*31;rect(xx,top+17,21,36,'#131e2c');rect(xx+2,top+19,17,31,i%3?'#86726c':'#e2bd80');rect(xx+10,top+18,2,34,'#2c3340');rect(xx,top+34,21,2,'#2c3340');
      }
      rect(x+8,top+70,158,26,c);label(x+87,top+88,b.sign,'#1d2530',15);
      rect(x+87,248,89,35,'#171e2b');for(let j=0;j<6;j++)rect(x+90,249+j*6,83,2,'#454552');
    }
    rect(18,264,66,24,'#79a9a3');rect(23,252,43,16,'#79a9a3');rect(29,255,17,10,'#233742');rect(50,255,12,10,'#233742');rect(18,275,66,3,'#deb880');rect(25,282,12,10,'#1a202a');rect(63,282,12,10,'#1a202a');
    label(50,243,'← FUGA','#ffe3a5');
  }else{
    rect(0,-500,l.width,800,'#252a35');
    for(let x=0;x<l.width;x+=52){
      rect(x,67,2,225,'#333947');rect(x+6,88,40,61,'#19212e');
      for(let i=0;i<5;i++)rect(x+8,92+i*10,36,3,'#36404b');
    }
    rect(0,63,l.width,4,l.color);label(38,124,l.sign,l.color,17,'left');
    for(const s of l.platforms){rect(s.x,s.y,s.w,7,l.color);rect(s.x,s.y+7,s.w,6,'#35434a');for(let x=s.x+4;x<s.x+s.w-3;x+=24)rect(x,s.y+2,2,2,'#35313c');}
    for(const a of l.ladders){rect(a.x-8,a.top,3,a.bottom-a.top,'#e2b673');rect(a.x+6,a.top,3,a.bottom-a.top,'#e2b673');for(let y=a.top+3;y<a.bottom;y+=8)rect(a.x-5,y,11,2,'#d29e66');}
  }
  rect(0,ground,l.width,6,'#d5b590');rect(0,ground+6,l.width,50,'#25303a');
  for(let x=0;x<l.width;x+=38)rect(x,ground+14,23,2,'#51525a');
  for(const d of l.doors){
    rect(d.x-15,247,30,45,'#111a26');rect(d.x-12,250,24,42,'#475663');rect(d.x-8,254,15,14,'#202c38');rect(d.x+6,274,3,2,'#ecc383');
    label(d.x,242,l.id==='street'?(d.peer==='side'?'LATERAL':'ENTRADA'):'SALIDA','#f7ddb0',6);
  }
  for(const i of l.items)if(!i.wait){rect(i.x-7,i.y-15,14,14,'#18232a');rect(i.x-6,i.y-14,12,12,colors[i.kind]);label(i.x,i.y-4,icons[i.kind],'#222936',10);}
  for(const s of l.safes){
    rect(s.x-16,s.y-29,32,29,'#171f29');rect(s.x-14,s.y-27,28,24,'#9ba8a3');rect(s.x-12,s.y-25,24,20,s.status==='closed'||s.status==='armed'?'#596875':'#252936');
    if(s.status==='open'){rect(s.x-6,s.y-16,12,6,'#edbb61');rect(s.x-4,s.y-20,8,4,'#ffdb81');}
    if(s.status==='closed'||s.status==='armed'){rect(s.x-4,s.y-18,8,8,'#d4c4a0');rect(s.x-1,s.y-21,2,13,'#252a36');}
  }
  function figure(x,y,dir,guard,crouch){
    const height=crouch?19:31,top=y-height;
    rect(x-6,top+2,12,10,guard?'#be9680':'#d7a488');rect(x-7,top,14,4,guard?'#6996a9':'#24232c');
    rect(x-6,top+5,12,3,'#252736');rect(x+dir*4-1,top+5,2,2,'#f9e1c0');
    rect(x-7,top+11,14,height-14,guard?'#59798e':'#cb6d52');rect(x-6,y-5,5,5,'#171e2a');rect(x+2,y-5,5,5,'#171e2a');
  }
  for(const e of l.guards)if(e.down<=0)figure(e.x,e.y,e.dir,true,false);
  if(p.immune<=0||Math.floor(g.time*12)%2)figure(p.x,p.y,p.dir,false,p.crouch);
  if(p.kick>0)rect(p.dir>0?p.x+6:p.x-27,p.y-12,21,6,'#d99b71');
  for(const a of l.shots){
    if(a.type==='flash'){ctx.beginPath();ctx.arc(a.x,a.y,a.radius,0,Math.PI*2);ctx.fillStyle='rgba(255,184,90,.55)';ctx.fill();continue;}
    rect(a.x-3,a.y-3,6,6,a.type==='bomba'?'#f7ce73':'#f39378');
    if(a.type==='bomba')label(a.x,a.y-26,a.t.toFixed(1),'#ffe5a5',9);
  }
  const d=nearDoor(l,p),s=l.safes.find(b=>b.status==='closed'&&Math.abs(b.x-p.x)<37&&Math.abs(b.y-p.y)<5);
  if(d||s){const msg=d?'↑ '+(l.id==='street'?'ENTRAR':'SALIR'):'↓ + X   BOMBA';rect(p.x-36,p.y-52,72,13,'#161c28');label(p.x,p.y-43,msg);}
  ctx.restore();
}
