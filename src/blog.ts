import {getCollection} from 'astro:content';
export const url = (path='') => import.meta.env.BASE_URL.replace(/\/$/,'')+'/'+path;
export const sections = {
  relojeria:'Relojería', escritura:'Escritura', objetos:'Objetos de deseo',
  'el-buen-beber':'El buen beber', meditaciones:'Meditaciones'
};
export const posts = async () => (await getCollection('posts', p => !p.data.draft))
  .sort((a,b)=>b.data.date.localeCompare(a.data.date));
export const fecha = (s:string) => new Date(s+'T12:00Z').toLocaleDateString('es-AR',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
export const plainText = (body = '') => body.replace(/<[^>]*>/g,' ').replace(/\]\([^)]+\)/g,' ').replace(/[\[*_]/g,'');
export const minutes = (body?:string) => Math.max(1, Math.ceil(plainText(body).trim().split(/\s+/).length / 220));
