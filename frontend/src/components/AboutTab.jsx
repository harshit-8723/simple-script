import { useState } from 'react';
import { Copy, Check, BookOpen, Keyboard, Play, Users } from 'lucide-react';

const EXAMPLES = [
  {
    title: 'Hello World',
    description: 'The classic first program',
    code: `main() {\n    write("Hello, World!")\n}`,
  },
  {
    title: 'Variables & Arithmetic',
    description: 'Declare and compute with variables',
    code: `main() {\n    make x = 10\n    make y = 20\n    make sum = x + y\n    write("Sum:", sum)\n}`,
  },
  {
    title: 'Conditionals',
    description: 'if/else branching',
    code: `main() {\n    make score = 85\n    check (score >= 90) {\n        write("Grade: A")\n    } otherwise {\n        write("Grade: B")\n    }\n}`,
  },
  {
    title: 'Loop',
    description: 'Repeat with a while loop',
    code: `main() {\n    make i = 0\n    repeat (i = 0, i < 3, i = i + 1) {\n        write("Count:", i)\n    }\n}`,
  },
  {
    title: 'Basic Function',
    description: 'Define and call a custom function',
    code: `define add(a, b) {\n    return a + b\n}\n\nmain() {\n    write("Starting calculation...")\n    result = add(10, 20)\n    write("Result is:", result)\n}`
  },
  {
    title: 'Functions & Loops',
    description: 'Call a custom function inside a loop',
    code: `define getSquare(n) {\n    return n * n\n}\n\nmain() {\n    write("--- Square Calculator ---")\n    repeat(i = 1, i <= 3, i = i + 1) {\n        sq = getSquare(i)\n        write("Square of", i, "is:", sq)\n    }\n}`
  }
];

const SHORTCUTS = [
  { keys: ['Ctrl', 'Enter'], action: 'Run code' },
  { keys: ['Ctrl', 'L'], action: 'Clear output' },
  { keys: ['1'], action: 'Switch to Tokens tab' },
  { keys: ['2'], action: 'Switch to AST tab' },
  { keys: ['3'], action: 'Switch to Bytecode tab' },
  { keys: ['4'], action: 'Switch to About tab' },
];

const SYNTAX_GUIDE = [
  { keyword: 'main()', desc: 'Entry point of program', example: 'main() { ... }' },
  { keyword: 'make', desc: 'Declare variable', example: 'make x = 10' },
  { keyword: 'write()', desc: 'Print to output', example: 'write("Hello", x)' },
  { keyword: 'check', desc: 'If statement', example: 'check (x > 0) { ... }' },
  { keyword: 'otherwise', desc: 'Else clause', example: '... otherwise { ... }' },
  { keyword: 'repeat', desc: 'While loop', example: 'repeat (i < 10) { ... }' },
];

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <button onClick={handleCopy} className="btn-ghost text-xs py-0.5 px-1.5" title="Copy">
      {copied ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
    </button>
  );
}

