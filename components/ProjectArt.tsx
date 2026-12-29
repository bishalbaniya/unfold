import type {Project} from '@/data/projects';

export function ProjectArt({project:p}:{project:Project}){
  const barepad=p.id==='barepad';
  return <svg viewBox="0 0 420 220" aria-hidden className="plate">
    <rect width="420" height="220" fill={barepad?'#dad7cd':p.id==='cinematography'?'#e63b26':'#22211f'}/>
    <g stroke={barepad?'#191815':'#918878'} fill="none" opacity=".35" strokeDasharray="3 4">
      <path d="M0 110H420M210 0V220M0 5 420 215M0 215 420 5"/>
    </g>
    {p.id==='baresto'?<g transform="translate(210 110)">
      <circle r="86" fill="#f4f0e7"/><circle r="64" fill="none" stroke="#24231f" strokeWidth="2"/>
      <path d="M-38 -37v38q0 18 17 18v29m16-85v38q0 18-16 18m0-56v40M32 47v-87q-21 17-21 47h21" fill="none" stroke="#c64430" strokeWidth="8"/>
    </g>:p.id==='bloom'?<g transform="translate(210 110)">
      {Array.from({length:10},(_,i)=><ellipse key={i} transform={`rotate(${36*i})`} cy="-48" rx="18" ry="45" fill={i%2?'#eee9df':'#dc5035'}/>)}
      <circle r="21" fill="#22211f"/>
    </g>:p.id==='literary'?<g transform="translate(210 110)">
      {[-1,1].map(side=><g key={side} transform={`scale(${side} 1)`}>
        <path d="M3 -52Q46 -96 123 -71V62Q53 43 3 83Z" fill="#f4f0e7"/>
        {[-24,0,24].map(y=><path key={y} d={`M23 ${y}q31 -23 80 -13`} stroke="#bb4131" strokeWidth="5" fill="none"/>)}
      </g>)}
    </g>:barepad?Array.from({length:9},(_,i)=>{
      const a=i%3,b=Math.floor(i/3),red=i===4;
      return <g key={i} transform={`translate(${210+(a-b)*46} ${29+(a+b)*23-(red?39:0)})`}>
        <path fill={red?'#ff5335':'#fffdf6'} d="m0 0 44 22-44 22-44-22Z"/>
        <path fill={red?'#e63b26':'#69675f'} d="m-44 22 44 22v44l-44-22Z"/>
        <path fill={red?'#a32310':'#171717'} d="m44 22-44 22v44l44-22Z"/>
      </g>;
    }):p.id==='unfold'?<path d="M87 63L167 24V158L87 197ZM174 24L246 63V197L174 158ZM253 63L333 24V158L253 197Z" fill="#e85a41"/>:<g transform="translate(210 110) rotate(-12)">
      <circle r="97" fill="#171717"/>
      {Array.from({length:6},(_,i)=><path key={i} transform={`rotate(${i*60})`} d="M-24 -42 L48 -42 L78 -21 A81 81 0 0 0 21 -78 Z" fill="#f3efe5"/>)}
      <circle r="36" fill="#e63b26"/>
    </g>}
  </svg>;
}
