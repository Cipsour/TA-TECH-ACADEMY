import React from 'react';
import type { CaseStudy } from '../../content/schema';
import { Section } from '../ui/Section';

export const ScopeTable: React.FC<{ cs: CaseStudy }> = ({ cs }) => (
  <Section
    id="pham-vi"
    eyebrow="Thu gọn ý tưởng"
    title="Từ ý tưởng lớn đến bản demo vừa sức"
    highlight="bản demo"
    intro="Người mới cần một mục tiêu vừa sức. Ý tưởng lớn được giữ lại cho phiên bản sau."
    tone="sunken"
  >
    <table className="hidden w-full border-collapse text-left md:table">
      <caption className="sr-only">Phạm vi bản demo 1 và phiên bản sau</caption>
      <thead>
        <tr className="border-b border-rule text-ink-muted">
          <th className="py-2 pr-4">Hạng mục</th>
          <th className="py-2 pr-4">Demo 1</th>
          <th className="py-2">Phiên bản sau</th>
        </tr>
      </thead>
      <tbody>
        {cs.scope.map((r) => (
          <tr key={r.item} className="border-b border-rule align-top">
            <th scope="row" className="py-3 pr-4 font-semibold text-ink">{r.item}</th>
            <td className="py-3 pr-4 text-ink">{r.demo}</td>
            <td className="py-3 text-ink-soft">{r.later}</td>
          </tr>
        ))}
      </tbody>
    </table>
    <ul className="grid gap-3 md:hidden">
      {cs.scope.map((r) => (
        <li key={r.item} className="rounded-[14px] border border-rule bg-card p-4">
          <p className="font-semibold text-ink">{r.item}</p>
          <p className="mt-1 text-ink"><span className="text-ink-muted">Demo 1: </span>{r.demo}</p>
          <p className="mt-1 text-ink-soft"><span className="text-ink-muted">Sau: </span>{r.later}</p>
        </li>
      ))}
    </ul>
  </Section>
);
