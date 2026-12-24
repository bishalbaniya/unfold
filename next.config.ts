import { networkInterfaces } from 'node:os';
import type { NextConfig } from 'next';

const lanAddresses = Object.values(networkInterfaces())
  .flatMap(addresses => addresses ?? [])
  .filter(address => address.family === 'IPv4' && !address.internal)
  .map(address => address.address);

const config: NextConfig = {
  allowedDevOrigins: lanAddresses,
  async redirects(){
    return [
      ...['commerce','checkout','schema','bookings','scheduling','availability','split','tips','shares','redis','caching','expiry'].map(slug=>({
        source:'/'+slug,destination:'/work',permanent:false,
      })),
      {source:'/routing',destination:'/workflow',permanent:false},
      {source:'/visibility',destination:'/handoff',permanent:false},
    ];
  },
  devIndicators: false,
  turbopack: { root: process.cwd() },
  outputFileTracingRoot: process.cwd(),
};
export default config;
