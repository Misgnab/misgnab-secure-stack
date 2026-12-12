import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ProjectMedia as Media } from '@/lib/project-schema';

const mocks = vi.hoisted(() => ({ invalidate: vi.fn() }));
vi.mock('@tanstack/react-query', () => ({ useQueryClient: () => ({ invalidateQueries: mocks.invalidate }) }));
import { ProjectMedia } from '@/components/project-media';

const media: Media = { id: 'video-id', project_id: 'project-id', path: 'project-id/video.mp4', name: 'Uploaded video.mp4', mime_type: 'video/mp4', created_at: '2026-12-12T00:00:00Z', url: 'https://example.com/signed-video.mp4' };

describe('Uploaded video recovery', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.invalidate.mockResolvedValue(undefined);
    vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {});
  });
  afterEach(() => { cleanup(); vi.restoreAllMocks(); });

  it('requests a fresh signed link and reloads after a failed video request', async () => {
    render(<ProjectMedia media={[media]} />);
    fireEvent.error(screen.getByLabelText(media.name));
    await waitFor(() => expect(HTMLMediaElement.prototype.load).toHaveBeenCalledTimes(1));
    expect(mocks.invalidate).toHaveBeenCalledWith({ queryKey: ['projects'] });
  });

  it('stops automatic retries after a second failure and lets the visitor retry', async () => {
    render(<ProjectMedia media={[media]} />);
    const video = screen.getByLabelText(media.name);
    fireEvent.error(video);
    await waitFor(() => expect(HTMLMediaElement.prototype.load).toHaveBeenCalledTimes(1));
    fireEvent.error(video);
    expect(mocks.invalidate).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Retry video' }));
    await waitFor(() => expect(HTMLMediaElement.prototype.load).toHaveBeenCalledTimes(2));
    expect(mocks.invalidate).toHaveBeenCalledTimes(2);
  });
});