import StoriesArchive,{archiveMetadata} from '../../../../components/StoriesArchive'

// The four common archive landing pages are finite, public, and cacheable.
// The rewrite preserves /geschichten and /geschichten?filter=... externally.
export const revalidate=300
export const dynamicParams=false
export function generateStaticParams(){
  return ['alle','spielbericht','fankultur','reisen'].map(view=>({view}))
}
const filterFor=view=>view==='alle'?'':view
export async function generateMetadata({params}){
  const {view}=await params
  return archiveMetadata({filter:filterFor(view)})
}
export default async function CachedArchive({params}){
  const {view}=await params
  return <StoriesArchive query={{filter:filterFor(view)}}/>
}
