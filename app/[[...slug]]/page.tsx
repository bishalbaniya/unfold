import {notFound} from 'next/navigation';
import {ids,panels,type Id} from '@/data/geometry';
import {profile} from '@/data/profile';
import Publication from '@/components/Publication';

type Props={params:Promise<{slug?:string[]}>};
export function generateStaticParams(){return ids.map(id=>({slug:id==='cover'?[]:[id]}))}
export const dynamicParams=false;
async function pageId({params}:Props){
  const {slug}=await params;
  const id=(slug?.join('/')||'cover') as Id;
  if(!ids.includes(id))notFound();return id;
}
export async function generateMetadata(props:Props){
  const id=await pageId(props);
  const title=`${id==='cover'?'UNFOLD.':panels[id].name} — ${profile.name}, ${profile.title}`;
  const description=profile.description;
  return {title,description,openGraph:{title,description,type:'website'}};
}
export default async function Page(props:Props){return <Publication start={await pageId(props)}/>}
