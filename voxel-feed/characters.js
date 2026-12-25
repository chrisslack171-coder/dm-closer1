// Grid: 20 wide x 13 tall, x right, row down. One cell = one voxel. 6 deep.
export const EYE='#0F0F0F',CLAUDE='#D97757',GROK='#EDEDED',DEPTH=6;
const rect=(x,y,w,h)=>{const o=[];for(let r=y;r<y+h;r++)for(let c=x;c<x+w;c++)o.push([c,r]);return o};
const slab=cells=>cells.flatMap(([x,y])=>[...Array(DEPTH).keys()].map(z=>({x,y,z})));
export const claude=()=>({color:CLAUDE,
  body:slab([...rect(3,0,14,10),...[4,7,11,14].flatMap(x=>rect(x,10,2,3))]),
  armL:slab(rect(0,5,3,2)),armR:slab(rect(17,5,3,2)),
  eyes:[rect(6,3,2,3),rect(12,3,2,3)],cheeks:[...rect(4,7,2,1),...rect(14,7,2,1)]});
export function grok(){
  const X=4,Y=3,inside=(x,y,k)=>((x-5.5)/(6-k))**2+((y-4.5)/(5-k))**2<=1,body=[];
  for(let z=0;z<DEPTH;z++)for(const [x,y] of rect(0,0,12,10))if(inside(x,y,z===0||z===DEPTH-1?.5:0))body.push({x:x+X,y:y+Y,z});
  const stroke=ex=>[1,1,0,0].flatMap((o,r)=>[[X+ex+o,Y+3+r-1],[X+ex+o+1,Y+3+r-1]]);
  return{color:GROK,body,armL:slab(rect(1,7,3,2)),armR:slab(rect(16,7,3,2)), // arms assumed: beat 7.8 needs hands
    eyes:[stroke(2),stroke(7)],cheeks:[...rect(5,9,2,1),...rect(13,9,2,1)]};
}
