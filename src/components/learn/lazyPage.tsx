import React, { lazy, useState } from 'react';

export type LazyPage<P extends object> = React.FC<P> & { preload: () => Promise<void> };

/** Như React.lazy nhưng nếu chunk đã nạp sẵn thì vẽ ngay, không nháy qua màn "Đang tải". */
export function lazyPage<P extends object>(load: () => Promise<React.ComponentType<P>>): LazyPage<P> {
  let loaded: React.ComponentType<P> | null = null;
  const loadOnce = async () => {
    loaded = await load();
    return { default: loaded };
  };
  const Lazy = lazy(loadOnce) as unknown as React.ComponentType<P>;
  const Page: React.FC<P> = (props) => {
    const [Component] = useState<React.ComponentType<P>>(() => loaded ?? Lazy);
    return <Component {...props} />;
  };
  return Object.assign(Page, { preload: async () => void (await loadOnce()) });
}
