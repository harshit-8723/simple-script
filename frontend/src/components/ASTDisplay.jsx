import React from 'react';

function ASTDisplay({ ast }) {
  const formattedAST = JSON.stringify(ast, null, 2);

  return (
    <div className="bg-slate-950 rounded-lg p-4 font-mono text-xs overflow-auto max-h-[500px] border border-slate-800">
      <pre className="text-blue-400">
        {formattedAST.split('\n').map((line, i) => (
          <div key={i} className="hover:bg-slate-900 px-2">
            <span className="text-slate-700 mr-4 select-none">{i + 1}</span>
            <span>{line}</span>
          </div>
        ))}
      </pre>
    </div>
  );
}

export default ASTDisplay;