import { useState, useCallback } from 'react';
import { ChevronRight, ChevronDown, Copy, Maximize2, Minimize2, GitBranch } from 'lucide-react';

const NODE_ICONS = {
  Program:          '🗂',
  FunctionDecl:     '📦',
  FunctionCall:     '⚡',
  VariableDecl:     '📌',
  Assignment:       '✏️',
  IfStatement:      '🔀',
  WhileStatement:   '🔁',
  ForStatement:     '🔁',
  ReturnStatement:  '↩️',
  BinaryExpression: '➕',
  UnaryExpression:  '➖',
  Identifier:       '🏷',
  NumberLiteral:    '🔢',
  StringLiteral:    '💬',
  BooleanLiteral:   '✅',
  Block:            '📋',
  ExpressionStatement: '▶️',
};

function getNodeIcon(type) {
  return NODE_ICONS[type] || '🔹';
}

const NODE_COLORS = {
  Program:          'text-emerald-300',
  FunctionDecl:     'text-violet-300',
  FunctionCall:     'text-yellow-300',
  VariableDecl:     'text-blue-300',
  IfStatement:      'text-orange-300',
  WhileStatement:   'text-cyan-300',
  ForStatement:     'text-cyan-300',
  BinaryExpression: 'text-pink-300',
  Identifier:       'text-blue-200',
  NumberLiteral:    'text-emerald-200',
  StringLiteral:    'text-yellow-200',
};

function getNodeColor(type) {
  return NODE_COLORS[type] || 'text-slate-300';
}

// Recursive Tree Node component
function TreeNode({ node, depth = 0, globalExpanded }) {
  const [isOpen, setIsOpen] = useState(depth < 2);
  const open = globalExpanded === true ? true : globalExpanded === false ? false : isOpen;

  if (!node || typeof node !== 'object') {
    return null;
  }

  const nodeType = node.type || 'Unknown';
  const icon = getNodeIcon(nodeType);
  const color = getNodeColor(nodeType);

  // Collect children
  const childEntries = Object.entries(node).filter(([key, val]) => {
    if (key === 'type') return false;
    if (val === null || val === undefined) return false;
    return typeof val === 'object';
  });

  const primitiveEntries = Object.entries(node).filter(([key, val]) => {
    if (key === 'type') return false;
    return typeof val !== 'object';
  });

  const hasChildren = childEntries.length > 0;

  return (
    <div className="tree-node select-none">
      <div
        className={`flex items-center gap-1 py-0.5 px-2 rounded cursor-pointer hover:bg-slate-700/40 transition-colors group ${depth === 0 ? 'mb-1' : ''}`}
        style={{ paddingLeft: `${8 + depth * 16}px` }}
        onClick={() => setIsOpen(v => !v)}
      >
        {/* Expand arrow */}
        <span className="w-4 flex-shrink-0 text-slate-500">
          {hasChildren ? (
            open ? <ChevronDown size={12} /> : <ChevronRight size={12} />
          ) : null}
        </span>

        {/* Icon */}
        <span className="text-sm">{icon}</span>

        {/* Node type */}
        <span className={`text-sm font-semibold font-mono ${color}`}>{nodeType}</span>

        {/* Inline primitives */}
        <span className="text-xs text-slate-500 font-mono truncate max-w-xs">
          {primitiveEntries.map(([k, v]) => (
            <span key={k} className="ml-2">
              <span className="text-slate-600">{k}=</span>
              <span className={
                typeof v === 'string' ? 'text-yellow-400' :
                typeof v === 'number' ? 'text-emerald-400' : 'text-slate-400'
              }>
                {typeof v === 'string' ? `"${v}"` : String(v)}
              </span>
            </span>
          ))}
        </span>
      </div>

      {/* Children */}
      {hasChildren && open && (
        <div className="relative">
          {/* Vertical connector line */}
          <div
            className="absolute top-0 bottom-0 border-l border-slate-700/50"
            style={{ left: `${16 + depth * 16}px` }}
          />
          {childEntries.map(([key, val]) => {
            if (Array.isArray(val)) {
              return (
                <div key={key}>
                  <div
                    className="flex items-center gap-1 py-0.5 text-xs text-slate-500 font-mono"
                    style={{ paddingLeft: `${24 + depth * 16}px` }}
                  >
                    <span className="text-slate-600">{key}</span>
                    <span className="text-slate-700">[ {val.length} ]</span>
                  </div>
                  {val.map((child, i) => (
                    child && typeof child === 'object' ? (
                      <TreeNode key={i} node={child} depth={depth + 2} globalExpanded={globalExpanded} />
                    ) : (
                      <div
                        key={i}
                        className="text-xs text-slate-400 font-mono py-0.5"
                        style={{ paddingLeft: `${32 + depth * 16}px` }}
                      >
                        {String(child)}
                      </div>
                    )
                  ))}
                </div>
              );
            } else {
              return (
                <div key={key}>
                  <div
                    className="flex items-center gap-1 py-0.5 text-xs text-slate-600 font-mono"
                    style={{ paddingLeft: `${24 + depth * 16}px` }}
                  >
                    <span>{key}</span>
                  </div>
                  <TreeNode node={val} depth={depth + 2} globalExpanded={globalExpanded} />
                </div>
              );
            }
          })}
        </div>
      )}
    </div>
  );
}

