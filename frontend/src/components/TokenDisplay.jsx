import React from 'react';

function TokenDisplay({ tokens }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm text-slate-300">
        <thead className="text-xs uppercase bg-slate-800 text-slate-400">
          <tr>
            <th className="px-4 py-2">Pos</th>
            <th className="px-4 py-2">Type</th>
            <th className="px-4 py-2">Value</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {tokens.map((token, i) => (
            <tr key={i} className="hover:bg-slate-800/50 transition-colors">
              <td className="px-4 py-2 font-mono text-slate-500 text-xs">
                {token.line}:{token.column}
              </td>
              <td className="px-4 py-2">
                <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-400 font-bold text-[10px]">
                  {token.type}
                </span>
              </td>
              <td className="px-4 py-2 font-mono text-emerald-400">
                {token.value || '""'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TokenDisplay;