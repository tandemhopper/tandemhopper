import StoriesArchive,{archiveMetadata} from '../../components/StoriesArchive'

// Search and pagination stay server-rendered, with the original canonical URLs.
export const revalidate = 300
export async function generateMetadata({searchParams}){
  return archiveMetadata(await searchParams)
}
export default async function Stories({searchParams}){
  return <StoriesArchive query={await searchParams}/>
}
