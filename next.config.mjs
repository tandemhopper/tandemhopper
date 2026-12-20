/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { unoptimized: true },
  trailingSlash: false,
  async rewrites() {
    // Only the four common archive entry pages are rewritten. Search and
    // pagination still reach the original dynamic route, preserving SEO and URLs.
    const noSearchOrPage = [{type:'query',key:'q'},{type:'query',key:'page'}];
    return {beforeFiles:[
      {source:'/geschichten',missing:[{type:'query',key:'filter'},...noSearchOrPage],destination:'/geschichten/archiv/alle'},
      ...['spielbericht','fankultur','reisen'].map(filter=>({source:'/geschichten',has:[{type:'query',key:'filter',value:filter}],missing:noSearchOrPage,destination:'/geschichten/archiv/'+filter})),
    ],afterFiles:[],fallback:[]};
  },
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'www.tandemhopper.de'
          }
        ],
        destination: 'https://tandemhopper.de/:path*',
        permanent: true
      },
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'tandemhopper.vercel.app'
          }
        ],
        destination: 'https://tandemhopper.de/:path*',
        permanent: true
      }
    ];
  }
};
export default nextConfig;
