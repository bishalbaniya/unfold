import {headers} from 'next/headers';
import {ids,href} from '@/data/geometry';
export default async function sitemap(){
  const h=await headers();
  const host=h.get('host');
  const base=process.env.SITE_URL||`${h.get('x-forwarded-proto')||'http'}://${host}`;
  return ids.map(id=>({url:new URL(href(id),base).href}));
}
