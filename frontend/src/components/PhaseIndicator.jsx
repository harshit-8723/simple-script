import { Check, Loader2 } from 'lucide-react';

const PHASES = [
  { key: 'lexing',   label: 'Lexing',   short: 'LEX' },
  { key: 'parsing',  label: 'Parsing',  short: 'AST' },
  { key: 'codegen',  label: 'CodeGen',  short: 'GEN' },
  { key: 'exec',     label: 'Exec',     short: 'RUN' },
];

export default function PhaseIndicator({ phase, isVisible }) {
  if (!isVisible) return null;

  const activeIndex = PHASES.findIndex(p => p.key === phase);

  return (
    <div className="flex items-center gap-1 bg-slate-800/90 border border-slate-700/60 rounded-lg px-3 py-2 backdrop-blur-sm shadow-xl shadow-black/40 animate-in">
      {PHASES.map((p, i) => {
        const isDone = i < activeIndex;
        const isActive = i === activeIndex;
        const isPending = i > activeIndex;

        return (
          <div key={p.key} className="flex items-center">
            <div className={`
              flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-mono font-semibold transition-all
              ${isDone ? 'text-emerald-400' : ''}
              ${isActive ? 'text-emerald-300 animate-pulse-glow bg-emerald-900/30 border border-emerald-700/40' : ''}
              ${isPending ? 'text-slate-600' : ''}
            `}>
              {isDone ? (
                <Check size={10} className="text-emerald-400" />
              ) : isActive ? (
                <Loader2 size={10} className="animate-spin" />
              ) : (
                <div className="w-2.5 h-2.5 rounded-full border border-current opacity-30" />
              )}
              {p.short}
            </div>

            {i < PHASES.length - 1 && (
              <div className={`w-4 h-px mx-0.5 ${i < activeIndex ? 'bg-emerald-600' : 'bg-slate-700'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

export function getPhaseFromStep(step) {
  // step: 0=lexing, 1=parsing, 2=codegen, 3=exec
  return PHASES[step]?.key || 'lexing';
}
