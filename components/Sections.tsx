import {href,panels,type Id} from '@/data/geometry';
import {experience,profile,skills} from '@/data/profile';
import {projects} from '@/data/projects';
import {ProjectArt} from './ProjectArt';
import {Icon} from './Marks';
import type {Publication} from './usePublication';

export const notes={
  story:['The computer lab', 'In Hetauda, I taught computer classes and helped students practise in the lab. Hearing someone describe where they got stuck changed how I ask questions about software.'],
  philosophy:['Follow a gesture', 'Put two fingers on a phone and slide them up. To understand a scroll in Barepad, follow those contacts from the Android screen to the Linux input device.'],
  teaching:['One lesson, many ways',experience[0].text],
  development:['From task to proposal',experience[1].text],
  lessons:['Listen first', 'Ask for a walk-through.'],
  experiments:['Caching posts', 'I built a FastAPI endpoint that caches posts in Redis for one minute. A second request can reuse the result without making another call to the source.'],
  exploring:['Bill Split','A JavaScript calculator for splitting a bill and tip.'],
  ambitions:['A gesture viewer','I’d like to show the path of each finger beside the events Linux receives. It would make a missed gesture easier to explain and give students a way to see input processing in action.'],
} as const;

export const references={
  languages:['Two sides',skills[0][1],'I use JavaScript for the film portfolio, Python for API experiments, Kotlin for Android and Rust for Linux.'],
  backend:['API clients',skills[1][1],'My FastAPI example shares one HTTP client across requests. The handler waits for Redis before deciding whether it needs to fetch posts.'],
  database:['Cached data',skills[2][1],'My Redis example stores a list of posts as JSON under one key. The key expires after a minute, so the next read refreshes it.'],
  tools:['Build tools',skills[4][1],'Gradle builds the Android app. Cargo builds the Linux binaries, and a systemd user service runs the daemon.'],
} as const;

export const diagrams={
  architecture:['Local connection',['Android','TLS 1.3','Linux'],'Barepad sends touch data from a paired phone straight to the Linux computer over the local network.'],
  contacts:['Touch input',['Fingers','uinput','Desktop'],'The Rust service passes contact positions to a virtual touchpad. Linux handles the gesture.'],
  showcase:['Publishing a film',['Editor','API','Portfolio'],'WordPress stores the project and its display order. React uses that order to lay out the film grid.'],
  handoff:['A sample handoff',['Case','Reviewer','Reporter'],'Example: the reviewer needs the case history. The person who filed it needs a clear update and a next step.'],
} as const;

export function Diagram({id}:{id:keyof typeof diagrams}){
  const [,labels,caption]=diagrams[id];
  const split=id==='handoff';
  return <figure className="blueprint">
    <svg viewBox="0 0 560 112" aria-hidden="true">
      <path d={split?'M72 56H202V25H385M202 56V87H385':'M72 56H488'} fill="none" stroke="currentColor" strokeWidth="2"/>
      {labels.map((label,i)=><g key={label} transform={`translate(${split&&i?400:72+208*i} ${split&&i?i===1?25:87:56})`}>
        <rect x="-70" y="-22" width="140" height="44" fill={i===1?'#ad2b18':'#20201e'}/>
        <text fill="#fff" textAnchor="middle" y="6">{label}</text>
      </g>)}
    </svg><figcaption>{caption}</figcaption>
  </figure>;
}

export function Contacts(){
  const links=[['Email',profile.email?`mailto:${profile.email}`:''],['GitHub / @bishalbaniya',profile.github],['LinkedIn',profile.linkedin],['Résumé',profile.resume]].filter(([,url])=>url);
  return <div className="addresses">{links.length?links.map(([label,url])=><a key={label} href={url} download={label==='Résumé'}>{label==='Email'?profile.email:label}<Icon name="arrow"/></a>):<p>Contact details not yet published.</p>}</div>;
}

