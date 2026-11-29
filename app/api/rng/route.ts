import { createClient } from '@supabase/supabase-js';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const headers = {'Cache-Control':'private, no-store', 'Vary':'Authorization'};
export async function GET(req: Request) {
 const token = req.headers.get('authorization')?.match(/^Bearer (.+)$/i)?.[1];
 if (!token) return new Response('Unauthorized',{status:401,headers});
 const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,{global:{headers:{Authorization:`Bearer ${token}`}},auth:{persistSession:false,autoRefreshToken:false}});
 const {data:{user},error} = await db.auth.getUser(token);
 if(error || !user) return new Response('Not found',{status:404,headers});
 const {data:levels,error:levelError} = await db.from('levels').select('id,name,position,list_id,image_url,youtube_url').order('position');
 const {data:lists,error:listError} = await db.from('lists').select('id,slug');
 if(levelError || listError) return new Response('Could not load level catalog: '+(levelError?.message || listError?.message),{status:500,headers});
 const html = await readFile(path.join(process.cwd(),'private-rng',new URL(req.url).searchParams.get('sandbox')==='1'?'game.html':'public-game.html'),'utf8');
 const payload = JSON.stringify({levels,lists}).replace(/</g,'\\u003c');
 return Response.json({html:html.replace('/* LIVE_DATA */',()=>`window.ihpsData=${payload};`)},{headers});
}
