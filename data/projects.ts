import {profile} from './profile';

export type Project = {
  id:string; title:string; stack:string; summary:string; solution:string;
  repos:[string,string][];
};

export const projects:Project[]=[
  {id:'baresto',title:'Baresto',stack:'Elysia · PostgreSQL · React Native',
   summary:'A restaurant management platform for staff, owners and platform operators.',
   solution:'Staff work from a phone or the web. Owners manage dining rooms, tables and menus. A separate console handles restaurant accounts. All three clients share one API.',
   repos:[['Backend','restaurant-backend'],['Staff web','restaurant-web'],['Admin','restaurant-admin'],['Mobile','restaurant-mobile']]},
  {id:'barepad',title:'Barepad',stack:'Rust · Kotlin · Linux',
   summary:'A wireless touchpad that turns an Android phone into a Linux input device.',
   solution:'The phone sends up to five touch points over an encrypted connection. A Rust service creates a virtual input device so Linux can interpret gestures.',
   repos:[['Android','barepad'],['Linux','touhpad_mini_linux']]},
  {id:'cinematography',title:'Cinematography',stack:'React · WordPress · PHP',
   summary:'A film portfolio with a publishing workflow for the production team.',
   solution:'I connected React to WordPress so editors can publish films, change their order and update crew profiles without a code change.',
   repos:[['Repository','cinematography']]},
  {id:'bloom',title:'Bloom by Bitisha',stack:'React · Supabase · Cloudinary',
   summary:'A storefront for handmade flowers and accessories.',
   solution:'I paired a single-page catalog with an owner dashboard. Supabase handles product data and sign-in, while Cloudinary stores the photographs.',
   repos:[['Repository','Bloom-By-Bitisha']]},
  {id:'literary',title:'Bikash Baniya',stack:'Next.js · TypeScript · Supabase',
   summary:'A personal archive of poems, recitations, photographs and notes.',
   solution:'The author can publish new writing and recordings from the editor. A city setting lets the site reflect local light and weather.',
   repos:[['Repository','bikash-baniya-portfolio']]},
  {id:'unfold',title:'Unfold',stack:'Next.js · Motion · TypeScript',
   summary:'This portfolio is a single sheet of paper that opens in four directions.',
   solution:'Each page has a URL and a hinge. The layout uses those relationships to place pages, animate the folds and restore the reading position from browser history.',
   repos:[['Repository','unfold']]},
];

export const repoUrl=(name:string)=>profile.github+'/'+name;

export const projectLists = Array.from({length:Math.ceil(projects.length/3)},(_,index)=>({
  id:index===0?'work':index===1?'more':`more-${index+1}`,
  items:projects.slice(index*3,index*3+3),
}));
