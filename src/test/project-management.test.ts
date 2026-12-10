import { describe, expect, it, vi, beforeEach } from 'vitest';
import { projectSchema, validateMedia } from '@/lib/project-schema';
const mocks = vi.hoisted(() => ({ getUser: vi.fn(), rpc: vi.fn(), from: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { auth: { getUser: mocks.getUser }, rpc: mocks.rpc, from: mocks.from } }));
vi.mock('@/lib/projects.functions', () => ({ listPublishedProjects: vi.fn() }));
import { managedProjectsOptions } from '@/lib/projects';

describe('Private project access', () => {
  beforeEach(() => vi.clearAllMocks());
  it('does not read any private projects for a signed-in non-owner', async () => {
    mocks.getUser.mockResolvedValue({ data: { user: { id: 'visitor' } }, error: null });
    mocks.rpc.mockResolvedValue({ data: false, error: null });
    const result = await managedProjectsOptions.queryFn?.({} as never);
    expect(result).toEqual({ isOwner: false, projects: [] });
    expect(mocks.from).not.toHaveBeenCalled();
    expect(mocks.rpc).toHaveBeenCalledWith('has_role', { _user_id: 'visitor', _role: 'admin' });
  });
  it('rejects signed-out access before looking up projects', async () => {
    mocks.getUser.mockResolvedValue({ data: { user: null }, error: null });
    await expect(managedProjectsOptions.queryFn?.({} as never)).rejects.toThrow('Please sign in again.');
    expect(mocks.from).not.toHaveBeenCalled();
  });
});
describe('Project media and drafts', () => {
  it('accepts screenshot photos', () => expect(validateMedia({ type: 'image/png', size: 1000 })).toBeNull());
  it('accepts uploaded videos', () => expect(validateMedia({ type: 'video/mp4', size: 1024 * 1024 })).toBeNull());
  it('rejects executable uploads', () => expect(validateMedia({ type: 'application/x-msdownload', size: 1000 })).not.toBeNull());
  it('preserves a private draft without publishing it', () => {
    const result = projectSchema.parse({ title: 'Private project', category: 'Full Stack', summary: 'A private draft.', security_highlight: '', stack: [], published: false });
    expect(result.published).toBe(false);
  });
});