export default function AboutTab({ onLoadExample }) {
  const [activeSection, setActiveSection] = useState('syntax');

  return (
    <div className="flex flex-col h-full animate-in">
      {/* Section nav */}
      <div className="flex items-center gap-0 p-3 border-b border-slate-700/50 flex-shrink-0">
        {[
          { id: 'syntax', icon: BookOpen, label: 'Syntax' },
          { id: 'examples', icon: Play, label: 'Examples' },
          { id: 'shortcuts', icon: Keyboard, label: 'Keys' },
          { id: 'credits', icon: Users, label: 'About' },
        ].map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => setActiveSection(id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${activeSection === id
                ? 'bg-emerald-600/20 text-emerald-300'
                : 'text-slate-500 hover:text-slate-300'
              }`}
          >
            <Icon size={12} />
            {label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {/* Syntax Guide */}
        {activeSection === 'syntax' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-300 mb-3">SimpleScript Language Reference</h3>
              <div className="space-y-2">
                {SYNTAX_GUIDE.map(({ keyword, desc, example }) => (
                  <div key={keyword} className="bg-slate-800/50 border border-slate-700/40 rounded-lg p-3">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <code className="text-emerald-400 font-mono text-sm font-semibold">{keyword}</code>
                      <span className="text-xs text-slate-500">{desc}</span>
                    </div>
                    <div className="bg-slate-900/60 rounded p-2 font-mono text-xs text-slate-300">
                      {example}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-800/30 border border-slate-700/30 rounded-lg p-3">
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Data Types</h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { type: 'Number', ex: '42, 3.14, -10' },
                  { type: 'String', ex: '"Hello, World!"' },
                  { type: 'Boolean', ex: 'true, false' },
                ].map(({ type, ex }) => (
                  <div key={type} className="flex items-center gap-2">
                    <span className="text-slate-400 font-medium">{type}:</span>
                    <code className="text-yellow-300 font-mono">{ex}</code>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-800/30 border border-slate-700/30 rounded-lg p-3">
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Operators</h4>
              <div className="grid grid-cols-2 gap-1 text-xs font-mono">
                {[
                  ['+', 'Addition'],
                  ['-', 'Subtraction'],
                  ['*', 'Multiply'],
                  ['/', 'Divide'],
                  ['%', 'Modulo'],
                  ['==', 'Equal'],
                  ['!=', 'Not equal'],
                  ['>', '<', 'Compare'],
                ].flat().filter(v => typeof v === 'string' && v.length <= 2).map((op, i) => (
                  <span key={i} className="text-orange-300">{op}</span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Examples */}
        {activeSection === 'examples' && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-300">Example Programs</h3>
            {EXAMPLES.map(({ title, description, code }) => (
              <div key={title} className="bg-slate-800/50 border border-slate-700/40 rounded-lg overflow-hidden">
                <div className="flex items-center justify-between px-3 py-2 border-b border-slate-700/40">
                  <div>
                    <div className="text-sm font-medium text-slate-200">{title}</div>
                    <div className="text-xs text-slate-500">{description}</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CopyButton text={code} />
                    <button
                      onClick={() => onLoadExample?.(code)}
                      className="flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-600/20 border border-emerald-700/40 text-emerald-400 text-xs font-medium hover:bg-emerald-600/30 transition-colors"
                    >
                      <Play size={10} />
                      Try it
                    </button>
                  </div>
                </div>
                <pre className="p-3 text-xs font-mono text-slate-300 overflow-x-auto">{code}</pre>
              </div>
            ))}
          </div>
        )}

        {/* Shortcuts */}
        {activeSection === 'shortcuts' && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-300">Keyboard Shortcuts</h3>
            <div className="space-y-1.5">
              {SHORTCUTS.map(({ keys, action }) => (
                <div key={action} className="flex items-center justify-between py-2 px-3 bg-slate-800/40 rounded-lg border border-slate-700/30">
                  <span className="text-sm text-slate-300">{action}</span>
                  <div className="flex items-center gap-1">
                    {keys.map((key, i) => (
                      <span key={i} className="flex items-center gap-1">
                        <kbd className="px-1.5 py-0.5 bg-slate-700 border border-slate-600 rounded text-xs font-mono text-slate-300">
                          {key}
                        </kbd>
                        {i < keys.length - 1 && <span className="text-slate-600 text-xs">+</span>}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Credits */}
        {activeSection === 'credits' && (
          <div className="space-y-4">
            <div className="text-center py-4">
              <div className="text-4xl mb-3">⚡</div>
              <h3 className="text-lg font-bold text-slate-100">SimpleScript IDE</h3>
              <p className="text-sm text-slate-500 mt-1">A visual compiler for SimpleScript</p>
              <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-900/30 border border-emerald-700/30 text-emerald-400 text-xs">
                v1.0.0
              </div>
            </div>

            <div className="bg-slate-800/40 border border-slate-700/30 rounded-lg p-4 space-y-3 text-sm text-slate-400">
              <p>This IDE visualizes the compilation pipeline for SimpleScript — from source code through lexical tokens, abstract syntax tree, and bytecode generation.</p>
              <div className="border-t border-slate-700/40 pt-3">
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Built With</h4>
                <div className="grid grid-cols-2 gap-1.5 text-xs">
                  {['React', 'Monaco Editor', 'Tailwind CSS', 'Vite', 'Lucide Icons'].map(tech => (
                    <span key={tech} className="text-slate-400">• {tech}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
