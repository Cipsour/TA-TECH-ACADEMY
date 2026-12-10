import React from 'react';
import { Sparkles, CheckCircle2, ArrowRight, Code2, Bot, MessageCircle } from 'lucide-react';
import { HERO_VARIANTS, ACTIVE_HERO } from '../content/copy';
import { LEARNING_MODE, claimText } from '../data/offerings';
import { openZalo } from '../lib/zalo';

interface HeroProps {
  onStartTest: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onStartTest }) => {
  const copy = HERO_VARIANTS[ACTIVE_HERO];
  const bullets = [
    `Online qua ${LEARNING_MODE.platform}, tối đa ${LEARNING_MODE.maxClassSize} bạn/lớp`,
    'Học thử 1 buổi miễn phí',
    claimText('project-rate'),
    'Luyện thi chứng chỉ IC3 & MOS',
  ];

  return (
    <div className="relative overflow-hidden bg-slate-950 text-white pt-10 pb-16 sm:pt-12 sm:pb-20 border-b border-slate-800">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-blue-600/30 via-cyan-500/20 to-indigo-600/30 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-slate-700 text-cyan-300 text-xs font-semibold">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>{copy.eyebrow}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight leading-[1.2]">
              {copy.headline}{' '}
              <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400 bg-clip-text text-transparent">{copy.highlight}</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto lg:mx-0 leading-relaxed">{copy.sub}</p>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-slate-200 max-w-xl mx-auto lg:mx-0 text-left">
              {bullets.map((b) => (
                <li key={b} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 pt-2">
              <button
                type="button"
                onClick={onStartTest}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-4 rounded-2xl bg-orange-500 hover:bg-orange-400 text-white font-extrabold text-base shadow-xl shadow-orange-500/25 transition-colors cursor-pointer active:scale-95"
              >
                <span>{copy.primaryCta}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => openZalo('hero', { intent: 'ask' })}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-4 rounded-2xl border-2 border-blue-500 text-blue-200 hover:bg-blue-950 font-bold text-base transition-colors cursor-pointer"
              >
                <MessageCircle className="w-5 h-5" />
                <span>{copy.secondaryCta}</span>
              </button>
            </div>
            <p className="text-xs text-slate-400">Test miễn phí, không cần để lại số điện thoại.</p>
          </div>

          {/* Right Column Interactive Visual Card with Floating Tech Badges */}
          <div className="lg:col-span-5 relative">
            
            {/* Main Interactive Card */}
            <div className="relative rounded-2xl bg-gradient-to-b from-slate-900 via-slate-900/90 to-slate-950 p-6 border border-slate-800 shadow-2xl backdrop-blur-xl space-y-6">
              
              {/* Card Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                </div>
                <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/50">
                  Online · Google Meet
                </span>
              </div>

              {/* Course Live Preview Card */}
              <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 relative group">
                <img 
                  src="https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80" 
                  alt="Học sinh lập trình" 
                  className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-md bg-blue-600/90 text-[11px] font-semibold text-white">
                    Tiểu học - THPT & Người đi làm
                  </span>
                  <span className="px-2 py-1 rounded bg-slate-900/90 text-[10px] font-mono text-slate-300">
                    4 Lộ trình Cốt lõi
                  </span>
                </div>
              </div>

              {/* Quick facts (không dùng số liệu chưa có bằng chứng) */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
                  <div className="text-lg font-bold text-cyan-400">≤ 5</div>
                  <div className="text-[11px] text-slate-300">Bạn mỗi lớp</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
                  <div className="text-lg font-bold text-blue-400">72</div>
                  <div className="text-[11px] text-slate-300">Buổi lập trình THCS</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
                  <div className="text-lg font-bold text-amber-400">0đ</div>
                  <div className="text-[11px] text-slate-300">Buổi học thử</div>
                </div>
              </div>

            </div>

            {/* Floating Tech Badges */}
            <div className="hidden sm:flex absolute -top-6 -left-6 bg-slate-900/95 border border-slate-700/80 p-3 rounded-2xl shadow-xl items-center gap-2.5 animate-bounce [animation-duration:4s]">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">
                <Code2 className="w-4 h-4" />
              </div>
              <div className="text-xs">
                <div className="font-semibold text-white">Python 3.12</div>
                <div className="text-[10px] text-slate-400">Thuật toán & AI</div>
              </div>
            </div>

            <div className="hidden sm:flex absolute -bottom-6 -right-6 bg-slate-900/95 border border-slate-700/80 p-3 rounded-2xl shadow-xl items-center gap-2.5 animate-bounce [animation-duration:5s]">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div className="text-xs">
                <div className="font-semibold text-white">Gemini AI Agent</div>
                <div className="text-[10px] text-slate-400">Prompt Engineering</div>
              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};
