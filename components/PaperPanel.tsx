import {useRef,useSyncExternalStore} from 'react';
import {panels,type Id} from '@/data/geometry';
import {Fold} from './Fold';
import {Icon} from './Marks';
import type {Publication} from './usePublication';

function Edge({id,book}:{id:Id;book:Publication}){
  const {direction,name}=panels[id];
  const {plan,drag,setDrag,progress,toggle,mobile}=book;
  const open=plan.open.includes(id);
  const gesture=useRef({start:0,time:0,last:0,speed:0,moved:false});
  function coord(e:React.PointerEvent){
    if(mobile)return e.clientY;
    return {left:-e.clientX,right:e.clientX,down:e.clientY,up:-e.clientY}[direction];
  }
  if(!mobile&&(open||plan.overview))return null;
  return <button className={`edge ${direction}`} aria-controls={id} aria-expanded={open} aria-label={`${open?'Fold':'Unfold'} ${name}`}
    onPointerDown={e=>{
      if(e.button||drag)return;
      e.currentTarget.setPointerCapture(e.pointerId);
      gesture.current={start:coord(e),last:0,time:e.timeStamp,speed:0,moved:false};
    }}
    onPointerMove={e=>{
      if(!e.currentTarget.hasPointerCapture(e.pointerId)||open)return;
      const g=gesture.current,d=coord(e)-g.start;
      if(!g.moved&&d<6)return;
      if(!g.moved){setDrag(id);g.moved=true}
      g.speed=(d-g.last)/Math.max(1,e.timeStamp-g.time);g.last=d;g.time=e.timeStamp;
      progress[id].set(Math.max(0,Math.min(1,(d-6)/205)));
    }}
    onPointerUp={e=>{
      const g=gesture.current;
      if(!g.moved)return;
      const velocity=e.timeStamp-g.time>100?0:g.speed;
      if(velocity>.45||(velocity>-.45&&progress[id].get()>.62))book.go(id);
      else setDrag(null);
    }}
    onPointerCancel={()=>setDrag(null)}
    onClick={e=>{if(e.detail===0||!gesture.current.moved)toggle(id)}}>
    {id==='work'?'Work':name}
    <Icon name={mobile&&open?'minus':'arrow'} size={20}/>
  </button>;
}

export default function PaperPanel({id,book,children}:{id:Id;book:Publication;children:React.ReactNode}) {
  const {direction,name,x,y,path,width,height,format}=panels[id];
  const {progress,settled,plan,mobile}=book;
  const cover=id==='cover',flat=settled.includes(id),shown=plan.open.includes(id);
  const overview=plan.overview&&!mobile;
  // React alone owns display. Subscribe to the closed threshold, not every frame:
  // a folding sheet stays painted throughout its exit, but is already inert.
  const angle=progress[id];
  const hasSurface=useSyncExternalStore(
    notify=>angle.on('change',notify),()=>angle.get()>0,()=>angle.get()>0,
  );
  const active=shown&&flat;
  // Mask the tucked half-plane so larger inserts cannot poke through adjacent seams.
  const pocket={right:'inset(-80px -80px -80px 0)',left:'inset(-80px 0 -80px -80px)',up:'inset(-80px -80px 0)',down:'inset(0 -80px -80px)'};
  return <section id={id} aria-label={name} data-format={format}
    className={`leaf ${cover?'anchor':''} ${cover&&settled.length===1?'stack':''}`}
    inert={!active&&!overview}
    style={{display:overview||hasSurface?'block':'none',width:mobile?undefined:width,height:mobile?undefined:height,left:x-width/2,top:y-height/2,zIndex:mobile?50-Number(panels[id].number):30-path.length}}
    onClick={e=>{if(!mobile&&flat&&id!==plan.focus&&!(e.target as HTMLElement).closest('a,button')&&!window.getSelection()?.toString())book.go(id)}}>
    <div className="sheet" style={{clipPath:!mobile&&!active?pocket[direction]:undefined,transform:book.drag?'none':undefined}} hidden={!hasSurface} inert={!active||overview}>
      {cover?<><div className="cast"/><div className="paper">{children}</div></>:<Fold format={format} depth={!mobile&&(direction==='left'||direction==='right')?width:height} progress={progress[id]} direction={mobile?'down':direction}>{children}</Fold>}
    </div>
    {active&&!overview&&<div className="edges">{panels[id].children.map(c=><Edge key={c} id={c} book={book}/>)}</div>}
    {overview&&(!shown||flat)&&<button className={'target '+(!shown?'ghost':'')} onClick={()=>book.go(id)} aria-label={`Focus ${name}`}><span>{name}</span></button>}
  </section>;
}
