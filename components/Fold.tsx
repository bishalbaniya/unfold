import {motion, useTransform, type MotionValue} from 'motion/react';
import '../styles/fold.css';

export const axes = {
  right: {origin:'left center',axis:'Y',sign:1,shade:'right'},
  left: {origin:'right center',axis:'Y',sign:-1,shade:'left'},
  up: {origin:'center bottom',axis:'X',sign:1,shade:'top'},
  down: {origin:'center top',axis:'X',sign:-1,shade:'bottom'},
};
export type Direction = keyof typeof axes;

export function Fold({direction,progress,format,depth,children}:{direction:Direction; progress:MotionValue<number>; format?:string; depth:number; children:React.ReactNode}) {
  const {origin,axis,sign,shade}=axes[direction];
  const stiffness=/tab|note|flap/.test(format ?? '') ? .55 : /wide|landscape|timeline/.test(format ?? '') ? 1.25 : 1;
  const turn=useTransform(progress,p=>{
    // CSS depth is -x*sin(Y) or y*sin(X). All four free edges travel at negative Z.
    // Shear parallel to the hinge keeps both attachment points fixed.
    const flex=Math.sin(2*Math.PI*p)*.46 + (p>.9 ? Math.sin((p-.9)*20*Math.PI)*.12 : 0);
    return `perspective(2050px) rotate${axis}(${sign*180*(1-p)}deg) skew${axis}(${sign*flex*stiffness}deg)`;
  });
  const projection=useTransform(progress,p=>{
    const lift=Math.sin(Math.PI*p);
    const spread=-Math.cos(Math.PI*p)/(1+lift*depth/2050);
    return `translate(${lift*9}px,${lift*14}px) scale${axis==='Y'?'X':'Y'}(${spread})`;
  });
  const shadow=useTransform(progress,p=>Math.max(0, -Math.cos(Math.PI*p)));
  const light=useTransform(progress,p=>Math.sin(p*Math.PI)*.48);
  return <>
    <motion.div className="cast fold-cast" style={{transformOrigin:origin,transform:projection,opacity:shadow}}/>
    <motion.div aria-hidden className="fold-shadow" style={{transformOrigin:origin,transform:projection,opacity:light}}/>
    <motion.div className="hinge fold-leaf" data-edge={shade} style={{transformOrigin:origin,transform:turn}}>
      <div className="verso" aria-hidden><motion.div className="fold-light" style={{opacity:light}}/></div>
      <div className="paper">
        {children}
        <motion.div aria-hidden className="fold-light" style={{opacity:light}}/>
        <div aria-hidden className="fold-corner"/>
      </div>
    </motion.div>
  </>;
}
