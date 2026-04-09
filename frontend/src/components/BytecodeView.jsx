import { useState } from 'react';
import { Copy, Cpu } from 'lucide-react';

const OPCODES = new Set([
  'PUSH', 'POP', 'STORE', 'LOAD', 'ADD', 'SUB', 'MUL', 'DIV', 'MOD',
  'NEG', 'NOT', 'AND', 'OR', 'EQ', 'NEQ', 'LT', 'GT', 'LTE', 'GTE',
  'JMP', 'JMPF', 'JMPT', 'CALL', 'RET', 'PRINT', 'HALT', 'NOP',
  'DUP', 'SWAP', 'INC', 'DEC', 'LOADG', 'STOREG', 'ALLOC', 'FREE',
]);

function parseInstruction(line) {
  if (typeof line !== 'string') return { opcode: String(line), operands: [] };
  const parts = line.trim().split(/\s+/);
  const opcode = parts[0] || '';
  const operands = parts.slice(1);
  return { opcode, operands };
}

function getOpcodeColor(opcode) {
  const op = opcode.toUpperCase();
  if (['PUSH', 'POP', 'DUP', 'SWAP'].includes(op)) return 'text-amber-400';
  if (['STORE', 'LOAD', 'STOREG', 'LOADG'].includes(op)) return 'text-blue-400';
  if (['ADD', 'SUB', 'MUL', 'DIV', 'MOD', 'NEG', 'INC', 'DEC'].includes(op)) return 'text-pink-400';
  if (['EQ', 'NEQ', 'LT', 'GT', 'LTE', 'GTE', 'AND', 'OR', 'NOT'].includes(op)) return 'text-orange-400';
  if (['JMP', 'JMPF', 'JMPT'].includes(op)) return 'text-cyan-400';
  if (['CALL', 'RET'].includes(op)) return 'text-violet-400';
  if (['PRINT', 'HALT'].includes(op)) return 'text-emerald-400';
  return 'text-yellow-300';
}

export default function BytecodeView({ bytecode }) {
  const [hoveredLine, setHoveredLine] = useState(null);
  const [search, setSearch] = useState('');

  const handleCopy = () => {
    const text = (bytecode || []).join('\n');
    navigator.clipboard.writeText(text);
  };

  if (!bytecode) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-600 gap-3">
        <Cpu size={32} className="opacity-30" />
        <p className="text-sm">Run your code to see bytecode</p>
      </div>
    );
  }

  const filtered = (bytecode || []).filter((line, _) => {
    if (!search) return true;
    return String(line).toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="flex flex-col h-full animate-in">
      {/* Controls */}
      <div className="flex items-center gap-2 p-3 border-b border-slate-700/50 flex-shrink-0">
        <input
          type="text"
          placeholder="Filter instructions..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 bg-slate-800/60 border border-slate-700/50 rounded-md px-3 py-1.5 text-sm text-slate-300 placeholder:text-slate-600 focus:outline-none focus:border-emerald-600/50 focus:ring-1 focus:ring-emerald-600/30"
        />
        <span className="text-xs text-slate-600 font-mono whitespace-nowrap">{filtered.length} instrs</span>
        <button onClick={handleCopy} className="btn-ghost text-xs py-1.5 px-2.5">
          <Copy size={12} />
          Copy
        </button>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-3 px-3 py-2 border-b border-slate-700/40 overflow-x-auto flex-shrink-0">
        {[
          { color: 'text-amber-400', label: 'Stack' },
          { color: 'text-blue-400', label: 'Memory' },
          { color: 'text-pink-400', label: 'Math' },
          { color: 'text-orange-400', label: 'Compare' },
          { color: 'text-cyan-400', label: 'Jump' },
          { color: 'text-violet-400', label: 'Call' },
          { color: 'text-emerald-400', label: 'I/O' },
        ].map(({ color, label }) => (
          <div key={label} className="flex items-center gap-1.5 whitespace-nowrap">
            <div className={`w-2 h-2 rounded-full ${color.replace('text-', 'bg-')}`} />
            <span className="text-xs text-slate-500">{label}</span>
          </div>
        ))}
      </div>

      {/* Bytecode listing */}
      <div className="flex-1 overflow-y-auto font-mono text-sm p-2">
        {filtered.map((line, i) => {
          const { opcode, operands } = parseInstruction(line);
          const opcodeColor = getOpcodeColor(opcode);
          const isHovered = hoveredLine === i;

          return (
            <div
              key={i}
              className={`
                flex items-center gap-0 rounded px-1 py-0.5 transition-colors cursor-default
                ${isHovered ? 'bg-slate-700/50' : 'hover:bg-slate-800/40'}
              `}
              onMouseEnter={() => setHoveredLine(i)}
              onMouseLeave={() => setHoveredLine(null)}
            >
              {/* Line number */}
              <span className="text-slate-700 text-right pr-4 min-w-[3.5rem] select-none text-xs">
                {String(i).padStart(4, '0')}
              </span>

              {/* Separator */}
              <span className="text-slate-700 pr-3 select-none">│</span>

              {/* Opcode */}
              <span className={`${opcodeColor} font-bold min-w-[6rem]`}>
                {opcode}
              </span>

              {/* Operands */}
              <span className="text-slate-200">
                {operands.map((op, j) => {
                  // Color-code operand types
                  const isNumber = /^-?\d+(\.\d+)?$/.test(op);
                  const isString = op.startsWith('"') || op.startsWith("'");
                  const isLabel = /^L\d+$/.test(op) || /^@/.test(op);
                  const cls = isNumber ? 'text-emerald-300' :
                               isString ? 'text-yellow-300' :
                               isLabel ? 'text-cyan-300' :
                               'text-slate-300';
                  return (
                    <span key={j} className={`${cls} ${j > 0 ? 'ml-2' : ''}`}>{op}</span>
                  );
                })}
              </span>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="flex items-center justify-center h-24 text-slate-600 text-sm">
            No instructions match
          </div>
        )}
      </div>

      {/* Stats bar */}
      <div className="flex items-center gap-4 px-4 py-2 border-t border-slate-700/40 flex-shrink-0">
        <span className="text-xs text-slate-600 font-mono">
          {(bytecode || []).length} total instructions
        </span>
        {hoveredLine !== null && filtered[hoveredLine] && (
          <span className="text-xs text-slate-500 font-mono">
            → {filtered[hoveredLine]}
          </span>
        )}
      </div>
    </div>
  );
}
