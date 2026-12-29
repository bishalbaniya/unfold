import {contributions} from './profile';
import {projectLists} from './projects';
import type {Direction} from '@/components/Fold';

export const width=500, height=680;
const sizes={page:[width,height]} as const;
export type Format=keyof typeof sizes;
export type Id=string;
const links:Record<Id,[string,Id|null,Direction,Format]>={
  cover: ['Cover',null,'down','page'],
  about: ['About','cover','up','page'],
  experience: ['Experience','about','left','page'],
  contributions:['Contributions','about','up','page'],
  skills: ['Skills','cover','left','page'],
  backend:['Backend','skills','left','page'],
  interfaces:['Interfaces','backend','left','page'],
  systems:['Systems','backend','down','page'],
  contact: ['Contact','cover','down','page'],
};
// Professional work opens to the right, personal collaborations to the left.
const lastByGroup=new Map<string,Id>();
for(const item of contributions){
  const work=item.group==='Work';
  const parent=lastByGroup.get(item.group);
  lastByGroup.set(item.group,item.id);
  links[item.id]=[item.title,parent??'contributions',work?'right':'left','page'];
}
// Projects opens right. More projects and every subsequent sheet stack below it.
let archiveParent:Id='work';
const reserved=new Set(projectLists.map(list=>list.id));
for(const [i,list] of projectLists.entries()){
  links[list.id]=i===0?['Projects','cover','right','page']:
    [i===1?'More projects':`Projects ${i+1}`,archiveParent,'down','page'];
  let parent=list.id;
  for(const project of list.items){
    if(project.id in links||reserved.has(project.id))throw new Error('Duplicate or reserved project id: '+project.id);
    links[project.id]=[project.title,parent,i===0?'right':'down','page'];
    parent=project.id;
  }
  if(i>0)archiveParent=parent;
}
export const ids=Object.keys(links) as Id[];
const offsets={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
export const reverse={up:'down',left:'right',down:'up',right:'left'} as const;

type Geometry={name:string; order:number; parent:Id|null; path:Id[];direction:Direction;children:Id[];x:number;y:number;width:number;height:number;scale:number;format:Format};
export const panels={} as Record<Id,Geometry>;
for(const [index,id] of ids.entries()){
  const [name,parent,direction,format]=links[id];
  const base=parent ? panels[parent] : undefined;
  let scale=base?.scale??1;
  if(parent==='about'||parent==='skills')scale=.9;
  if(parent==='contributions')scale*=.95;
  if(parent==='work')scale=id==='more'?.85:.95;
  const [w,h]=sizes[format].map(size=>size*scale);
  const [dx,dy]=offsets[direction];
  panels[id]={name,parent,direction,order:index+1,
    children:ids.filter(child=>links[child][1]===id),
    path:[...(base?.path??[]),id],format,scale,width:w,height:h,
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

export function href(id:Id){
  if(id==='cover')return '/portfolio';
  if(id==='work')return '/portfolio/projects';
  const path=panels[id].path;
  if(path.includes('work'))return `/portfolio/projects/${id}`;
  if(path.includes('contributions')&&id!=='contributions')return `/portfolio/contributions/${id}`;
  if(path.includes('skills')&&id!=='skills')return `/portfolio/skills/${id}`;
  return `/portfolio/${id}`;
}

export function pageAtPath(pathname:string){
  return ids.find(id=>href(id)===pathname);
}

export type Plan={open:Id[];focus:Id;overview:boolean;preserveZoom?:boolean};
export const initial:Plan={open:['cover'],focus:'cover',overview:false};
export function reveal(plan:Plan,id:Id):Plan{
  return {open:[...new Set([...plan.open,...panels[id].path])],focus:id,overview:false};
}
export function close(plan:Plan,id:Id):Plan{
  return {open:plan.open.filter(i=>!panels[i].path.includes(id)),focus:panels[id].parent??'cover',overview:false};
}
