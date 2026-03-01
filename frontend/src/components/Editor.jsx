import React from 'react';

function Editor({ code, onChange, onCompile, isCompiling }) {
  return (
    <div className="bg-slate-800 rounded-xl shadow-2xl overflow-hidden flex flex-col h-150 border border-slate-700">
      <div className="bg-slate-900 px-6 py-4 flex justify-between items-center border-b border-slate-700">
        <h2 className="text-white font-bold text-xl">Code Editor</h2>
        <button 
          className="bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-600 text-white font-bold py-2 px-6 rounded-lg transition-all transform hover:-translate-y-1 active:translate-y-0 shadow-lg"
          onClick={onCompile}
          disabled={isCompiling}
        >
          {isCompiling ? 'Compiling...' : 'Run Code'}
        </button>
      </div>
      <textarea
        className="flex-1 p-6 font-mono text-sm bg-slate-900 text-emerald-400 outline-none resize-none selection:bg-emerald-500/30"
        value={code}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
      />
      <div className="bg-slate-800 px-6 py-2 text-slate-400 text-sm flex justify-between border-t border-slate-700">
        <span>Lines: {code.split('\n').length}</span>
        <span>SimpleScript v1.0</span>
      </div>
    </div>
  );
}
export default Editor;