import { queryOptions } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { listPublishedProjects } from './projects.functions';
import type { PortfolioProject } from './project-schema';

export const publishedProjectsOptions = queryOptions({ queryKey: ['projects', 'published'], queryFn: () => listPublishedProjects(), staleTime: 25 * 60 * 1000, refetchInterval: 25 * 60 * 1000 });
export const managedProjectsOptions = queryOptions({
  queryKey: ['projects', 'managed'],
  queryFn: async () => {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) throw new Error('Please sign in again.');
    const { data: isOwner, error: roleError } = await supabase.rpc('has_role', { _user_id: user.id, _role: 'admin' });
    if (roleError) throw new Error('Your access could not be checked. Please try again.');
    if (!isOwner) return { isOwner: false, projects: [] as PortfolioProject[] };
    const { data, error } = await supabase.from('projects').select('*, project_media(*)').order('created_at', { ascending: false }).limit(1000);
    if (error) throw new Error('Your projects could not be loaded.');
    const projects = await Promise.all(data.map(async (project) => ({ ...project, project_media: await Promise.all(project.project_media.map(async (media) => {
      const signed = await supabase.storage.from('project-media').createSignedUrl(media.path, 3600);
      return { ...media, url: signed.data?.signedUrl ?? null };
    })) })));
    return { isOwner: true, projects };
  },
  staleTime: 0,
  refetchInterval: 25 * 60 * 1000,
});
