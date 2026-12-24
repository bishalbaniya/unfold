import {experience,profile,skills} from '@/data/profile';
import {projects} from '@/data/projects';
import {Contacts,Diagram,diagrams,notes,references} from './Sections';
import {ProjectArt} from './ProjectArt';

function Head({page}:{page:number}){
  return <header><b>UNFOLD.</b><span>{profile.name} / Portfolio</span>Vol. 01 &nbsp; — &nbsp; 0{page}</header>;
}
export function Edition(){
  return <article className="edition">
    <section><Head page={1}/>
      <div className="print-intro"><h2>Bishal<br/>Baniya<span>.</span></h2><div className="crane"/></div>
      <p className="lead">{profile.description}</p>
      <h3>Experience</h3>
      {experience.map(job=><div key={job.place} className="job"><div><h4>{job.place}</h4><small>{job.context}</small></div><div><strong>{job.role}</strong><p>{job.text}</p></div></div>)}
      <h3>Technical index</h3>
      <dl>{skills.map(([name,list])=><div key={name}><dt>{name}</dt><dd>{list}</dd></div>)}</dl>
    </section>
    <section><Head page={2}/><h2>Field notes<span>.</span></h2>
      <div className="print-notes">
        {[notes.story,notes.philosophy,notes.lessons,notes.experiments,notes.exploring,notes.ambitions].map(([title,text])=><div key={title}><h4>{title}</h4><p>{text}</p></div>)}
      </div>
      <h3>Engineering practice</h3>
      <div className="print-notes">{Object.values(references).map(([title,tools,text])=><div key={title}><h4>{title}</h4><p>{text}</p><small>{tools}</small></div>)}</div>
    </section>
    <section><Head page={3}/><h2>Selected work<span>.</span></h2>
      {projects.map(p=><div className="print-project" key={p.id}><div><ProjectArt project={p}/><small>{p.category}</small></div><div><h4>{p.title}</h4><p>{p.summary}</p><p><b>{p.id==='grievances'?'My role.':'Implementation.'}</b> {p.solution}</p><small>{p.stack}</small>{p.url&&<a href={p.url}>{p.url.replace('https://','')}</a>}</div></div>)}
    </section>
    <section><Head page={4}/><h2>System sketches<span>.</span></h2>
      <p>Publishing a film, reviewing a grievance and sending touch input to Linux.</p>
      {(['architecture','showcase','handoff','contacts'] as const).map((id,i)=><div className="print-diagram" key={id}>
        <div><h4>{diagrams[id][0]}</h4>{i>0&&<small>{projects[i-1].example}</small>}</div><Diagram id={id}/>
      </div>)}
      <h3>Let’s talk.</h3><p>{profile.invitation}</p><Contacts/>
    </section>
  </article>;
}
