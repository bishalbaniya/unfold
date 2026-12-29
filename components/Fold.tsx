import {motion, useTransform, type MotionValue} from 'motion/react';
import '../styles/fold.css';

export const axes = {
  right: {origin:'left center',axis:'Y',sign:1,shade:'right'},
  left: {origin:'right center',axis:'Y',sign:-1,shade:'left'},
  up: {origin:'center bottom',axis:'X',sign:1,shade:'top'},
  down: {origin:'center top',axis:'X',sign:-1,shade:'bottom'},
};
export type Direction = keyof typeof axes;

export function Fold({direction,progress,depth,children}:{direction:Direction; progress:MotionValue<number>; depth:number; children:React.ReactNode}) {
  const {origin,axis,sign,shade}=axes[direction];
  // The sheet starts edge-on. Rotation and shadow share one stationary hinge.
  const turn=useTransform(progress,p=>
    `perspective(2050px) rotate${axis}(${sign*90*(1-p)}deg)`);
  const projection=useTransform(progress,p=>{
    const angle=(1-p)*Math.PI/2;
    const spread=Math.cos(angle)/(1+Math.sin(angle)*depth/2050);
    return `scale${axis==='Y'?'X':'Y'}(${spread})`;
  });
  const light=useTransform(progress,p=>Math.sin(p*Math.PI)*.38);
  return <>
    <motion.div className="cast fold-cast" style={{transformOrigin:origin,transform:projection,opacity:progress}}/>
    <motion.div className="hinge fold-leaf" data-edge={shade} style={{transformOrigin:origin,transform:turn}}>
      <div className="paper">
        {children}
        <motion.div aria-hidden className="fold-light" style={{opacity:light}}/>
        <div aria-hidden className="fold-corner"/>
      </div>
    </motion.div>
  </>;
}
