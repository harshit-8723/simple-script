import { useState } from 'react';
import { Copy, Search, Hash } from 'lucide-react';

const TOKEN_COLORS = {
  KEYWORD:     { bg: 'bg-violet-900/40', text: 'text-violet-300', border: 'border-violet-700/40' },
  IDENTIFIER:  { bg: 'bg-blue-900/40',   text: 'text-blue-300',   border: 'border-blue-700/40' },
  NUMBER:      { bg: 'bg-emerald-900/40', text: 'text-emerald-300', border: 'border-emerald-700/40' },
  STRING:      { bg: 'bg-yellow-900/40',  text: 'text-yellow-300', border: 'border-yellow-700/40' },
  OPERATOR:    { bg: 'bg-orange-900/40',  text: 'text-orange-300', border: 'border-orange-700/40' },
  PUNCTUATION: { bg: 'bg-slate-700/40',   text: 'text-slate-300',  border: 'border-slate-600/40' },
  EOF:         { bg: 'bg-slate-800/60',   text: 'text-slate-500',  border: 'border-slate-700/40' },
};

function getTokenStyle(type) {
  const normalized = type?.toUpperCase();
  for (const key of Object.keys(TOKEN_COLORS)) {
    if (normalized?.includes(key)) return TOKEN_COLORS[key];
  }
  return { bg: 'bg-slate-700/30', text: 'text-slate-400', border: 'border-slate-600/30' };
}

export default function TokensView({ tokens }) {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('ALL');

  const tokenTypes = tokens
    ? ['ALL', ...new Set(tokens.map(t => t.type?.toUpperCase()))]
    : ['ALL'];

  const filtered = (tokens || []).filter(tok => {
    const matchSearch =
      !search ||
      tok.value?.toLowerCase().includes(search.toLowerCase()) ||
      tok.type?.toLowerCase().includes(search.toLowerCase());
    const matchType =
      filterType === 'ALL' || tok.type?.toUpperCase() === filterType;
    return matchSearch && matchType;
  });

  const handleCopy = () => {
    const text = JSON.stringify(tokens, null, 2);
    navigator.clipboard.writeText(text);
  };

  if (!tokens) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-600 gap-3">
        <Hash size={32} className="opacity-30" />
        <p className="text-sm">Run your code to see tokens</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full animate-in">
      {/* Controls */}
      <div className="flex items-center gap-2 p-3 border-b border-slate-700/50 flex-shrink-0">
        <div className="relative flex-1">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search tokens..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-slate-800/60 border border-slate-700/50 rounded-md pl-8 pr-3 py-1.5 text-sm text-slate-300 placeholder:text-slate-600 focus:outline-none focus:border-emerald-600/50 focus:ring-1 focus:ring-emerald-600/30"
          />
        </div>
        <button onClick={handleCopy} className="btn-ghost text-xs py-1.5 px-2.5" title="Copy as JSON">
          <Copy size={12} />
          JSON
        </button>
      </div>

      {/* Filter chips */}
      <div className="flex items-center gap-1.5 px-3 py-2 border-b border-slate-700/40 overflow-x-auto flex-shrink-0">
        {tokenTypes.slice(0, 8).map(type => {
          const style = type === 'ALL' ? null : getTokenStyle(type);
          const isActive = filterType === type;
          return (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`
                px-2.5 py-0.5 rounded-full text-xs font-mono font-medium border transition-all whitespace-nowrap
                ${isActive
                  ? type === 'ALL'
                    ? 'bg-emerald-600/30 text-emerald-300 border-emerald-600/50'
                    : `${style?.bg} ${style?.text} ${style?.border} ring-1 ring-current/30`
                  : 'bg-slate-800/40 text-slate-500 border-slate-700/40 hover:text-slate-300'
                }
              `}
            >
              {type}
            </button>
          );
        })}
        <span className="text-xs text-slate-600 ml-auto whitespace-nowrap">
          {filtered.length}/{tokens.length}
        </span>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-y-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 z-10 bg-slate-900">
            <tr className="border-b border-slate-700/60">
              <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide w-20">Pos</th>
              <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide w-36">Type</th>
              <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">Value</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((token, i) => {
              const style = getTokenStyle(token.type);
              return (
                <tr
                  key={i}
                  className={`
                    border-b border-slate-800/60 hover:bg-slate-800/30 transition-colors group
                    ${i % 2 === 0 ? '' : 'bg-slate-900/30'}
                  `}
                >
                  <td className="px-3 py-2 font-mono text-xs text-slate-600 group-hover:text-slate-500">
                    {token.line}:{token.column}
                  </td>
                  <td className="px-3 py-2">
                    <span className={`token-badge ${style.bg} ${style.text} border ${style.border}`}>
                      {token.type}
                    </span>
                  </td>
                  <td className="px-3 py-2 font-mono text-slate-200 max-w-0 overflow-hidden">
                    <span className="block truncate" title={token.value}>
                      {token.value === '\n' ? '\\n' : token.value === '\t' ? '\\t' : token.value}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="flex items-center justify-center h-24 text-slate-600 text-sm">
            No tokens match your filter
          </div>
        )}
      </div>
    </div>
  );
}
