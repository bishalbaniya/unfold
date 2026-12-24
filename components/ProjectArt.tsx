import type {Project} from '@/data/projects';

export function ProjectArt({project:p}:{project:Project}){
  const barepad=p.id==='barepad';
  return <svg viewBox="0 0 420 220" aria-hidden className="plate">
    <rect width="420" height="220" fill={barepad?'#dad7cd':p.id==='cinematography'?'#e63b26':'#22211f'}/>
    <g stroke={p.id==='grievances'?'#676559':'#191815'} fill="none" opacity=".35" strokeDasharray="3 4">
      <path d="M0 110H420M210 0V220M0 5 420 215M0 215 420 5"/>
    </g>
    {barepad?Array.from({length:9},(_,i)=>{
      const a=i%3,b=Math.floor(i/3),red=i===4;
      return <g key={i} transform={`translate(${210+(a-b)*46} ${29+(a+b)*23-(red?39:0)})`}>
        <path fill={red?'#ff5335':'#fffdf6'} d="m0 0 44 22-44 22-44-22Z"/>
        <path fill={red?'#e63b26':'#69675f'} d="m-44 22 44 22v44l-44-22Z"/>
        <path fill={red?'#a32310':'#171717'} d="m44 22-44 22v44l44-22Z"/>
      </g>;
    }):p.id==='grievances'?Array.from({length:6},(_,i)=><g key={i} transform={`translate(210 110) rotate(${i*60})`}>
      <path d="M0 0h55l30-18" stroke="#f2f0e9" strokeWidth="2" fill="none"/><circle cx="85" cy="-18" r="14" fill={i%2?'#e63b26':'#f2f0e9'}/><rect x="-22" y="-22" width="44" height="44" fill="#e63b26"/>
    </g>):<g transform="translate(210 110) rotate(-12)">
      <circle r="97" fill="#171717"/>
      {Array.from({length:6},(_,i)=><path key={i} transform={`rotate(${i*60})`} d="M-24 -42 L48 -42 L78 -21 A81 81 0 0 0 21 -78 Z" fill="#f3efe5"/>)}
      <circle r="36" fill="#e63b26"/>
    </g>}
  </svg>;
}
