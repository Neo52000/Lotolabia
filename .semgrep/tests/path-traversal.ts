import { readFile } from 'node:fs/promises';
import path from 'node:path';

declare function resolveInside(root: string, rel: string): Promise<string>;
declare function buildObjectKey(...segments: string[]): string;
declare const supabase: any;

export async function GET({ request, params }: { request: Request; params: Record<string, string> }) {
  const name = new URL(request.url).searchParams.get('file');
  // ruleid: request-input-to-filesystem-path
  await readFile(path.join('/srv/files', name as string));
  // ok: request-input-to-filesystem-path
  await readFile(await resolveInside('/srv/files', name as string));

  const id = params.id;
  // ruleid: request-input-to-storage-object-key
  await supabase.storage.from('docs').download(`${id}/brief.pdf`);
  // ok: request-input-to-storage-object-key
  await supabase.storage.from('docs').download(buildObjectKey(id, 'brief.pdf'));
  // ok: request-input-to-storage-object-key
  await supabase.storage.from('docs').download('static/logo.png');
}

export async function POST({ request }: { request: Request }) {
  const body = await request.json();
  // ruleid: request-input-to-storage-object-key
  await supabase.storage.from('docs').remove([body.path]);
}

// Next.js 16 : `params` est une Promise dans les route handlers.
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // ruleid: request-input-to-storage-object-key
  await supabase.storage.from('merchant-media').remove([`${id}/cover.png`]);
  // ok: request-input-to-storage-object-key
  await supabase.storage.from('merchant-media').remove([buildObjectKey(id, 'cover.png')]);
}
