import {animate,useMotionValue,useTransform} from 'motion/react';
import {useLayoutEffect,useRef} from 'react';
import {bounds as extent,height,ids,panels,type Id} from '@/data/geometry';
import type {Publication} from './usePublication';

type Point={x:number;y:number};
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(value:number,min:number,max:number)=>Math.max(min,Math.min(max,value));
function bounds(sheets:Id[]){
  const {left,right,top,bottom}=extent(sheets);
  return {left,right,top,bottom,fit:Math.min((innerWidth-116)/(right-left),(innerHeight-180)/(bottom-top))};
}

function constrain(a:number,b:number,z:number,sheets:Id[],from?:Point){
  const box=bounds(sheets);
  // Zoom bounds are applied by zoom(). Panning must never change scale.
  function axis(v:number,start:number,end:number,size:number,current?:number){
    const center=-(start+end)*z/2;
    const limit=Math.max(0,((end-start)*z-size)/2)+size*.42;
    const edge=center+Math.sign(v-center)*limit;
    // Compress only outward movement, so changing direction responds immediately.
    if(current!==undefined&&Math.abs(v-center)>Math.abs(current-center)){
      const zone=size*.1;
      const room=Math.min(zone,Math.abs(edge-current));
      const over=Math.abs(v-center)-limit+room;
      if(over>0)return edge-Math.sign(v-center)*room*Math.exp(-over/zone);
    }
    return clamp(v,center-limit,center+limit);
  }
  a=axis(a,box.left,box.right,innerWidth,from?.x);b=axis(b,box.top,box.bottom,innerHeight,from?.y);
  // In the gaps between arms of the map, retain a reachable piece of paper.
  let nearest=Infinity,x=a,y=b;
  for(const id of sheets){
    const p=panels[id];
    const dx=innerWidth*.4+p.width*z/2,dy=innerHeight*.36+p.height*z/2;
    const u=clamp(a,-p.x*z-dx,-p.x*z+dx),v=clamp(b,-p.y*z-dy,-p.y*z+dy);
    const d=(a-u)**2+(b-v)**2;
    if(d<nearest){nearest=d;x=u;y=v}
    if(!d)break;
  }
  return {x,y,z};
}

