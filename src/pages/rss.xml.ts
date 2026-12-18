import rss from '@astrojs/rss';
import { posts,url } from '../blog';
export async function GET({site}) {
  return rss({site:new URL(url(),site),title:'Vicios de Caballero',description:'Una colección de placeres innecesarios.',
    items:(await posts()).map(({id,data})=>({title:data.title,description:data.description,pubDate:new Date(data.date),link:id+'/'}))});
}
