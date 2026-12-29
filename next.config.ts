import { networkInterfaces } from 'node:os';
import type { NextConfig } from 'next';
import {href,ids} from './data/geometry';

const lanAddresses = Object.values(networkInterfaces())
  .flatMap(addresses => addresses ?? [])
  .filter(address => address.family === 'IPv4' && !address.internal)
  .map(address => address.address);

const config: NextConfig = {
  allowedDevOrigins: lanAddresses,
  async redirects(){
    return [
      ...ids.map(id=>({source:id==='cover'?'/':'/'+id,destination:href(id),permanent:true})),
      {source:'/projects',destination:href('work'),permanent:true},
      ...ids.filter(id=>href(id).startsWith('/portfolio/projects/')).map(id=>({
        source:'/projects/'+id,destination:href(id),permanent:true,
      })),
      ...['commerce','checkout','schema','bookings','scheduling','availability','split','cache','tips','shares','redis','caching','expiry'].map(slug=>({
        source:'/'+slug,destination:href('work'),permanent:false,
      })),
      ...['story', 'philosophy', 'teaching', 'development', 'lessons'].map(slug=>({source:'/'+slug,destination:href('about'),permanent:false})),
      ...['languages', 'database', 'architecture', 'tools'].map(slug=>({source:'/'+slug,destination:href('skills'),permanent:false})),
      ...['publishing', 'showcase', 'workflow', 'handoff', 'gestures', 'contacts', 'experiments', 'exploring', 'ambitions', 'routing', 'visibility'].map(slug=>({source:'/'+slug,destination:href('work'),permanent:false})),
    ];
  },
  devIndicators: false,
  turbopack: { root: process.cwd() },
  outputFileTracingRoot: process.cwd(),
};
export default config;
