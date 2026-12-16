import React from 'react';
import { useInView } from './hooks';

interface RevealProps {
  children: React.ReactNode;
  /** Độ trễ (ms) để các thẻ hiện lần lượt */
  delay?: number;
  className?: string;
}

/** Bọc một khối: trượt nhẹ và hiện dần khi cuộn tới. CSS ở `.gc .gc-reveal` (index.css). */
export const Reveal: React.FC<RevealProps> = ({ children, delay = 0, className = '' }) => {
  const { ref, inView } = useInView<HTMLDivElement>(0.12);
  return (
    <div
      ref={ref}
      className={`gc-reveal ${inView ? 'is-in' : ''} ${className}`.trim()}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
};
