import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { posts } from '../../blog';

export async function getStaticPaths() {
  return (await posts()).map(({ id, data }) => ({
    params: { id }, props: { image: data.image }
  }));
}

export const GET: APIRoute = async ({ props }) => {
  const bytes = await sharp('public/img/' + props.image)
    .rotate().resize({ width: 768, withoutEnlargement: true })
    .webp({ quality: 84 }).toBuffer();
  return new Response(new Uint8Array(bytes), { headers: { 'Content-Type': 'image/webp' } });
};
