'use client';
import {motion} from 'motion/react';
import {useEffect,useState} from 'react';
import {href,ids,neighbor,panels,type Id} from '@/data/geometry';
import {Brand,Icon} from './Marks';
import Cover from './Cover';
import {Edition} from './Edition';
import PaperPanel from './PaperPanel';
import {Section} from './Sections';
import {usePublication} from './usePublication';
import {useViewport} from './useViewport';
import {usePaperSound} from './usePaperSound';
import type {Direction} from './Fold';

export default function Publication({start}:{start:Id}){
  const book=usePublication(start);
  const {sound,toggleSound}=usePaperSound(book.progress);
  const {plan,go,reset,all,full,overview,mobile,settled,reduced}=book;
  const {desk,style,percent,zoom,handlers}=useViewport(book);
  const [menu,setMenu]=useState(false);
  const current=panels[plan.focus];
  const map=plan.overview&&!mobile;
  const printReady=full&&settled.length===ids.length;
  useEffect(()=>{
    function key(e:KeyboardEvent){
      if(e.ctrlKey||e.altKey||e.metaKey||e.target instanceof HTMLElement&&e.target.closest('input,textarea,select,[contenteditable]'))return;
      if(menu){if(e.key==='Escape')setMenu(false);return}
      if(e.key.startsWith('Arrow')){
        const next=neighbor(plan.focus,e.key.slice(5).toLowerCase() as Direction);
        if(!next)return;
        go(next);
      }else switch(e.key){
        case 'Escape':if(map)overview();else if(current.parent)book.fold(plan.focus);else reset();break;
        case 'Backspace':if(current.parent)book.fold(plan.focus);break;
        case 'r':case 'R':reset();break;
        case '+':case '=':if(!mobile)zoom(1.2);break;
        case '-':if(!mobile)zoom(1/1.2);break;
        case ' ':if(e.target instanceof HTMLElement&&e.target.closest('button,a'))return;
          if(mobile)setMenu(true);else overview();break;
        default:return;
      }
      e.preventDefault();
    }
    window.addEventListener('keydown',key);return ()=>window.removeEventListener('keydown',key);
  });

  useEffect(()=>{
    if(!settled.includes(plan.focus)||map)return;
    const el=document.getElementById(plan.focus);
    if(mobile)el?.scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});
  },[plan,mobile,map,reduced,settled]);

  return <><div className="publication">
    <main ref={desk} className={'desk'+(map?' overview':'')} {...handlers} inert={menu}>
      <motion.div className="world" style={style}>
        {ids.map(id=><PaperPanel key={id} id={id} book={book}>
          {id==='cover'?<Cover unfold={all}/>:<Section id={id} book={book}/>}
        </PaperPanel>)}
      </motion.div>
    </main>
    <div className="chrome flex flex-col justify-between">
      <div className="bar topbar">
        <button onClick={()=>go('cover')} aria-label="Return to cover" className="text-left"><Brand/></button>
        <div className="commands flex items-center gap-7">
          <button className="sound" onClick={toggleSound} aria-pressed={sound} aria-label="Paper sounds" title={sound?'Mute paper sounds':'Enable paper sounds'}>
            <svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" stroke="currentColor" strokeWidth="1.7" fill="none">
              <path d="M3 9h4l5-4v14l-5-4H3z"/>
              <path d={sound?'M15 8q4 4 0 8M18 5q7 7 0 14':'M16 9l6 6m0-6-6 6'}/>
            </svg>
          </button>
          {printReady&&<button className="take" onClick={()=>window.print()}>Take a Copy</button>}
          <button onClick={full?reset:all}><Icon name="unfold"/>{full?'Fold All':'Unfold All'}</button><i/>
          <button aria-expanded={menu} aria-controls="index" onClick={()=>setMenu(!menu)}>Index <Icon name={menu?'close':'menu'}/></button>
        </div>
      </div>
      <div className="bar lower">
        <div className="flex items-center gap-6">
          <button onClick={()=>mobile?setMenu(true):overview()} aria-pressed={map}><Icon name="grid"/>{map?'Explore':'Overview'}</button>
          <span aria-live="polite" className="indicator">{current.number} / {current.name}</span>
          <span className="discovery">{book.seen.length} of {ids.length} opened</span>
        </div>
        <div className="zoom flex items-center gap-2">
          <button aria-label="Zoom out" onClick={()=>zoom(1/1.2)}><Icon name="minus"/></button>
          <button aria-label="Reset zoom" title="Reset zoom" onClick={()=>go(plan.focus)}>{percent}%</button>
          <button aria-label="Zoom in" onClick={()=>zoom(1.2)}><Icon name="plus"/></button><i/>
          <button aria-label="Return to cover and reset zoom" title="Return to cover" onClick={()=>go('cover')}><Icon name="fit"/></button>
        </div>
        <button className="mobile-contact" onClick={()=>go('contact')}>Contact <Icon name="arrow"/></button>
      </div>
      {menu&&<><div className="dismiss" onClick={()=>setMenu(false)}/><nav id="index" aria-label="Publication index">
        {ids.map(id=><a key={id} href={href(id)} aria-current={plan.focus===id?'page':undefined} onClick={e=>{
          if(e.ctrlKey||e.metaKey)return;e.preventDefault();setMenu(false);go(id);
        }}><span>{panels[id].number}</span>{panels[id].name}<Icon name="arrow" size={18}/></a>)}
        <p>Drag canvas to pan · + / − to zoom<br/>Arrow keys to move · Backspace to fold current page · R to fold all</p>
        <a href="/audio/credits.txt" target="_blank" rel="noreferrer">Paper audio credits</a>
      </nav></>}
    </div>
  </div><Edition/></>;
}
