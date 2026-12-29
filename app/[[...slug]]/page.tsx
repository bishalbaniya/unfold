import {notFound} from 'next/navigation';
import {href,ids,pageAtPath,panels} from '@/data/geometry';
import {profile} from '@/data/profile';
import Publication from '@/components/Publication';

type Props={params:Promise<{slug?:string[]}>};
export function generateStaticParams(){return ids.map(id=>({slug:href(id).slice(1).split('/')}))}
export const dynamicParams=false;
async function pageId({params}:Props){
  const {slug}=await params;
  const id=pageAtPath('/'+(slug??[]).join('/'));
  if(!id)notFound();
  return id;
}
export async function generateMetadata(props:Props){
  const id=await pageId(props);
  const title=`${id==='cover'?'UNFOLD.':panels[id].name} — ${profile.name}, ${profile.title}`;
  const description=profile.description;
  return {title,description,openGraph:{title,description,type:'website'}};
}
export default async function Page(props:Props){return <Publication start={await pageId(props)}/>}
