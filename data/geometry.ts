import type {Direction} from '@/components/Fold';

export const width=500, height=680;
const sizes={
  page:[width,height], half:[width/2,height], note:[360,360], landscape:[620,380],
  strip:[210,560], triangle:[360,360], tab:[320,220], timeline:[760,390],
} as const;
export type Format=keyof typeof sizes;
const links = {
  cover: ['Cover',null,'down','page'],
  about: ['About','cover','up','page'],
  story: ['Personal story','about','right','note'],
  philosophy: ['Philosophy','about','left','note'],
  experience: ['Experience','about','up','timeline'],
  teaching: ['Teaching','experience','left','note'],
  development: ['Development','experience','right','note'],
  lessons: ['Lessons','development','right','triangle'],
  skills: ['Skills','cover','left','page'],
  languages: ['Languages','skills','left','half'],
  backend: ['Backend','languages','left','half'],
  database: ['Data','backend','up','half'],
  architecture: ['Architecture','backend','down','landscape'],
  tools: ['Build tools','backend','left','strip'],
  work: ['Selected work','cover','right','page'],
  cinematography: ['Cinematography','work','right','page'],
  publishing: ['Publishing','cinematography','down','page'],
  showcase: ['Project pages','publishing','down','landscape'],
  grievances: ['Grievances','cinematography','right','page'],
  workflow: ['Case review','grievances','down','page'],
  handoff: ['Handoff','grievances','up','landscape'],
  barepad: ['Barepad','grievances','right','page'],
  gestures: ['Gesture input','barepad','down','page'],
  contacts: ['Touch data','barepad','right','landscape'],
  experiments: ['Experiments','work','down','note'],
  exploring: ['Exploring','experiments','down','tab'],
  ambitions: ['Future ideas','exploring','down','note'],
  contact: ['Contact','cover','down','page'],
} as const;
export type Id=keyof typeof links;
export const ids=Object.keys(links) as Id[];
const offsets={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
export const reverse={up:'down',left:'right',down:'up',right:'left'} as const;

type Geometry={name:string; number:string; parent:Id|null; path:Id[];direction:Direction;children:Id[];x:number;y:number;width:number;height:number;format:Format};
export const panels={} as Record<Id,Geometry>;
for(const [index,id] of ids.entries()){
  const [name,parent,direction,format]=links[id];
  const [w,h]=sizes[format];
  const base=parent && panels[parent];
  const [dx,dy]=offsets[direction];
  panels[id]={name,parent,direction,number:String(index+1).padStart(2,'0'),
    children:ids.filter(child=>links[child][1]===id),
    path:[...(base?.path??[]),id],format,width:w,height:h,
    // Only move along the hinge normal so unequal edges share a midpoint.
    x:base?base.x+dx*(base.width+w)/2:0,
    y:base?base.y+dy*(base.height+h)/2:0};
}

export function bounds(visible:Iterable<Id>){
  let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
  for(const id of visible){
    const {x,y,width,height}=panels[id];
    left=Math.min(left,x-width/2); right=Math.max(right,x+width/2);
    top=Math.min(top,y-height/2); bottom=Math.max(bottom,y+height/2);
  }
  return left===Infinity?{left:-width/2,right:width/2,top:-height/2,bottom:height/2}:{left,right,top,bottom};
}

export function neighbor(id:Id,dir:Direction){
  const {parent,direction,children}=panels[id];
  return parent && reverse[direction]===dir?parent:children.find(c=>panels[c].direction===dir);
}

export function href(id:Id){return id==='cover'?'/':`/${id}`}
export type Plan={open:Id[];focus:Id;overview:boolean};
export const initial:Plan={open:['cover'],focus:'cover',overview:false};
export function reveal(plan:Plan,id:Id):Plan{
  return {open:[...new Set([...plan.open,...panels[id].path])],focus:id,overview:false};
}
export function close(plan:Plan,id:Id):Plan{
  return {open:plan.open.filter(i=>!panels[i].path.includes(id)),focus:panels[id].parent??'cover',overview:false};
}
