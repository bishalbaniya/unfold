import {profile} from './profile';

export type Project = {
  id:'barepad'|'grievances'|'cinematography';detail:'gestures'|'workflow'|'publishing';
  title:string;category:string;summary:string;label:string;stack:string;problem:string;solution:string;
  flow:string[];example:string;model:string;decision:string;url?:string;
};

export const projects:Project[]=[
  {id:'cinematography',detail:'publishing',title:'Cinematography',category:'Web / Private project',
   summary:'A film portfolio that brings projects, crew profiles and production services together. Visitors can browse the work and open a case study for a closer look.',
   label:'Built with',stack:'React · Vite · WordPress · PHP',
   problem:'A production team needs to publish its next film without rebuilding the portfolio around it.',
   solution:'I connected a React frontend to WordPress. The site loads projects, people, services and posts from the CMS.',
   flow:['WordPress','API','React'],example:'Project grid → Case study',
   model:'The grid gives visitors a way to scan the work. Each project opens on its own page with room for the story behind the film.',
   decision:'Editors control the order of projects, so the first film visitors see can change without a code edit.'},
  {id:'grievances',detail:'workflow',title:'Grievance management',category:'Team / Backend & admin panel',
   summary:'Our team worked on a system for reporting and reviewing grievances. My focus was the software behind the review process and the screens staff use to work through a case.',
   label:'My contribution',stack:'Backend development and admin panel',
   problem:'After submitting a complaint, a person needs to know whether it was received and who will follow up.',
   solution:'I worked primarily on the backend and the admin panel, connecting the way the system handles a grievance with what staff see when they review it.',
   flow:['Report','Review','Reply'],example:'Example · A delayed response',
   model:'If a case changes hands, what should the person waiting for a reply see?',
   decision:'A useful update would name the next step and when to expect it. Internal review notes can stay with the team.'},
  {id:'barepad',label:'Built with',detail:'gestures',title:'Barepad',category:'Android + Linux / Dec 2026',
   summary:'Use an Android phone as a wireless touchpad for a Linux desktop. Move the pointer, drag a window or scroll with two fingers.',
   stack:'Kotlin · Rust · TLS 1.3 · Linux uinput',
   problem:'A mouse sends one pointer position. A touchpad has to tell the desktop where several fingers are moving at once.',
   solution:'The Android app sends snapshots of up to five contacts over a local encrypted connection. The Rust service creates a virtual input device.',
   flow:['Android','Rust','Linux'],example:'uinput → libinput',
   model:'In native mode, Linux reads the contacts as touchpad input. The desktop decides what a gesture means.',
   decision:'A second mode translates touches into mouse events, including dragging and two-axis scrolling.',
   url:profile.github+'/touhpad_mini_linux'},
];
