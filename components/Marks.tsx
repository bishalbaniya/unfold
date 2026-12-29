import {ArrowRight,ArrowsOut,MapTrifold,List,SquaresFour,Plus,Minus,CornersOut,X,ArrowsOutCardinal} from '@phosphor-icons/react';

const icons={arrow:ArrowRight,expand:ArrowsOut,unfold:MapTrifold,menu:List,grid:SquaresFour,plus:Plus,minus:Minus,fit:CornersOut,close:X,pan:ArrowsOutCardinal};

export function Icon({name,size=19}:{name:keyof typeof icons;size?:number}){
  const Glyph=icons[name];
  return <Glyph size={size} aria-hidden/>;
}

export function Brand(){
  return <div className="brand"><div className="flex items-center gap-2.5">
    <svg width="36" height="28" viewBox="0 0 36 28" fill="currentColor" aria-hidden><path d="M0 7 11 1v20L0 27zM12.6 1 23 7v20l-10.4-6zM24.6 7 36 1v20l-11.4 6z"/></svg>
    <strong>UNFOLD<span>.</span></strong></div>
    </div>;
}
