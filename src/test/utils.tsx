/** Lấy các lần gọi gtag('event', name, params) */
export function gtagEvents(): { name: string; params: Record<string, unknown> }[] {
  const fn = window.gtag as unknown as { mock: { calls: unknown[][] } };
  return fn.mock.calls
    .filter((c) => c[0] === 'event')
    .map((c) => ({ name: String(c[1]), params: (c[2] ?? {}) as Record<string, unknown> }));
}