export function Section({id,book}:{id:Id;book:Publication}){
  const {name,number,parent,format}=panels[id];
  const link=(to:Id,text:string)=><a className="turn" href={href(to)} onClick={e=>{if(!e.metaKey&&!e.ctrlKey){e.preventDefault();book.go(to)}}}>{text}<Icon name="arrow"/></a>;
  const project=projects.find(p=>p.id===id||p.detail===id);
  const heading=(text:string)=><h2>{text}<span>.</span></h2>;
  let body:React.ReactNode, next:React.ReactNode;
  if(Object.hasOwn(notes,id)){
    const [title,text]=notes[id as keyof typeof notes];
    body=<>{heading(title)}<p>{text}</p></>;
    if(id==='experiments'||id==='exploring'){
      const repo=id==='experiments'?'Redis':'Bill-Split';
      next=<a className="turn" href={profile.github+'/'+repo}>Source<Icon name="arrow"/></a>;
    }
  }else if(Object.hasOwn(references,id)){
    const [title,tools,text]=references[id as keyof typeof references];
    body=<>{heading(title)}<ul>{tools.split(', ').map(tool=><li key={tool}>{tool}</li>)}</ul><p>{text}</p></>;
  }else if(Object.hasOwn(diagrams,id)){
    const key=id as keyof typeof diagrams;
    body=<>{heading(diagrams[key][0])}<Diagram id={key}/></>;
  }else if(project){
    const p=project;
    if(id===p.id){
      body=<>{heading(p.title)}<ProjectArt project={p}/><small>{p.category}</small><p>{p.summary}</p><small>{p.label}</small><p className="tech">{p.stack}</p>{p.id==='barepad'&&<a className="inline-flex items-center gap-2 underline" href={profile.github+'/barepad'}>Android source<Icon name="arrow"/></a>}</>;
      next=link(p.detail,p.id==='grievances'?'Case review':'How it works');
    }else{
      body=<>{heading(name)}<small>Problem</small><p>{p.problem}</p><small>{p.id==='grievances'?'My role':'Implementation'}</small><p>{p.solution}</p>
        <div className="flow">{p.flow.map(step=><span key={step}>{step}</span>)}</div>
        <code>{p.example}</code><p>{p.model}</p><small>Detail</small><p>{p.decision}</p></>;
      next=p.url?<a className="turn" href={p.url}>Linux source<Icon name="arrow"/></a>:link('work','Selected work');
    }
  }else switch(id){
    case 'about':body=<><h2>{profile.intro}</h2>{profile.letter.map(line=><p key={line}>{line}</p>)}<blockquote>“What does the person on the other side need to see?”</blockquote></>;next=link('experience','Experience');break;
    case 'experience':body=<>{heading('Experience')}<ol>{experience.map(job=><li key={job.place}><small>{job.context}</small><h3>{job.place}</h3><strong>{job.role}</strong></li>)}</ol></>;next=link('skills','Technical index');break;
    case 'skills':body=<>{heading('Technical index')}<dl>{skills.map(([title,tools],i)=><div key={title}><dt><small>0{i+1}</small>{title}</dt><dd>{tools}</dd></div>)}</dl></>;next=link('work','Selected work');break;
    case 'work':body=<>{heading('Selected work')}<div className="works">{projects.map(p=><a key={p.id} href={href(p.id)} onClick={e=>{if(e.metaKey||e.ctrlKey)return;e.preventDefault();book.go(p.id)}}><ProjectArt project={p}/><div><small>{p.category}</small><h3>{p.title}</h3></div><Icon name="arrow" size={23}/></a>)}</div></>;next=link(projects[0].id,'First project');break;
    case 'contact':body=<>{heading('Let’s talk')}<p>{profile.invitation}</p><Contacts/><div className="signature">Bishal Baniya</div></>;next=<button className="turn" onClick={()=>window.print()}>Print portfolio <Icon name="unfold"/></button>;break;
  }
  return <div className={`page ${id} format-${format} ${project?project.id===id?'project':'detail':''}`}>
    <div className="mast flex items-center justify-between"><span>{number} / {name}</span><button aria-label={`Fold ${name}`} onClick={()=>book.fold(id)}><Icon name="close"/></button></div>
    <div className="copy">{body}</div>
    {format!=='triangle'&&<div className="footline flex items-center justify-between">{parent&&link(parent,panels[parent].name)}{next}</div>}
  </div>;
}