// JSON Syntax Highlighting
function JsonView({ data }) {
  const json = JSON.stringify(data, null, 2);
  const highlighted = json
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, (match) => {
      let cls = 'text-emerald-300'; // number
      if (/^"/.test(match)) {
        if (/:$/.test(match)) {
          cls = 'text-blue-300'; // key
        } else {
          cls = 'text-yellow-300'; // string
        }
      } else if (/true|false/.test(match)) {
        cls = 'text-orange-300';
      } else if (/null/.test(match)) {
        cls = 'text-slate-500';
      }
      return `<span class="${cls}">${match}</span>`;
    });

  return (
    <div className="overflow-auto h-full p-4">
      <pre
        className="text-sm font-mono text-slate-300 leading-relaxed whitespace-pre-wrap break-all"
        dangerouslySetInnerHTML={{ __html: highlighted }}
      />
    </div>
  );
}

export default function ASTView({ ast }) {
  const [view, setView] = useState('tree'); // 'tree' | 'json'
  const [globalExpanded, setGlobalExpanded] = useState(null);

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(ast, null, 2));
  };

  if (!ast) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-600 gap-3">
        <GitBranch size={32} className="opacity-30" />
        <p className="text-sm">Run your code to see the AST</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full animate-in">
      {/* Controls */}
      <div className="flex items-center gap-2 p-3 border-b border-slate-700/50 flex-shrink-0">
        <div className="flex rounded-lg overflow-hidden border border-slate-700/60">
          <button
            onClick={() => setView('tree')}
            className={`px-3 py-1.5 text-xs font-medium transition-colors ${view === 'tree' ? 'bg-emerald-600/30 text-emerald-300' : 'text-slate-400 hover:text-slate-200'}`}
          >
            🌲 Tree
          </button>
          <button
            onClick={() => setView('json')}
            className={`px-3 py-1.5 text-xs font-medium transition-colors border-l border-slate-700/60 ${view === 'json' ? 'bg-emerald-600/30 text-emerald-300' : 'text-slate-400 hover:text-slate-200'}`}
          >
            {'{ }'} JSON
          </button>
        </div>

        {view === 'tree' && (
          <div className="flex items-center gap-1.5 ml-2">
            <button
              onClick={() => setGlobalExpanded(true)}
              className="btn-ghost text-xs py-1 px-2"
              title="Expand all"
            >
              <Maximize2 size={11} />
              All
            </button>
            <button
              onClick={() => setGlobalExpanded(false)}
              className="btn-ghost text-xs py-1 px-2"
              title="Collapse all"
            >
              <Minimize2 size={11} />
              None
            </button>
          </div>
        )}

        <button onClick={handleCopy} className="btn-ghost text-xs py-1 px-2 ml-auto" title="Copy JSON">
          <Copy size={11} />
          Copy
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {view === 'tree' ? (
          <div className="p-2 pb-8">
            <TreeNode node={ast} depth={0} globalExpanded={globalExpanded} />
          </div>
        ) : (
          <JsonView data={ast} />
        )}
      </div>
    </div>
  );
}
