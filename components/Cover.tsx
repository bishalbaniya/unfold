import {profile} from '@/data/profile';
import '../styles/cover.css';

export default function Cover() {
  return <div className="cover folded-cover">
    <div className="mast flex items-center justify-between">Portfolio <span>Bishal Baniya</span>
    </div>
    <h1>BISHAL<br/>BANIYA<span>.</span></h1>
    <p className="title">{profile.title}</p>

    <p className="sr-only">{profile.description}</p>
    <div className="crease"/>
    <div className="crane" role="img" aria-label="A crane folded from vermilion paper"/>
  </div>;
}
