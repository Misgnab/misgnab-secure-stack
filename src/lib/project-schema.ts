import { z } from 'zod';
import type { Database } from '@/integrations/supabase/types';

export const projectSchema = z.object({
  title: z.string().trim().min(1, 'Enter a project title.').max(160),
  category: z.enum(['Full Stack', 'DevSecOps']),
  summary: z.string().trim().min(1, 'Enter a project description.').max(4000),
  security_highlight: z.string().trim().max(1000),
  stack: z.array(z.string().trim().min(1).max(80)).max(30),
  published: z.boolean(),
});
export const MEDIA_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm', 'video/quicktime'];
export const MAX_MEDIA_BYTES = 50 * 1024 * 1024;
export function validateMedia(file: { type: string; size: number }) {
  if (!MEDIA_TYPES.includes(file.type)) return 'Choose a JPG, PNG, WebP, GIF, MP4, WebM or MOV file.';
  if (file.size <= 0 || file.size > MAX_MEDIA_BYTES) return 'Each file must be between 1 byte and 50 MB.';
  return null;
}
export type ProjectMedia = Database['public']['Tables']['project_media']['Row'] & { url: string | null };
export type PortfolioProject = Database['public']['Tables']['projects']['Row'] & { project_media: ProjectMedia[] };
