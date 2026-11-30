// Coordinates use the player's feet as the vertical origin. Each door is paired by ID.
export const ground = 292;
export const buildings = [
  {id:'pawn', name:'Casa de empeño', sign:'EMPEÑOS', street:360, width:720, color:'#d4875e', floor:[190,205,360], ladder:250, safes:[[465,205]], goods:[['vendas',132],['dinamita',320]], patrol:[330,520]},
  {id:'depot', name:'Depósito', sign:'DEPÓSITO', street:780, width:850, color:'#639e98', floor:[235,195,535], ladder:318, safes:[[680,195],[425,292]], goods:[['escudo',145],['resortera',210]], patrol:[480,690]},
  {id:'bank', name:'Banco', sign:'BANCO', street:1220, width:940, color:'#ac94bd', floor:[270,180,605], ladder:350, safes:[[778,180],[578,292]], goods:[['chaleco',138],['botiquín',212]], patrol:[455,680]}
];
function door(id,x,target,peer){return {id,x,target,peer};}
function pickup(kind,x,y=ground){return {kind,x,y,wait:0};}
export function makeLevels(){
  const street={id:'street',name:'Calle de la Estación',width:1510,doors:[],platforms:[],ladders:[],safes:[],guards:[],shots:[],items:[pickup('comida',183),pickup('bomba',258)]};
  const levels={street};
  for(const b of buildings){
    const [left,y,width]=b.floor;
    const entry='front', side='side';
    street.doors.push(door(b.id+entry,b.street,b.id,entry),door(b.id+side,b.street+146,b.id,side));
    levels[b.id]={...b,doors:[door(entry,76,'street',b.id+entry),door(side,b.width-55,'street',b.id+side)],
      platforms:[{x:left,y,w:width}],ladders:[{x:b.ladder,top:y,bottom:ground}],
      safes:b.safes.map(([x,y])=>({x,y,status:'closed'})),items:[pickup('bomba',105),...b.goods.map(([kind,x])=>pickup(kind,x))],
      guards:[{x:b.patrol[0],y:ground,min:b.patrol[0],max:b.patrol[1],dir:1,down:0}],shots:[]};
  }
  return levels;
}
