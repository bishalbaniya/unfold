'use client';
import {Database,Devices,TerminalWindow,MapPin,FileText,Key,Receipt,ArrowDown,ArrowUp,ArrowUpRight,ArrowLeft,ArrowRight} from '@phosphor-icons/react';
import {panels,type Id} from '@/data/geometry';
import {experience,profile,disciplines,contributions,contributionGroups} from '@/data/profile';
import {projectLists,projects,repoUrl} from '@/data/projects';
import {ProjectArt} from './ProjectArt';
import {Icon} from './Marks';
import type {Publication} from './usePublication';

export function Contacts(){
  const links=[
    ['GitHub',profile.github],['Instagram',profile.instagram],
    ['LinkedIn',profile.linkedin],['X',profile.x],
  ];
  return <div className="socials">
    {profile.email&&<a className="email" href={'mailto:'+profile.email}>{profile.email}</a>}
    {links.map(([label,url])=>url
      ? <a key={label} href={url} target="_blank" rel="noreferrer">{label} ↗</a>
      : <span key={label} title="Profile coming soon">{label}<span className="sr-only"> coming soon</span></span>)}
  </div>;
}

export function Section({id,book}:{id:Exclude<Id,'cover'>;book:Publication}){
  const {name}=panels[id];
  const index=projectLists.findIndex(list=>list.id===id);
  const list=projectLists[index];
  const more=list && projectLists[index+1];
  const project=projects.find(p=>p.id===id);
  const discipline=disciplines.find(d=>d.id===id);
  const contribution=contributions.find(c=>c.id===id);
  const section=project||index>0?'Projects':contribution?'Contributions':discipline?'Skills':
    id==='experience'?'About':'Portfolio';
  const example=projects.find(p=>p.id===discipline?.project);
  const headings:Record<string,string>={about:'About me',experience:'Experience',skills:'Skills',contributions:'Contributions',contact:'Contact'};
  const title=project?.title??(list?'Projects':headings[id]??name);
  return <div style={{zoom:book.mobile?undefined:panels[id].scale}} className={`page ${project?"project":discipline?"discipline":contribution?"contribution":id}`}>
    <div className="mast flex items-center justify-between">
      <span>{section} / {name}</span>
      <button aria-label={'Fold '+name} onClick={()=>book.fold(id)}><Icon name="close"/></button>
    </div>
    <div className="copy">
      <h2>{title}<span>.</span></h2>
      {id==='about'&&<>
        <p className="intro">I’m Bishal, a software developer with a focus on backend engineering.</p>
        <p>I like working on the rules behind everyday actions. When can a buyer leave a review? What happens if two people book the same time slot? Those questions shape the APIs I build.</p>
        <p>I also build tools for problems closer to home. Barepad started with a spare Android phone and a Linux desktop that needed a touchpad.</p>
        <button className="inline-link" onClick={()=>book.browse('contributions')}>Contributions <ArrowUp/></button>
      </>}
      {id==='experience'&&experience.map(job=><div className="job-row" key={job.place}>
        <small>{job.context}</small><h3>{job.role}</h3><strong>{job.place}</strong><p>{job.text}</p>
      </div>)}
      {id==='skills'&&disciplines.map((d,i)=>{
        const Symbol=[Database,Devices,TerminalWindow,MapPin,FileText,Key,Receipt,ArrowUp][i];
        return <button key={d.id} className="skill-row grid w-full grid-cols-[auto_1fr_auto] items-center gap-5 text-left" onClick={()=>book.browse(d.id)}>
          <Symbol size={36} weight="duotone"/><span>{d.title}<small>{d.subtitle}</small></span><ArrowUpRight size={22}/>
        </button>;
      })}
      {discipline&&<>
        <dl>{discipline.rows.map(([area,tools])=><div key={area}><dt>{area}</dt><dd>{tools}</dd></div>)}</dl>
        {example&&<div className="example">
          <button className="flex w-full items-center justify-between" onClick={()=>book.browse(example.id)}>
            <small>{example.title}</small><ArrowUpRight size={18}/>
          </button>
          <h3>{discipline.question}</h3><p>{discipline.text}</p>
        </div>}
      </>}
      {id==='contributions'&&contributionGroups.map(group=><div className="group-list" key={group}>
        <small>{group==='Work'?'Work':'Personal collaborations'}</small>
        {contributions.filter(item=>item.group===group).map(item=><button className="contrib-row flex w-full items-center gap-4 text-left" key={item.id} onClick={()=>book.browse(item.id)}>
          {group==='Personal'&&<ArrowLeft/>}
          <span className="grow">{item.title}<small>{item.area}</small></span>
          {group==='Work'&&<ArrowRight/>}
        </button>)}
      </div>)}
      {contribution&&<>
        <small>{contribution.area}</small>
        <p className="lead-copy">{contribution.text}</p>
        {contribution.paragraphs?.map(paragraph=><p key={paragraph}>{paragraph}</p>)}
        {contribution.details&&<div className="case-notes">
          {contribution.details.map(([label,detail],i)=>{
            const Glyph=id==='finance'?(i?Key:Receipt):(i?FileText:MapPin);
            return <div key={label}>
              {(id==='finance'||id==='grievances')&&<Glyph size={26} weight="duotone" aria-hidden/>}
              <h3>{label}</h3><p>{detail}</p>
            </div>;
          })}
        </div>}
        {contribution.url&&<a className="inline-link" href={contribution.url} target="_blank" rel="noreferrer">{contribution.label}<ArrowUpRight/></a>}
      </>}
      {list?.items.map(p=><button className="project-row" key={p.id} onClick={()=>book.browse(p.id)}>
        <ProjectArt project={p}/><span>{p.title}<small>{p.stack}</small></span>{panels[p.id].direction==='down'?<ArrowDown/>:<Icon name="arrow"/>}
      </button>)}
      {more&&<button className="archive-link" onClick={()=>book.browse(more.id)}>View more <Icon name="arrow"/></button>}
      {project&&<>
        <ProjectArt project={project}/><small>{project.stack}</small>
        <p>{project.summary}</p><p>{project.solution}</p>
        <div className="repos flex flex-wrap gap-x-4 gap-y-2">{project.repos.map(([label,repo])=>
          <a className="inline-link" key={repo} href={repoUrl(repo)} target="_blank" rel="noreferrer">{label}<ArrowUpRight/></a>)}</div>
      </>}
      {id==='contact'&&<>
        <img className="portrait" src="/bishal.webp" srcSet="/bishal-small.webp 480w, /bishal.webp 1050w" sizes="(max-width: 500px) 88vw, 428px" decoding="async" alt="Bishal Baniya" width="1050" height="700"/>
        <h3>{profile.name}</h3>
        <p>For project enquiries and collaboration</p>
        <Contacts/>
      </>}
    </div>
  </div>;
}
