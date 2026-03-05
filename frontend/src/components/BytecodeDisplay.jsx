import React from 'react';

function BytecodeDisplay({ bytecode }) {
  return (
    <div className="space-y-1 font-mono text-sm bg-slate-950 p-4 rounded-lg border border-slate-800 max-h-[500px] overflow-auto">
      {bytecode.map((instr, i) => (
        <div key={i} className="flex gap-4 group hover:bg-slate-900 px-2 py-0.5 rounded">
          <span className="text-slate-600 w-6 text-right select-none">{i}</span>
          <span className="text-amber-400 font-bold">{instr.split(' ')[0]}</span>
          <span className="text-slate-300">{instr.split(' ').slice(1).join(' ')}</span>
        </div>
      ))}
    </div>
  );
}

export default BytecodeDisplay;