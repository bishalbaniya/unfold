export const profile = {
  name:'Bishal Baniya',title:'Software Developer',
  description:'Bishal Baniya is a software developer working across web, mobile and Linux. His projects include Baresto, a restaurant management platform, and Barepad, a wireless touchpad for Linux.',
  email:'bishal075baniya@gmail.com',github:'https://github.com/bishalbaniya',
  instagram:'https://www.instagram.com/bishalbaniya03/',linkedin:'https://www.linkedin.com/in/bishalbaniya07/',x:'https://x.com/bishal_baniya_',
};

export const experience=[
  {place:'Hashtag Web Solutions Pvt. Ltd.',context:'June 2026 – Present',role:'Software Developer',text:'My work spans marketplace search, service bookings and seller reporting. I also built authentication and profile APIs for a period tracking app.'},
  {place:'Real Unique Computer Institute Pvt. Ltd.',context:'2022 – 2024 · Hetauda',role:'Computer Teacher & Lab Assistant',text:'I taught computer classes for two years and helped students practise what they learned in the lab.'},
];

export const disciplines=[
  {id:'backend',title:'Backend',subtitle:'APIs and data',project:'baresto',question:'What if two managers move the same table?',text:'Each floor plan edit includes the revision the manager saw. The API checks it before saving, so an older screen can’t silently overwrite a newer layout.',
    rows:[['Services','TypeScript, Bun, Elysia, Python, FastAPI'],['Storage','PostgreSQL, Drizzle ORM, Redis'],['Delivery','Docker, Git, OpenAPI']]},
  {id:'interfaces',title:'Interfaces',subtitle:'Web and mobile',project:'bloom',question:'How does a new bouquet reach the shop?',text:'The owner adds a photo and product details in the dashboard. The storefront reads that same catalog, so publishing a piece takes one edit.',
    rows:[['Web','React, Next.js, Vite, Tailwind CSS'],['Mobile','React Native, Expo, Kotlin'],['Publishing','WordPress, PHP, Supabase, Cloudinary']]},
  {id:'systems',title:'Systems',subtitle:'Linux and input devices',project:'barepad',question:'Who decides what a two-finger swipe does?',text:'The phone sends finger positions. My Rust service passes them to Linux as touchpad input, so the desktop’s own scrolling preferences still apply.',
    rows:[['Languages','Rust, Kotlin, Python'],['Linux','uinput, libinput, systemd'],['Build tools','Cargo, Gradle, Git']]},
];
export const skills=disciplines.map(d=>[d.title,d.rows.map(r=>r[1]).join(', ')]);

export const contributionGroups=['Work','Personal'] as const;

export const contributions=[
  {id:'marketplace',group:'Work',title:'E-commerce',area:'Marketplace backend',
    text:'Built business onboarding and approvals for stores and service providers, with seller permissions based on approved profiles.',
    paragraphs:[
      'Added product and seller search with rating filters and automatic index updates. Built booking slots from provider availability and validated booking changes for both parties.',
      'Used Redis to cache carts, wishlists and inventory, with invalidation after stock and order changes. Added daily sales reporting in Nepal time with recovery for missed runs, and limited reviews to one per delivered purchase.',
    ]},
  {id:'health',group:'Work',title:'Period tracking',area:'Accounts and API documentation',
    text:'I built the email sign-in and profile endpoints and set up the PostgreSQL database and Docker environment.',
    details:[['API reference','I wrote the OpenAPI specification and connected it to Scalar so developers can inspect request fields and try the endpoints.']],
    url:'https://github.com/hashtagwebnepal/pt0',label:'Public repository'},
  {id:'grievances',group:'Personal',title:'MeroSamasya',area:'Government grievance management',
    text:'I worked on the backend and admin portal where staff review complaints from residents.',
    details:[['Find a report','I mapped active complaints and added ranking so staff can see where reports cluster and which have the most votes.'],
      ['Review evidence','I added attachment previews inside the report and let reviewers sort and filter identity checks by submission date.']],
    url:'https://github.com/Sameer292/MeroSamasya_BE',label:'Public backend'},
  {id:'finance',group:'Personal',title:'Finance tracker',area:'Transactions and authentication',
    text:'I added the API for listing transactions by category and worked on access tokens and session renewal.',
    details:[['Transaction history','I separated an empty category from a missing one, added response models and updated amounts to support decimals.'],
      ['Sessions','I implemented access and refresh tokens, defined the refresh response and handled failed user lookups.']],
    url:'https://github.com/Sameer292/Finance-tracker',label:'Public repository'},
];
