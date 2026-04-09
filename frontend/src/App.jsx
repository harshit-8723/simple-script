import { useState, useEffect, useCallback, useRef } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import { Hash, GitBranch, Cpu, Info, Zap } from 'lucide-react';

import CodeEditor from './components/CodeEditor';
import OutputTerminal from './components/OutputTerminal';
import TokensView from './components/TokensView';
import ASTView from './components/ASTView';
import BytecodeView from './components/BytecodeView';
import PhaseIndicator from './components/PhaseIndicator';
import AboutTab from './components/AboutTab';
import { compileCode } from './services/compilerAPI';

const TABS = [
  { id: 'tokens',   label: 'Tokens',   icon: Hash,      shortcut: '1' },
  { id: 'ast',      label: 'AST',      icon: GitBranch, shortcut: '2' },
  { id: 'bytecode', label: 'Bytecode', icon: Cpu,       shortcut: '3' },
  { id: 'about',    label: 'About',    icon: Info,      shortcut: '4' },
];

// Simulate compilation phases
async function simulatePhases(setPhase, setPhaseVisible) {
  setPhaseVisible(true);
  setPhase('lexing');
  await delay(300);
  setPhase('parsing');
  await delay(300);
  setPhase('codegen');
  await delay(300);
  setPhase('exec');
  await delay(400);
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Vertical resizer hook
function useVerticalResize(initialPercent = 60) {
  const [topPercent, setTopPercent] = useState(initialPercent);
  const containerRef = useRef(null);
  const isDragging = useRef(false);

  const startDrag = useCallback((e) => {
    e.preventDefault();
    isDragging.current = true;

    const onMove = (ev) => {
      if (!isDragging.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const clientY = ev.clientY ?? ev.touches?.[0]?.clientY;
      const pct = Math.max(20, Math.min(80, ((clientY - rect.top) / rect.height) * 100));
      setTopPercent(pct);
    };

    const stopDrag = () => {
      isDragging.current = false;
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', stopDrag);
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', stopDrag);
  }, []);

  return { topPercent, containerRef, startDrag };
}

// Horizontal resizer hook
function useHorizontalResize(initialPercent = 50) {
  const [leftPercent, setLeftPercent] = useState(initialPercent);
  const containerRef = useRef(null);
  const isDragging = useRef(false);

  const startDrag = useCallback((e) => {
    e.preventDefault();
    isDragging.current = true;

    const onMove = (ev) => {
      if (!isDragging.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const pct = Math.max(25, Math.min(75, ((ev.clientX - rect.left) / rect.width) * 100));
      setLeftPercent(pct);
    };

    const stopDrag = () => {
      isDragging.current = false;
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', stopDrag);
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', stopDrag);
  }, []);

  return { leftPercent, containerRef, startDrag };
}

export default function App() {
  const [activeTab, setActiveTab] = useState('tokens');
  const [isCompiling, setIsCompiling] = useState(false);
  const [compilationResult, setCompilationResult] = useState(null);
  const [output, setOutput] = useState(null);
  const [error, setError] = useState(null);
  const [currentCode, setCurrentCode] = useState('');
  const [phase, setPhase] = useState('lexing');
  const [phaseVisible, setPhaseVisible] = useState(false);
  const editorRef = useRef(null);

  const { topPercent, containerRef: leftPanelRef, startDrag: startVerticalDrag } = useVerticalResize(60);
  const { leftPercent, containerRef: mainRef, startDrag: startHorizontalDrag } = useHorizontalResize(50);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Tab shortcuts (1-4)
      if (!e.ctrlKey && !e.metaKey && !e.altKey) {
        const tabIndex = parseInt(e.key) - 1;
        if (tabIndex >= 0 && tabIndex < TABS.length) {
          const focused = document.activeElement;
          if (!focused || focused.tagName === 'BODY' || focused.tagName === 'DIV') {
            setActiveTab(TABS[tabIndex].id);
          }
        }
      }

      // Ctrl+L: Clear output
      if ((e.ctrlKey || e.metaKey) && e.key === 'l') {
        e.preventDefault();
        handleClear();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleRun = useCallback(async (code) => {
    if (isCompiling) return;

    setIsCompiling(true);
    setError(null);
    setOutput(null);
    setCompilationResult(null);

    // Start phase simulation
    const phasePromise = simulatePhases(setPhase, setPhaseVisible);

    try {
      const result = await compileCode(code);

      // Wait for phase animation to finish
      await phasePromise;

      if (result.success) {
        setCompilationResult(result);
        setOutput(result.output || []);
        toast.success('Compiled successfully!', {
          style: {
            background: '#1e293b',
            border: '1px solid #10b981',
            color: '#6ee7b7',
          },
          iconTheme: { primary: '#10b981', secondary: '#1e293b' },
          duration: 2000,
        });

        // Auto-switch to tokens if no result was shown
        if (result.tokens?.length > 0) {
          setActiveTab('tokens');
        }
      } else {
        setError(result.error || 'Unknown compilation error');
        toast.error(result.error || 'Compilation failed', {
          style: {
            background: '#1e293b',
            border: '1px solid #ef4444',
            color: '#fca5a5',
          },
          duration: 4000,
        });
      }
    } catch (err) {
      await phasePromise;
      const msg = err.message || 'Failed to connect to compiler server';
      setError(msg);
      toast.error(msg, {
        style: {
          background: '#1e293b',
          border: '1px solid #ef4444',
          color: '#fca5a5',
        },
        duration: 4000,
      });
    } finally {
      setIsCompiling(false);
      setTimeout(() => setPhaseVisible(false), 1000);
    }
  }, [isCompiling]);

  const handleClear = useCallback(() => {
    setOutput(null);
    setError(null);
    setCompilationResult(null);
  }, []);

  const handleLoadExample = useCallback((code) => {
    // Emit custom event that CodeEditor picks up via ref or state
    setCurrentCode(code);
    setActiveTab('about'); // stay on about after loading
    // We'll pass the trigger through the editor
    window._loadExampleCode = code;
    window.dispatchEvent(new CustomEvent('load-example', { detail: { code } }));
  }, []);

  return (
    <div className="flex flex-col h-screen bg-slate-950 bg-grid-pattern overflow-hidden">
      {/* Toast notifications */}
      <Toaster position="top-right" />

      {/* Top Header Bar */}
      <header className="flex items-center justify-between px-5 py-2.5 bg-slate-900/90 border-b border-slate-800/80 flex-shrink-0 backdrop-blur-sm z-20">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-900/40">
              <Zap size={14} className="text-white fill-white" />
            </div>
            <div>
              <span className="font-bold text-slate-100 text-sm tracking-tight">SimpleScript</span>
              <span className="text-slate-500 text-sm"> IDE</span>
            </div>
          </div>
          <div className="h-4 w-px bg-slate-700 mx-1" />
          <span className="text-xs text-slate-600 font-mono">v1.0.0</span>
        </div>

        <div className="flex items-center gap-4">
          {/* Phase indicator */}
          <PhaseIndicator phase={phase} isVisible={phaseVisible} />

          {/* Status */}
          {compilationResult && !isCompiling && (
            <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-mono">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {compilationResult.tokens?.length ?? 0} tokens ·{' '}
              {compilationResult.bytecode?.length ?? 0} instrs
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <div ref={mainRef} className="flex flex-1 overflow-hidden">
        {/* Left Panel */}
        <div
          className="flex flex-col overflow-hidden flex-shrink-0"
          style={{ width: `${leftPercent}%` }}
          ref={leftPanelRef}
        >
          {/* Code Editor */}
          <div
            className="overflow-hidden flex-shrink-0"
            style={{ height: `${topPercent}%` }}
          >
            <div className="h-full m-2 mb-1 rounded-xl overflow-hidden border border-slate-700/60 shadow-xl shadow-black/30">
              <CodeEditor
                onRun={handleRun}
                isCompiling={isCompiling}
                onCodeChange={setCurrentCode}
              />
            </div>
          </div>

          {/* Vertical Resize Handle */}
          <div
            className="resize-handle-h flex-shrink-0 mx-2 my-0.5 rounded-full cursor-row-resize group flex items-center justify-center"
            onMouseDown={startVerticalDrag}
          >
            <div className="w-10 h-0.5 bg-slate-700 rounded-full group-hover:bg-emerald-600/50 transition-colors" />
          </div>

          {/* Output Terminal */}
          <div className="flex-1 overflow-hidden">
            <div className="h-full m-2 mt-1 rounded-xl overflow-hidden border border-slate-700/60 shadow-xl shadow-black/30">
              <OutputTerminal
                output={output}
                error={error}
                isCompiling={isCompiling}
                onClear={handleClear}
              />
            </div>
          </div>
        </div>

        {/* Horizontal Resize Handle */}
        <div
          className="resize-handle flex-shrink-0 my-2 rounded-full cursor-col-resize group flex items-center justify-center"
          onMouseDown={startHorizontalDrag}
        >
          <div className="h-10 w-0.5 bg-slate-700 rounded-full group-hover:bg-emerald-600/50 transition-colors" />
        </div>

        {/* Right Panel - Tabs */}
        <div
          className="flex-1 overflow-hidden"
          style={{ width: `${100 - leftPercent}%` }}
        >
          <div className="h-full m-2 ml-1 rounded-xl overflow-hidden border border-slate-700/60 shadow-xl shadow-black/30 flex bg-slate-900">
            {/* Vertical Tab Navigation */}
            <div className="flex flex-col bg-slate-800/60 border-r border-slate-700/60 flex-shrink-0 py-2 w-[100px]">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`
                      tab-button flex-col items-center gap-1.5 py-4 px-2 text-center
                      ${isActive ? 'active' : ''}
                    `}
                    title={`${tab.label} (${tab.shortcut})`}
                    aria-label={tab.label}
                    aria-selected={isActive}
                  >
                    {isActive && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-8 bg-emerald-500 rounded-r" />
                    )}
                    <Icon size={16} className={isActive ? 'text-emerald-400' : ''} />
                    <span className="text-xs font-medium">{tab.label}</span>
                    <span className={`text-[10px] font-mono ${isActive ? 'text-emerald-600' : 'text-slate-700'}`}>
                      {tab.shortcut}
                    </span>
                  </button>
                );
              })}

              {/* Result badges */}
              {compilationResult && (
                <div className="mt-auto px-2 py-3 space-y-2">
                  {compilationResult.tokens && (
                    <div className="text-center">
                      <div className="text-xs font-mono text-emerald-400 font-bold">
                        {compilationResult.tokens.length}
                      </div>
                      <div className="text-[10px] text-slate-600">tokens</div>
                    </div>
                  )}
                  {compilationResult.bytecode && (
                    <div className="text-center">
                      <div className="text-xs font-mono text-amber-400 font-bold">
                        {compilationResult.bytecode.length}
                      </div>
                      <div className="text-[10px] text-slate-600">instrs</div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-hidden">
              {activeTab === 'tokens' && (
                <TokensView tokens={compilationResult?.tokens} />
              )}
              {activeTab === 'ast' && (
                <ASTView ast={compilationResult?.ast} />
              )}
              {activeTab === 'bytecode' && (
                <BytecodeView bytecode={compilationResult?.bytecode} />
              )}
              {activeTab === 'about' && (
                <AboutTab onLoadExample={handleLoadExample} />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
