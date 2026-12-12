import { useState, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ImageOff, RefreshCw, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ProjectMedia as Media } from '@/lib/project-schema';

export function ProjectMedia({ media }: { media: Media[] }) {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState(0);
  const current = media[selected] ?? media[0];
  if (!current) return null;
  return <div className="mb-5 space-y-2">
    <div className="aspect-video overflow-hidden rounded-md bg-secondary">
      {!current.url ? <div className="flex h-full items-center justify-center gap-2 text-muted-foreground"><ImageOff className="size-5" />Media unavailable</div> : current.mime_type.startsWith('video/') ? <ProjectVideo key={current.id} media={current} url={current.url} refresh={() => queryClient.invalidateQueries({ queryKey: ['projects'] })} /> : <a href={current.url} target="_blank" rel="noreferrer"><img src={current.url} alt={current.name} loading="lazy" className="h-full w-full object-contain" /></a>}
    </div>
    {media.length > 1 && <div className="flex flex-wrap gap-2">{media.map((item, i) => <Button key={item.id} size="sm" variant={selected === i ? 'secondary' : 'ghost'} onClick={() => setSelected(i)} aria-pressed={selected === i} aria-label={`View ${item.name}`}>{item.mime_type.startsWith('video/') ? 'Video' : 'Photo'} {i + 1}</Button>)}</div>}
  </div>;
}

function ProjectVideo({ media, url, refresh }: { media: Media; url: string; refresh: () => Promise<void> }) {
  const video = useRef<HTMLVideoElement>(null);
  const retried = useRef(false);
  const [failed, setFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  async function retry() {
    setFailed(false);
    setRefreshing(true);
    try { await refresh(); video.current?.load(); }
    catch { setFailed(true); }
    finally { setRefreshing(false); }
  }
  function handleError() {
    if (retried.current) { setFailed(true); return; }
    retried.current = true;
    void retry();
  }
  return <div className="relative h-full w-full">
    <video ref={video} src={url} controls preload="metadata" playsInline className="h-full w-full object-contain" aria-label={media.name} onError={handleError} onLoadedData={() => { setFailed(false); retried.current = false; }} />
    {(failed || refreshing) && <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-secondary px-4 text-center">
      <p role="status" className="text-sm text-muted-foreground">{refreshing ? 'Reloading video…' : 'This video could not be played. Try again or open it directly.'}</p>
      {failed && <div className="flex flex-wrap justify-center gap-2"><Button size="sm" variant="outline" onClick={() => { retried.current = true; void retry(); }}><RefreshCw />Retry video</Button><Button size="sm" variant="outline" asChild><a href={url} target="_blank" rel="noreferrer"><ExternalLink />Open video</a></Button></div>}
    </div>}
  </div>;
}
