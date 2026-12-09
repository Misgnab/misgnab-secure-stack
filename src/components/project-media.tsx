import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ProjectMedia as Media } from '@/lib/project-schema';

export function ProjectMedia({ media }: { media: Media[] }) {
  const [selected, setSelected] = useState(0);
  const current = media[selected] ?? media[0];
  if (!current) return null;
  return <div className="mb-5 space-y-2">
    <div className="aspect-video overflow-hidden rounded-md bg-secondary">
      {!current.url ? <div className="flex h-full items-center justify-center gap-2 text-muted-foreground"><ImageOff className="size-5" />Media unavailable</div> : current.mime_type.startsWith('video/') ? <video key={current.id} src={current.url} controls preload="metadata" playsInline className="h-full w-full object-contain" aria-label={current.name} /> : <a href={current.url} target="_blank" rel="noreferrer"><img src={current.url} alt={current.name} loading="lazy" className="h-full w-full object-contain" /></a>}
    </div>
    {media.length > 1 && <div className="flex flex-wrap gap-2">{media.map((item, i) => <Button key={item.id} size="sm" variant={selected === i ? 'secondary' : 'ghost'} onClick={() => setSelected(i)} aria-pressed={selected === i} aria-label={`View ${item.name}`}>{item.mime_type.startsWith('video/') ? 'Video' : 'Photo'} {i + 1}</Button>)}</div>}
  </div>;
}
