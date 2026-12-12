import { useRef, useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Save, Trash2, Upload, X, Image, Film, Globe } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { projectSchema, validateMedia, MEDIA_TYPES, type PortfolioProject } from '@/lib/project-schema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ProjectMedia } from './project-media';

type Props = { project: PortfolioProject | null; onSaved: (id: string) => void; onClose: () => void };
export function ProjectEditor({ project, onSaved, onClose }: Props) {
  const queryClient = useQueryClient();
  const fileInput = useRef<HTMLInputElement>(null);
  const publishIntent = useRef<boolean | null>(null);
  const [title, setTitle] = useState(project?.title ?? '');
  const [category, setCategory] = useState(project?.category ?? 'Full Stack');
  const [summary, setSummary] = useState(project?.summary ?? '');
  const [security, setSecurity] = useState(project?.security_highlight ?? '');
  const [stack, setStack] = useState(project?.stack.join(', ') ?? '');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  async function refresh() { await queryClient.invalidateQueries({ queryKey: ['projects'] }); }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError('');
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const published = submitter instanceof HTMLButtonElement ? submitter.value === 'published' : publishIntent.current ?? project?.published ?? false;
    publishIntent.current = null;
    const parsed = projectSchema.safeParse({ title, category, summary, security_highlight: security, stack: stack.split(',').map(t => t.trim()).filter(Boolean), published });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? 'Check your project details.'); return; }
    setBusy(true);
    try {
      const result = project ? await supabase.from('projects').update(parsed.data).eq('id', project.id).select('id').single() : await supabase.from('projects').insert(parsed.data).select('id').single();
      if (result.error) throw result.error;
      await refresh(); onSaved(result.data.id); toast.success(published ? 'Project published.' : 'Draft saved.');
    } catch (err) { setError(err instanceof Error ? err.message : 'The project could not be saved.'); }
    finally { setBusy(false); }
  }
  async function upload(files: File[]) {
    if (!project || !files.length) return;
    for (const file of files) { const issue = validateMedia(file); if (issue) { setError(`${file.name}: ${issue}`); return; } }
    setBusy(true); setError('');
    let added = 0;
    try {
      for (const [index, file] of files.entries()) {
        setProgress(`Uploading ${index + 1} of ${files.length}…`);
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-150);
        const path = `${project.id}/${crypto.randomUUID()}-${safeName}`;
        const uploaded = await supabase.storage.from('project-media').upload(path, file, { contentType: file.type, upsert: false });
        if (uploaded.error) throw uploaded.error;
        const attached = await supabase.from('project_media').insert({ project_id: project.id, path, name: file.name.slice(0, 255), mime_type: file.type });
        if (attached.error) { await supabase.storage.from('project-media').remove([path]); throw attached.error; }
        added++;
      }
      toast.success(`${added} ${added === 1 ? 'file' : 'files'} uploaded.`);
    } catch (err) { setError(`Upload stopped after ${added} files. ${err instanceof Error ? err.message : 'Please try again.'}`); }
    finally { await refresh(); setBusy(false); setProgress(''); if (fileInput.current) fileInput.current.value = ''; }
  }
  async function removeMedia(id: string, path: string) {
    if (!window.confirm('Remove this photo or video from the project?')) return;
    setBusy(true); setError('');
    try {
      const removed = await supabase.from('project_media').delete().eq('id', id).select('id').single();
      if (removed.error) throw removed.error;
      const stored = await supabase.storage.from('project-media').remove([path]);
      if (stored.error) toast.warning('Attachment removed, but storage cleanup failed.');
      await refresh(); toast.success('Attachment removed.');
    } catch (err) { setError(err instanceof Error ? err.message : 'Attachment could not be removed.'); }
    finally { setBusy(false); }
  }
  return <section className="min-w-0 border-t border-border pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0" aria-label="Project editor">
    <div className="mb-6 flex items-center justify-between gap-4"><h2 className="text-2xl font-semibold">{project ? 'Edit project' : 'New project'}</h2><Button variant="ghost" size="icon" title="Close editor" aria-label="Close editor" disabled={busy} onClick={onClose}><X /></Button></div>
    <form onSubmit={save} className="space-y-5">
      <fieldset disabled={busy} className="space-y-5">
        <div><label htmlFor="project-title" className="mb-2 block text-sm">Project title</label><Input id="project-title" required maxLength={160} value={title} onChange={e => setTitle(e.target.value)} /></div>
        <div><label htmlFor="project-category" className="mb-2 block text-sm">Category</label><select id="project-category" value={category} onChange={e => setCategory(e.target.value)} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"><option>Full Stack</option><option>DevSecOps</option></select></div>
        <div><label htmlFor="project-summary" className="mb-2 block text-sm">Description</label><Textarea id="project-summary" required maxLength={4000} rows={5} value={summary} onChange={e => setSummary(e.target.value)} /></div>
        <div><label htmlFor="project-security" className="mb-2 block text-sm">Security highlight</label><Textarea id="project-security" maxLength={1000} rows={2} value={security} onChange={e => setSecurity(e.target.value)} /></div>
        <div><label htmlFor="project-stack" className="mb-2 block text-sm">Technologies</label><Input id="project-stack" placeholder="React, TypeScript, Docker" value={stack} onChange={e => setStack(e.target.value)} /></div>
        <div className="flex items-center gap-2 border-y border-border py-4 text-sm"><Globe className="size-4 text-primary" /><span>{project?.published ? 'Published on portfolio' : 'Draft · Only visible to you'}</span></div>
      </fieldset>
      {error && <p role="alert" className="break-words text-sm text-destructive">{error}</p>}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" name="visibility" value="published" disabled={busy} onClick={() => { publishIntent.current = true; }}><Globe />{busy && !progress ? 'Saving…' : project?.published ? 'Save changes' : 'Publish project'}</Button>
        <Button type="submit" name="visibility" value="draft" variant="outline" disabled={busy} onClick={() => { publishIntent.current = false; }}><Save />{project?.published ? 'Move to draft' : 'Save draft'}</Button>
      </div>
    </form>
    <div className="mt-8 border-t border-border pt-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h3 className="text-lg font-semibold">Photos & videos</h3><Button variant="outline" disabled={busy || !project} onClick={() => fileInput.current?.click()}><Upload />Upload files</Button></div>
      <input ref={fileInput} type="file" accept={MEDIA_TYPES.join(',')} multiple hidden onChange={e => void upload(Array.from(e.target.files ?? []))} />
      {progress && <p role="status" className="mb-4 text-sm text-primary">{progress}</p>}
      {!project ? <p className="text-sm text-muted-foreground">Save your project before adding photos or videos.</p> : project.project_media.length === 0 ? <div className="flex min-h-32 items-center justify-center gap-3 border border-dashed border-border text-muted-foreground"><Image className="size-5" /><Film className="size-5" /><span className="text-sm">No attachments · up to 50 MB each</span></div> : <>
        <ProjectMedia media={project.project_media} />
        <ul className="divide-y divide-border">{project.project_media.map(media => <li key={media.id} className="flex items-center gap-3 py-3"><span className="min-w-0 flex-1 break-all text-sm text-muted-foreground">{media.name}</span><Button variant="ghost" size="icon" disabled={busy} aria-label={`Remove ${media.name}`} title="Remove attachment" onClick={() => void removeMedia(media.id, media.path)}><Trash2 className="text-destructive" /></Button></li>)}</ul>
      </>}
    </div>
  </section>;
}
