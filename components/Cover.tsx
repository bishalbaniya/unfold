import { Icon } from './Marks';
import {profile} from '@/data/profile';
import '../styles/cover.css';

export default function Cover({unfold}:{unfold:()=>void}) {
  return <div className="cover folded-cover">
    <div className="mast flex items-center justify-between">Portfolio / Vol. 01
      <svg width="76" height="20" viewBox="0 0 76 20" aria-hidden>
        {[0,3,6,8,11,17,19,24,27,32,36,38,41,47,49,52,56,60,62,65,69,74].map((x,i)=><rect key={x} x={x} width={[2,1,1,2,4,1,3][i%7]} height="20"/>)}</svg>
    </div>
    <h1>BISHAL<br/>BANIYA<span>.</span></h1>
    <p className="title">{profile.title}</p>
    <p className="specialty">{profile.specialty}</p>
    <p className="sr-only">{profile.description}</p>
    <div className="crease"/>
    <div className="crane" role="img" aria-label="A crane folded from vermilion paper"/>
    <div className="footline flex justify-between items-center">
      <button onClick={unfold} className="flex items-center gap-3"><Icon name="expand" size={17}/>Unfold me</button>
      <span>01</span>
    </div>
    <div className="dog-ear"/>
  </div>;
}
