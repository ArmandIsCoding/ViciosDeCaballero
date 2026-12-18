import {readdirSync,readFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
const base=process.env.BASE_PATH||'/ViciosDeCaballero/';
const files=readdirSync('dist',{recursive:true}).filter(x=>x.endsWith('.html'));
for (const file of files) {
  const html=readFileSync('dist/'+file,'utf8');
  for (const [,path] of html.matchAll(/(?:src|href)="(\/[^"]*)"/g)) {
    assert(path.startsWith(base),path);
    assert(existsSync('dist/'+path.slice(base.length)+(path.endsWith('/')?'index.html':'')),file+' → '+path);
  }
}
const feed=readFileSync('dist/rss.xml','utf8');
for(const [,link] of feed.matchAll(/<link>(.*?)<\/link>/g)){
 const path=new URL(link).pathname;
 assert(path.startsWith(base)&&files.includes(path.slice(base.length)+'index.html'),link);
}
console.log(files.length+' páginas y RSS verificados.');
