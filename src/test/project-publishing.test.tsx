import { fireEvent, render, screen, waitFor, cleanup } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PortfolioProject } from '@/lib/project-schema';

const mocks = vi.hoisted(() => ({ insert: vi.fn(), update: vi.fn(), invalidate: vi.fn() }));
vi.mock('@tanstack/react-query', () => ({ useQueryClient: () => ({ invalidateQueries: mocks.invalidate }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({ insert: mocks.insert, update: mocks.update }) } }));
vi.mock('sonner', () => ({ toast: { success: vi.fn() } }));
import { ProjectEditor } from '@/components/project-editor';

const project: PortfolioProject = { id: 'project-id', title: 'Attendance Management', category: 'Full Stack', summary: 'Attendance tracking', security_highlight: '', stack: [], published: false, created_at: '2026-12-12T00:00:00Z', project_media: [] };

describe('Explicit project publishing', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    const result = { select: () => ({ single: async () => ({ data: { id: project.id }, error: null }) }) };
    mocks.insert.mockReturnValue(result);
    mocks.update.mockReturnValue({ eq: () => result });
    mocks.invalidate.mockResolvedValue(undefined);
  });
  afterEach(cleanup);

  it('publishes an existing draft instead of saving another draft', async () => {
    const saved = vi.fn();
    render(<ProjectEditor project={project} onSaved={saved} onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Publish project' }));
    await waitFor(() => expect(saved).toHaveBeenCalledWith(project.id));
    expect(mocks.update).toHaveBeenCalledWith(expect.objectContaining({ published: true }));
    expect(mocks.invalidate).toHaveBeenCalledWith({ queryKey: ['projects'] });
  });

  it('publishes a new project when Publish project is chosen', async () => {
    render(<ProjectEditor project={null} onSaved={vi.fn()} onClose={vi.fn()} />);
    fireEvent.change(screen.getByLabelText('Project title'), { target: { value: 'New project' } });
    fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'New description' } });
    fireEvent.click(screen.getByRole('button', { name: 'Publish project' }));
    await waitFor(() => expect(mocks.insert).toHaveBeenCalledWith(expect.objectContaining({ published: true })));
  });

  it('keeps a project private when Save draft is chosen', async () => {
    render(<ProjectEditor project={project} onSaved={vi.fn()} onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Save draft' }));
    await waitFor(() => expect(mocks.update).toHaveBeenCalledWith(expect.objectContaining({ published: false })));
  });

  it('preserves publication when saving edits to a published project', async () => {
    render(<ProjectEditor project={{ ...project, published: true }} onSaved={vi.fn()} onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() => expect(mocks.update).toHaveBeenCalledWith(expect.objectContaining({ published: true })));
  });

  it('makes a published project private when Move to draft is chosen', async () => {
    render(<ProjectEditor project={{ ...project, published: true }} onSaved={vi.fn()} onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Move to draft' }));
    await waitFor(() => expect(mocks.update).toHaveBeenCalledWith(expect.objectContaining({ published: false })));
  });
});