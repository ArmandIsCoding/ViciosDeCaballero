import rss from '@astrojs/rss';
import { posts,url } from '../blog';
import { name,tagline } from '../editorial';
export async function GET({site}) {
  return rss({
    site: new URL(url(),site), title: name, description: tagline,
    items: (await posts()).map(({id,data})=>({
      title:data.title, description:data.description, pubDate:new Date(data.date),
      link:id+'/', categories:[data.section]
    }))
  });
}
