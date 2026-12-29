import {memo} from 'react';
import {experience,profile,skills,contributions} from '@/data/profile';
import {projects,repoUrl} from '@/data/projects';
import {Contacts} from './Sections';


function Head(){
  return <header><b>UNFOLD.</b><span>{profile.name} / Portfolio</span></header>;
}
export const Edition=memo(function Edition(){
  return <article className="edition">
    <section><Head/>
      <div className="print-intro"><h2>Bishal<br/>Baniya<span>.</span></h2><div className="crane"/></div>
      <p className="lead">{profile.description}</p>
      <h3>Experience</h3>
      {experience.map(job=><div key={job.place} className="job"><div><h4>{job.place}</h4><small>{job.context}</small></div><div><strong>{job.role}</strong><p>{job.text}</p></div></div>)}
      <h3>Technical index</h3>
      <dl>{skills.map(([name,list])=><div key={name}><dt>{name}</dt><dd>{list}</dd></div>)}</dl>
    </section>
    <section><Head/><h2>Projects<span>.</span></h2>
      {projects.map(p=><div className="job" key={p.id}><div><h4>{p.title}</h4><small>{p.stack}</small></div><div><p>{p.summary} {p.solution}</p>{p.repos.map(([label,repo])=><a className="mr-3 underline" key={repo} href={repoUrl(repo)}>{label}</a>)}</div></div>)}
    </section>
    <section><Head/><h2>Contributions<span>.</span></h2>
      {contributions.map(item=><div key={item.id} className="job"><div><h4>{item.title}</h4></div><div><p>{item.text}</p>{item.paragraphs?.map(paragraph=><p key={paragraph}>{paragraph}</p>)}{item.url&&<a href={item.url}>{item.label}</a>}</div></div>)}
      <h3>Contact</h3><Contacts/>
    </section>
  </article>;
});
