import { createServerFn } from '@tanstack/react-start';
import type { PortfolioProject } from './project-schema';

export const listPublishedProjects = createServerFn({ method: 'GET' }).handler(async (): Promise<PortfolioProject[]> => {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const url = process.env['SUPABASE_URL'];
  const browserUrl = import.meta.env['VITE_SUPABASE_URL'];
  if (!url || !browserUrl) throw new Error('Project service is unavailable.');
  // Only published projects are selected; media links are signed server-side for those rows only.
  const { data, error } = await supabaseAdmin.from('projects').select('*, project_media(*)').eq('published', true).order('created_at', { ascending: true }).limit(1000);
  if (error) throw new Error('Projects could not be loaded. Please try again.');
  return Promise.all(data.map(async (project) => ({ ...project, project_media: await Promise.all(project.project_media.map(async (media) => {
    const signed = await supabaseAdmin.storage.from('project-media').createSignedUrl(media.path, 3600);
    return { ...media, url: signed.data?.signedUrl.replace(url.replace(/\/$/, ''), browserUrl.replace(/\/$/, '')) ?? null };
  })) })));
});
