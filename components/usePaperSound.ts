'use client';

import type {MotionValue} from 'motion/react';
import {useEffect,useState} from 'react';
import {ids,panels,type Id} from '@/data/geometry';

export function usePaperSound(progress:Record<Id,MotionValue<number>>){
  const [sound,setSound]=useState(true);
  useEffect(()=>{try{setSound(localStorage.getItem('paper-sound')!=='off')}catch{}},[]);

  useEffect(()=>{
    if(!sound || !window.AudioContext) return;
    let context:AudioContext|undefined;
    const controller=new AbortController();
    const {signal}=controller;
    const clips:Record<string,AudioBuffer>={};
    const unlock=(event:Event)=>{
      if(!event.isTrusted)return;
      if(!context){
        const ctx=context=new AudioContext();
        for(const name of ['fold','unfold']){
          void fetch(`/audio/${name}.wav`,{signal})
            .then(response=>response.arrayBuffer())
            .then(bytes=>ctx.decodeAudioData(bytes))
            .then(buffer=>{clips[name]=buffer})
            .catch(()=>{});
        }
      }
      if(context.state!=='running') void context.resume().catch(()=>{});
    };
    for(const event of ['pointerdown','touchend','keydown','click']){
      window.addEventListener(event,unlock,{capture:true,signal});
    }

    let lastPlay=-Infinity,voices=0;
    const unsubscribe=ids.map(id=>{
      const value=progress[id];
      const panel=panels[id];
      const size=Math.sqrt(panel.width*panel.height/(500*680));
      let extreme=value.get(),direction=0;
      return value.on('change',next=>{
        // Follow the leading edge so drag jitter cannot retrigger the same stroke.
        const delta=next-extreme;
        const moving=delta*direction>0;
        const finish=next===1||next===0;
        const rustle=moving&&((extreme<.45&&next>=.45)||(extreme>.55&&next<=.55));
        if(moving&&!finish&&!rustle){extreme=next;return}
        if(!moving&&Math.abs(delta)<.05)return;
        extreme=next;
        direction=Math.sign(delta);
        const buffer=clips[direction>0?'unfold':'fold'];
        if(!buffer||!context||context.state!=='running'||voices>=2)return;
        const now=context.currentTime;
        if(now-lastPlay<.105)return;
        lastPlay=now;
        const source=context.createBufferSource();
        const gain=context.createGain();
        source.buffer=buffer;
        const rate=source.playbackRate.value=(size<.7?1.28:.94)+Math.random()*.12;
        const offset=buffer.duration*(finish?.68:rustle?.27:0);
        const duration=Math.min(buffer.duration-offset,rustle?.23:.15);
        gain.gain.setValueAtTime(0,now);
        gain.gain.linearRampToValueAtTime((rustle?.10:.18)*size*(.85+Math.random()*.3),now+.009);
        gain.gain.linearRampToValueAtTime(0,now+duration/rate);
        source.connect(gain).connect(context.destination);
        voices++;source.onended=()=>{voices--};
        source.start(now,offset,duration);
      });
    });
    return ()=>{
      unsubscribe.forEach(stop=>stop());
      controller.abort();
      void context?.close();
    };
  },[progress,sound]);

  return {sound,toggleSound:()=>{
    try{localStorage.setItem('paper-sound',sound?'off':'on')}catch{}
    setSound(!sound);
  }};
}
