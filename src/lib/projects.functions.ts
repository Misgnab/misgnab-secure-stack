import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import type { PortfolioProject } from './project-schema';

export const listPublishedProjects = createServerFn({ method: 'GET' }).handler(async (): Promise<PortfolioProject[]> => {
  const url = process.env['SUPABASE_URL'];
  const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  const browserUrl = import.meta.env['VITE_SUPABASE_URL'];
  if (!url || !key || !browserUrl) throw new Error('Project service is unavailable.');
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization');
      headers.set('apikey', key);
      return fetch(input, { ...init, headers });
    } },
  });
  const { data, error } = await client.from('projects').select('*, project_media(*)').eq('published', true).order('created_at', { ascending: true }).limit(1000);
  if (error) throw new Error('Projects could not be loaded. Please try again.');
  return Promise.all(data.map(async (project) => ({ ...project, project_media: await Promise.all(project.project_media.map(async (media) => {
    const signed = await client.storage.from('project-media').createSignedUrl(media.path, 3600);
    return { ...media, url: signed.data?.signedUrl.replace(url.replace(/\/$/, ''), browserUrl.replace(/\/$/, '')) ?? null };
  })) })));
});
