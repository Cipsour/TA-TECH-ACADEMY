import { useEffect } from 'react';
import { applyClientMeta } from '../lib/clientSeo';
import type { PageMeta } from '../lib/seo';

export function useSeo(meta: PageMeta): void {
  useEffect(() => {
    applyClientMeta(meta);
  }, [meta]);
}
