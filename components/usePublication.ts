import {animate,motionValue,useReducedMotion} from 'motion/react';
import {useLayoutEffect,useState} from 'react';
import {close,href,ids,initial,panels,reveal,type Id,type Plan} from '@/data/geometry';

const motions=()=>Object.fromEntries(ids.map(id=>[id,motionValue(id==='cover'?1:0)])) as Record<Id,ReturnType<typeof motionValue<number>>>;

export function usePublication(start:Id){
  const [progress]=useState(motions);
  const [plan,setPlan]=useState(()=>reveal(initial,start));
  const [settled,setSettled]=useState<Id[]>(['cover']);
  const [seen,setSeen]=useState<Id[]>(['cover']);
  const [mobile,setMobile]=useState(false);
  const [drag,setDrag]=useState<Id|null>(null);
  const reduced=useReducedMotion();
  const [ready,setReady]=useState(false);

  useLayoutEffect(()=>{
    const mq=matchMedia('(max-width: 700px), (max-height: 500px)');
    const layout=()=>setMobile(mq.matches);
    const restore=()=>{
      const slug=location.pathname.split('/')[1] as Id;
      const saved=history.state?.publication as Plan|undefined;
      const entry=reveal(initial,ids.includes(slug)?slug:'cover');
      setDrag(null);setPlan(saved??{...entry,overview:new URLSearchParams(location.search).has('overview')});
    };
    layout();restore();setReady(true);
    mq.addEventListener('change',layout);window.addEventListener('popstate',restore);
    return ()=>{mq.removeEventListener('change',layout);window.removeEventListener('popstate',restore)};
  },[]);

  // Only a flat sheet can unfold a child. Only an empty hinge may fold back.
  // Reconcile from the current angles, including interrupted gestures and history changes.
  useLayoutEffect(()=>{
    const target=(id:Id)=>plan.open.includes(id)?1:0;
    let cancelled=false;
    const sync=()=>{
      if(cancelled)return;
      const flat=ids.filter(id=>progress[id].get()===1);
      setSettled(flat);
      setSeen(old=>Array.from(new Set([...old,...flat])));
      if(drag)return;
      for(const id of ids){
        const v=progress[id];
        if(v.get()===target(id)||v.isAnimating())continue;
        const {parent,children}=panels[id];
        if(target(id)?parent&&progress[parent].get()!==1:children.some(c=>progress[c].get()>0))continue;
        const distance=Math.abs(v.get()-target(id));
        const coordinated=plan.overview||plan.open.length===1;
        const panel=panels[id];
        const weight=Math.sqrt(panel.width*panel.height/340000);
        const duration=(coordinated?.29+.19*weight:.42+.29*weight)*distance;
        const branch=panel.path[1];
        const delay=coordinated&&branch&&distance===1?panels.cover.children.indexOf(branch)*.038:0;
        animate(v,target(id),{delay,duration:Math.max(.18,duration),ease:target(id)?[.44,.008,.22,1]:[.35,.02,.31,.98],onComplete:()=>requestAnimationFrame(sync)});
      }
    };
    if(!ready||reduced){for(const id of ids)progress[id].set(target(id));sync()}
    else sync();
    return ()=>{cancelled=true;ids.forEach(id=>progress[id].stop())};
  },[progress,plan,ready,drag,reduced]);

  function navigate(next:Plan){
    setDrag(null);setPlan(next);
    const url=href(next.focus)+(next.overview?'?overview=1':'');
    if(location.pathname+location.search!==url)history.pushState({publication:next},'',url);
    else history.replaceState({publication:next},'',url);
  }
  const go=(id:Id)=>navigate(reveal(plan,id));
  const fold=(id:Id)=>navigate(close(plan,id));
  const toggle=(id:Id)=>plan.open.includes(id)?fold(id):go(id);
  const overview=()=>navigate({...plan,overview:!plan.overview});
  const all=()=>navigate({open:ids,overview:!mobile,focus:'cover'});
  const reset=()=>navigate({...initial});
  return {plan,progress,ready,settled,seen,drag,setDrag,go,fold,toggle,overview,all,reset,mobile,reduced,full:plan.open.length===ids.length};
}
export type Publication=ReturnType<typeof usePublication>;
