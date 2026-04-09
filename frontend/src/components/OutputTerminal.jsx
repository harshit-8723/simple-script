import { useRef, useEffect } from 'react';
import { Terminal, Trash2, Copy, ChevronRight, AlertTriangle } from 'lucide-react';

export default function OutputTerminal({ output, error, isCompiling, onClear }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [output, error]);

  const handleCopy = () => {
    const text = error
      ? `ERROR: ${error}`
      : (output || []).join('\n');
    navigator.clipboard.writeText(text);
  };

  const isEmpty = !isCompiling && !error && (!output || output.length === 0);

  return (
    <div className="flex flex-col h-full bg-slate-950/80">
      {/* Terminal Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-800/60 border-b border-slate-700/60 flex-shrink-0">
        <div className="flex items-center gap-2">
          <Terminal size={13} className="text-emerald-400" />
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Output</span>
          {error && (
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-900/40 border border-red-700/40 text-xs text-red-400">
              <AlertTriangle size={10} />
              Error
            </span>
          )}
          {!error && output && output.length > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-emerald-900/30 border border-emerald-700/30 text-xs text-emerald-400">
              {output.length} line{output.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {(output?.length > 0 || error) && (
            <button onClick={handleCopy} className="btn-ghost text-xs py-1 px-2" title="Copy output">
              <Copy size={12} />
            </button>
          )}
          <button onClick={onClear} className="btn-danger text-xs py-1 px-2" title="Clear output (Ctrl+L)">
            <Trash2 size={12} />
            Clear
          </button>
        </div>
      </div>

      {/* Terminal Body */}
      <div className="flex-1 overflow-y-auto p-4 font-mono text-sm">
        {/* Prompt header */}
        <div className="flex items-center gap-2 mb-3 text-slate-600">
          <span className="text-emerald-600">simplescript</span>
          <ChevronRight size={12} className="text-slate-700" />
          <span className="text-slate-500">v1.0.0</span>
        </div>

        {isEmpty && !isCompiling && (
          <div className="flex flex-col items-center justify-center h-24 text-slate-700 text-center">
            <Terminal size={28} className="mb-2 opacity-30" />
            <p className="text-xs">No output yet. Run your code to see results.</p>
          </div>
        )}

        {isCompiling && (
          <div className="flex items-center gap-2 text-emerald-500 animate-pulse">
            <span className="inline-block w-2 h-4 bg-emerald-500 animate-pulse"></span>
            <span className="text-slate-400">Compiling...</span>
          </div>
        )}

        {error && !isCompiling && (
          <div className="animate-in">
            <div className="flex items-start gap-2 p-3 rounded-lg bg-red-950/40 border border-red-800/30 mb-2">
              <AlertTriangle size={14} className="text-red-400 mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-red-400 font-semibold text-xs uppercase tracking-wide mb-1">Compilation Error</div>
                <div className="text-red-300 whitespace-pre-wrap break-all leading-relaxed">{error}</div>
              </div>
            </div>
          </div>
        )}

        {!error && output && output.length > 0 && !isCompiling && (
          <div className="space-y-0.5 animate-in">
            {output.map((line, i) => (
              <div key={i} className="code-line group hover:bg-slate-800/30 rounded px-1 -mx-1 transition-colors">
                <span className="line-number text-slate-700 group-hover:text-slate-500 transition-colors">
                  {String(i + 1).padStart(3, ' ')}
                </span>
                <span className="text-emerald-300 pl-2 break-all">{line}</span>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
        )}
      </div>
    </div>
  );
}