export function useViewport({plan,mobile,reduced,ready,settled,progress,drag}:Publication){
  const desk=useRef<HTMLElement>(null);
  const x=useMotionValue(0),y=useMotionValue(0),scale=useMotionValue(1);
  const base=useMotionValue(1);
  // Keep the requested level even when an arrow interrupts a zoom animation.
  const targetScale=useRef(1);
  const percent=useTransform(()=>Math.round(100*scale.get()/base.get())+'%');
  const pointers=useRef(new Map<number,Point>());

  const flight=useRef<{stop():void}|null>(null);
  const wheelTarget=useRef<Point|null>(null);
  function visible(){
    return ids.filter(id=>plan.overview||id===drag||progress[id].get()>0||
      (plan.open.includes(id)&&settled.includes(panels[id].parent!)));
  }
  function move(a:number,b:number,z:number,time=0,navigating=false){
    flight.current?.stop();
    targetScale.current=z;
    wheelTarget.current=null;
    const from=[x.get(),y.get(),scale.get()];
    const update=(t:number)=>{
      const px=from[0]+(a-from[0])*t,py=from[1]+(b-from[1])*t;
      const level=from[2]+(z-from[2])*t;
      // A navigation target is already valid. Re-clamping it while pages
      // appear or disappear would move the camera in discontinuous steps.
      const pos=navigating?{x:px,y:py,z:level}:constrain(px,py,level,visible());
      x.set(pos.x);y.set(pos.y);scale.set(pos.z);
    };
    if(!time||reduced)update(1);
    else flight.current=animate(0,1,{duration:time,ease:[.2,.45,.19,1],onUpdate:update,onComplete:()=>{wheelTarget.current=null}});
  }
  function pan(dx:number,dy:number,wheel=false){
    const start=wheel&&wheelTarget.current||{x:x.get(),y:y.get()};
    const to=constrain(start.x+dx,start.y+dy,scale.get(),visible(),start);
    move(to.x,to.y,to.z,wheel?.13:0);
    if(wheel&&!reduced)wheelTarget.current=to;
  }
  function zoom(factor:number,point={x:0,y:0},smooth=true){
    const z=clamp(targetScale.current*factor,Math.min(bounds(visible()).fit,.48,targetScale.current),2.2),r=z/scale.get();
    move(point.x+(x.get()-point.x)*r,point.y+(y.get()-point.y)*r,z,smooth?.24:0);
  }
  // Follow each hinge on the way to a nested case study.
  const next=panels[plan.focus].path.find(id=>!settled.includes(id));
  const focus=plan.overview?plan.focus:next??plan.focus;
  const closing=!drag&&ids.some(id=>!plan.open.includes(id)&&progress[id].get()>0);
  useLayoutEffect(()=>{
    if(mobile)return;
    if(closing&&!reduced){
      // Stay on the active hinge until the page starts turning. Follow
      // the retreating branch only if the destination is outside the view.
      const level=scale.get();
      const distance=(id:Id)=>Math.hypot(x.get()+panels[id].x*level,y.get()+panels[id].y*level);
      const nearest=visible().sort((a,b)=>distance(a)-distance(b))[0];
      const dest=panels[plan.focus];
      const inView=Math.abs(x.get()+dest.x*level)<innerWidth/2 &&
        Math.abs(y.get()+dest.y*level)<innerHeight/2;
      if(plan.open.includes(nearest)||inView)return;
      // Reuse the hinge clock so there is no second animation to interrupt.
      const off=panels[nearest].path.map(id=>{
        const parent=panels[id].parent;
        if(!parent||plan.open.includes(id))return ()=>{};
        const start=Math.min(.72,progress[id].get());
        if(!start)return ()=>{};
        let origin:Point|undefined;
        return progress[id].on('change',value=>{
          if(value>=start)return;
          origin??={x:x.get(),y:y.get()};
          const t=1-value/start;
          const mix=t*t*(3-2*t);
          x.set(origin.x-(panels[parent].x*level+origin.x)*mix);
          y.set(origin.y-(panels[parent].y*level+origin.y)*mix);
        });
      });
      return ()=>off.forEach(stop=>stop());
    }
    function frame(instant:boolean){
      base.set(Math.min((innerHeight-180)/height,innerWidth/830,1.18));
      let z=Math.min(base.get(),(innerWidth-190)/panels[focus].width,(innerHeight-158)/panels[focus].height);
      let {x:cx,y:cy}=panels[focus];
      if(plan.overview){
        const {left,top,right,bottom,fit}=bounds(visible());
        cx=(left+right)/2;cy=(top+bottom)/2;
        z=fit;
      }else if(plan.preserveZoom&&!instant){
        z=targetScale.current;
      }
      move(-cx*z,-cy*z,z,instant?0:plan.overview?.62:.5,true);
    }
    const resize=()=>frame(true);
    frame(!ready);window.addEventListener('resize',resize);
    return ()=>{flight.current?.stop();window.removeEventListener('resize',resize)};
  },[plan,mobile,ready,reduced,focus,closing]);

  useLayoutEffect(()=>{
    const el=desk.current;if(!el||mobile)return;
    const wheel=(e:WheelEvent)=>{
      e.preventDefault();
      if(e.ctrlKey||e.metaKey)zoom(Math.exp(-e.deltaY*.007),{x:e.clientX-innerWidth/2,y:e.clientY-innerHeight/2},false);
      else {
        const unit=e.deltaMode===1?16:e.deltaMode===2?innerHeight:1;
        const horizontal=e.shiftKey&&!e.deltaX;
        pan(-(horizontal?e.deltaY:e.deltaX)*unit,-(horizontal?0:e.deltaY)*unit,true);
      }
    };
    el.addEventListener('wheel',wheel,{passive:false});
    return ()=>el.removeEventListener('wheel',wheel);
  },[mobile,plan,settled,drag]);
  const moved=useRef(false);
  const handlers={
    onPointerDown(e:React.PointerEvent<HTMLElement>){
      moved.current=false;
      if(mobile||e.button!==0||(e.target as HTMLElement).closest('button:not(.target),a'))return;
      // Leave native selection alone. Empty paper and the desk still pan.
      if(e.pointerType==='mouse'&&(e.target as HTMLElement).closest('p,h1,h2,h3,h4,dt,dd,small,strong,time,.selectable'))return;
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
      pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
    },
    onPointerMove(e:React.PointerEvent<HTMLElement>){
      const map=pointers.current,prev=map.get(e.pointerId);if(!prev)return;
      const next={x:e.clientX,y:e.clientY};
      if(!moved.current&&distance(prev,next)<4)return;
      moved.current=true;
      map.set(e.pointerId,next);
      if(map.size===1)pan(next.x-prev.x,next.y-prev.y);
      else{
        const other=[...map.values()].find(p=>p!==next)!;
        zoom(distance(next,other)/Math.max(1,distance(prev,other)),{x:other.x-innerWidth/2,y:other.y-innerHeight/2},false);
      }
    },
    onLostPointerCapture(e:React.PointerEvent){pointers.current.delete(e.pointerId)},
    onClickCapture(e:React.MouseEvent){if(moved.current&&e.detail){e.preventDefault();e.stopPropagation()}},
  };
  return {desk,handlers,percent,zoom,style:{x,y,scale}};
}
