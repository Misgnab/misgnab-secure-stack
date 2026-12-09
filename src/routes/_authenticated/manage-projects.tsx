import { createFileRoute, Link } from '@tanstack/react-router';
import { useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Plus, Pencil, Trash2, LockKeyhole, Eye, Film, Image } from 'lucide-react';
import { toast } from 'sonner';
import { managedProjectsOptions } from '@/lib/projects';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { ProjectEditor } from '@/components/project-editor';
export const Route = createFileRoute('/_authenticated/manage-projects')({
  head: () => ({ meta: [{ title: 'Manage Projects — Misgnab Gebru' }, { name: 'description', content: 'Private project and media editor for Misgnab Gebru.' }, { property: 'og:title', content: 'Manage Projects — Misgnab Gebru' }, { property: 'og:description', content: 'Private owner-only portfolio workspace.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex, nofollow' }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(managedProjectsOptions),
  component: ManageProjects,
});
function ManageProjects() {
  const { data } = useSuspenseQuery(managedProjectsOptions);
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const selected = data.projects.find(p => p.id === selectedId) ?? null;
  const deleting = data.projects.find(p => p.id === deleteId);
  async function deleteProject() {
    if (!deleting) return;
    setBusy(true);
    try {
      const removed = await supabase.from('projects').delete().eq('id', deleting.id).select('id').single();
      if (removed.error) throw removed.error;
      if (deleting.project_media.length) {
        const cleanup = await supabase.storage.from('project-media').remove(deleting.project_media.map(m => m.path));
        if (cleanup.error) toast.warning('Project deleted, but some stored files could not be cleaned up.');
      }
      if (selectedId === deleting.id) setSelectedId(null);
      setDeleteId(null); await queryClient.invalidateQueries({ queryKey: ['projects'] }); toast.success('Project deleted.');
    } catch (err) { toast.error(err instanceof Error ? err.message : 'Project could not be deleted.'); }
    finally { setBusy(false); }
  }
  if (!data.isOwner) return <section className="mx-auto max-w-md px-4 py-20"><LockKeyhole className="mb-5 size-8 text-primary" /><h1 className="text-3xl font-bold">Owner access only</h1><p className="mt-4 text-muted-foreground">This account does not have permission to manage the portfolio. Sign out and use your verified owner account.</p><Button asChild className="mt-6"><Link to="/">Back to portfolio</Link></Button></section>;
  return <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
    <div className="mb-10 flex flex-wrap items-start justify-between gap-5"><div><p className="mb-3 flex items-center gap-2 font-mono text-xs text-primary"><LockKeyhole className="size-3.5" />PRIVATE WORKSPACE</p><h1 className="text-3xl font-bold sm:text-4xl">Your projects</h1><p className="mt-3 text-sm text-muted-foreground">{data.projects.length} projects · {data.projects.filter(p => p.published).length} published</p></div><div className="flex flex-wrap gap-3"><Button asChild variant="outline"><Link to="/"><Eye />View portfolio</Link></Button><Button onClick={() => setSelectedId('new')} disabled={busy}><Plus />New project</Button></div></div>
    <div className={selectedId ? 'grid min-w-0 gap-8 lg:grid-cols-2' : ''}>
      <div className="min-w-0 divide-y divide-border border-y border-border">
        {data.projects.length === 0 && <p className="py-12 text-sm text-muted-foreground">No projects yet.</p>}
        {data.projects.map(project => <article key={project.id} className="flex flex-wrap items-start gap-4 py-6"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-3"><span className="font-mono text-xs text-primary">{project.category}</span><span className={`text-xs ${project.published ? 'text-primary' : 'text-signal'}`}>{project.published ? 'Published' : 'Draft'}</span></div><h2 className="mt-2 break-words text-lg font-semibold">{project.title}</h2><p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{project.summary}</p><div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground"><span className="flex items-center gap-1.5"><Image className="size-3.5" />{project.project_media.filter(m => m.mime_type.startsWith('image/')).length}</span><span className="flex items-center gap-1.5"><Film className="size-3.5" />{project.project_media.filter(m => m.mime_type.startsWith('video/')).length}</span></div></div><div className="flex shrink-0 gap-1"><Button variant="ghost" size="icon" title="Edit project" aria-label={`Edit ${project.title}`} disabled={busy} onClick={() => setSelectedId(project.id)}><Pencil /></Button><Button variant="ghost" size="icon" title="Delete project" aria-label={`Delete ${project.title}`} disabled={busy} onClick={() => setDeleteId(project.id)}><Trash2 className="text-destructive" /></Button></div></article>)}
      </div>
      {selectedId && <ProjectEditor key={selectedId} project={selected} onSaved={setSelectedId} onClose={() => setSelectedId(null)} />}
    </div>
    {deleting && <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 px-4" role="presentation"><section role="alertdialog" aria-modal="true" aria-labelledby="delete-title" aria-describedby="delete-description" className="w-full max-w-md rounded-lg border border-border bg-card p-6"><h2 id="delete-title" className="text-xl font-semibold">Delete project?</h2><p id="delete-description" className="mt-3 break-words text-sm text-muted-foreground">“{deleting.title}” and its photo/video attachments will be removed. This cannot be undone.</p><div className="mt-6 flex justify-end gap-3"><Button variant="outline" autoFocus disabled={busy} onClick={() => setDeleteId(null)}>Cancel</Button><Button variant="destructive" disabled={busy} onClick={() => void deleteProject()}><Trash2 />{busy ? 'Deleting…' : 'Delete project'}</Button></div></section></div>}
  </section>;
}
