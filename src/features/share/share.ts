export type ShareResult = 'shared' | 'copied' | 'cancelled' | 'failed';

const isPhone = () => matchMedia('(pointer: coarse)').matches;

/** Uses the share sheet of a phone when there is one, and the clipboard otherwise. */
export async function shareLink(url: string): Promise<ShareResult> {
  if (isPhone() && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: document.title, url });
      return 'shared';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled';
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    return 'copied';
  } catch {
    return 'failed';
  }
}
