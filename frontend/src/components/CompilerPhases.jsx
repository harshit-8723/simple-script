import React from 'react';

const PHASES = [
  { id: 'lexical', name: 'Lexical Analysis', icon: '🔍' },
  { id: 'parsing', name: 'Syntax Analysis', icon: '🌳' },
  { id: 'codegen', name: 'Code Generation', icon: '⚙️' },
  { id: 'execution', name: 'VM Execution', icon: '🚀' }
];

function CompilerPhases({ currentPhase, result }) {
  if (!currentPhase) return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-8 text-center text-slate-500 italic">
      Waiting for code execution...
    </div>
  );

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 shadow-xl">
      <h2 className="text-xl font-bold mb-6 text-white border-b border-slate-800 pb-2">Compilation Pipeline</h2>
      
      <div className="space-y-4">
        {PHASES.map((phase) => {
          const isActive = currentPhase === phase.id;
          const isDone = PHASES.findIndex(p => p.id === currentPhase) > PHASES.findIndex(p => p.id === phase.id) || currentPhase === 'complete';

          return (
            <div key={phase.id} className={`flex items-center gap-4 p-3 rounded-lg border transition-all ${
              isActive ? 'bg-emerald-500/10 border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.1)]' : 
              isDone ? 'bg-slate-800/50 border-slate-700 opacity-60' : 'bg-transparent border-transparent opacity-30'
            }`}>
              <div className="text-2xl">{phase.icon}</div>
              <div className="flex-1">
                <p className={`font-bold ${isActive ? 'text-emerald-400' : 'text-slate-300'}`}>{phase.name}</p>
                {isActive && <p className="text-xs text-emerald-500 animate-pulse">Processing...</p>}
              </div>
              {isDone && <span className="text-emerald-500 text-xl">✓</span>}
            </div>
          );
        })}
      </div>

      {/* Show Bytecode Count */}
      {result?.success && currentPhase === 'complete' && (
        <div className="mt-6 pt-6 border-t border-slate-800">
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Bytecode Size:</span>
            <span className="text-cyan-400 font-mono">{result.bytecodeSize} instructions</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default CompilerPhases;