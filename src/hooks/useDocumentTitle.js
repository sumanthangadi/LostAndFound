import { useEffect } from 'react';

const DEFAULT_TITLE = 'Smart Lost & Found';
const DEFAULT_DESCRIPTION = 'Report and recover lost or found items.';

/**
 * Lightweight per-route document title and meta description updater.
 */
export function useDocumentTitle(title, description) {
  useEffect(() => {
    document.title = title ? `${title} | Smart Lost & Found` : DEFAULT_TITLE;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', description || DEFAULT_DESCRIPTION);
    }
  }, [title, description]);
}
