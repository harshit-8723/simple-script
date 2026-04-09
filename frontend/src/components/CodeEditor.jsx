import { useRef, useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import { Play, Download, Share2, FileCode2, Loader2, Check } from 'lucide-react';

const DEFAULT_CODE = `main() {
    make x = 10
    make y = 20
    make sum = x + y
    write("Sum:", sum)
    
    check (sum > 25) {
        write("Large sum")
    } otherwise {
        write("Small sum")
    }
}`;

const SIMPLESCRIPT_EXAMPLES = [
  {
    name: 'Hello World',
    code: `main() {\n    write("Hello, World!")\n}`
  },
  {
    name: 'Fibonacci',
    code: `main() {\n    make a = 0\n    make b = 1\n    make i = 0\n    repeat (i < 10) {\n        write(a)\n        make temp = b\n        make b = a + b\n        make a = temp\n        make i = i + 1\n    }\n}`
  },
  {
    name: 'Variables & Math',
    code: `main() {\n    make x = 10\n    make y = 20\n    make sum = x + y\n    write("Sum:", sum)\n    \n    check (sum > 25) {\n        write("Large sum")\n    } otherwise {\n        write("Small sum")\n    }\n}`
  }
];

export default function CodeEditor({ onRun, isCompiling, onCodeChange }) {
  const editorRef = useRef(null);
  const monacoRef = useRef(null);
  const [lineCount, setLineCount] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [shared, setShared] = useState(false);
  const [code, setCode] = useState(() => {
    return localStorage.getItem('simplescript-code') || DEFAULT_CODE;
  });

  useEffect(() => {
    setLineCount(code.split('\n').length);
    setCharCount(code.length);
    onCodeChange?.(code);
  }, [code]);

  const handleEditorMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    // Keyboard shortcut: Ctrl/Cmd + Enter to run
    editor.addCommand(
      monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter,
      () => handleRun()
    );

    // Custom token colors
    monaco.editor.defineTheme('simplescript-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'keyword', foreground: 'a78bfa', fontStyle: 'bold' },
        { token: 'string', foreground: '6ee7b7' },
        { token: 'number', foreground: 'fbbf24' },
        { token: 'comment', foreground: '475569', fontStyle: 'italic' },
        { token: 'delimiter', foreground: '94a3b8' },
        { token: 'identifier', foreground: '93c5fd' },
      ],
      colors: {
        'editor.background': '#0f172a',
        'editor.foreground': '#e2e8f0',
        'editor.lineHighlightBackground': '#1e293b',
        'editor.selectionBackground': '#1d4ed8aa',
        'editorCursor.foreground': '#10b981',
        'editorLineNumber.foreground': '#334155',
        'editorLineNumber.activeForeground': '#64748b',
        'editor.inactiveSelectionBackground': '#1e3a5f55',
        'editorGutter.background': '#0f172a',
        'scrollbar.shadow': '#00000000',
        'scrollbarSlider.background': '#33415588',
        'scrollbarSlider.hoverBackground': '#475569aa',
      }
    });

    monaco.editor.setTheme('simplescript-dark');
  };

  const handleRun = () => {
    if (!isCompiling && editorRef.current) {
      const currentCode = editorRef.current.getValue();
      onRun(currentCode);
    }
  };

  const handleEditorChange = (value) => {
    const newCode = value || '';
    setCode(newCode);
    localStorage.setItem('simplescript-code', newCode);
  };

  const handleDownload = () => {
    const currentCode = editorRef.current?.getValue() || code;
    const blob = new Blob([currentCode], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'program.ss';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = () => {
    const currentCode = editorRef.current?.getValue() || code;
    const encoded = btoa(encodeURIComponent(currentCode));
    const url = `${window.location.origin}${window.location.pathname}?code=${encoded}`;
    navigator.clipboard.writeText(url).then(() => {
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    });
  };

  const loadExample = (exampleCode) => {
    if (editorRef.current) {
      editorRef.current.setValue(exampleCode);
    }
  };

  // Load from URL on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const encoded = params.get('code');
    if (encoded) {
      try {
        const decoded = decodeURIComponent(atob(encoded));
        setCode(decoded);
        if (editorRef.current) {
          editorRef.current.setValue(decoded);
        }
      } catch {}
    }
  }, []);

  // Listen for load-example events from About tab
  useEffect(() => {
    const handler = (e) => {
      const exampleCode = e.detail?.code;
      if (exampleCode) {
        if (editorRef.current) {
          editorRef.current.setValue(exampleCode);
        } else {
          setCode(exampleCode);
        }
        localStorage.setItem('simplescript-code', exampleCode);
      }
    };
    window.addEventListener('load-example', handler);
    return () => window.removeEventListener('load-example', handler);
  }, []);

  return (
    <div className="flex flex-col h-full bg-slate-900/50">
      {/* Editor Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-800/80 border-b border-slate-700/60 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
          </div>
          <div className="flex items-center gap-1.5 ml-2">
            <FileCode2 size={14} className="text-emerald-400" />
            <span className="text-sm text-slate-300 font-mono">program.ss</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleDownload}
            className="btn-ghost text-xs py-1 px-2"
            title="Download as .ss file"
          >
            <Download size={13} />
          </button>
          <button
            onClick={handleShare}
            className="btn-ghost text-xs py-1 px-2"
            title="Copy share link"
          >
            {shared ? <Check size={13} className="text-emerald-400" /> : <Share2 size={13} />}
          </button>
          <button
            onClick={handleRun}
            disabled={isCompiling}
            className={`
              flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-semibold 
              text-white transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-400/50
              ${isCompiling
                ? 'bg-emerald-700/60 cursor-not-allowed'
                : 'gradient-run-btn hover:opacity-90 shadow-lg shadow-emerald-900/40 hover:shadow-emerald-800/50'
              }
            `}
            title="Run code (Ctrl+Enter)"
          >
            {isCompiling ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Play size={14} className="fill-white" />
            )}
            {isCompiling ? 'Compiling...' : 'Run Code'}
          </button>
        </div>
      </div>

      {/* Monaco Editor */}
      <div className="flex-1 overflow-hidden">
        <Editor
          height="100%"
          language="javascript"
          value={code}
          onChange={handleEditorChange}
          onMount={handleEditorMount}
          options={{
            theme: 'simplescript-dark',
            fontSize: 14,
            fontFamily: '"JetBrains Mono", "Fira Code", monospace',
            fontLigatures: true,
            lineNumbers: 'on',
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            bracketPairColorization: { enabled: true },
            matchBrackets: 'always',
            autoIndent: 'full',
            formatOnPaste: true,
            tabSize: 4,
            insertSpaces: true,
            wordWrap: 'on',
            renderLineHighlight: 'line',
            cursorBlinking: 'smooth',
            cursorSmoothCaretAnimation: 'on',
            smoothScrolling: true,
            padding: { top: 16, bottom: 16 },
            overviewRulerLanes: 0,
            scrollbar: {
              vertical: 'auto',
              horizontal: 'auto',
              verticalScrollbarSize: 6,
              horizontalScrollbarSize: 6,
            },
            suggest: {
              showKeywords: true,
              showSnippets: true,
            },
            quickSuggestions: {
              other: true,
              comments: false,
              strings: false,
            },
          }}
          loading={
            <div className="flex items-center justify-center h-full bg-slate-900">
              <Loader2 className="animate-spin text-emerald-400" size={24} />
            </div>
          }
        />
      </div>

      {/* Status Bar */}
      <div className="flex items-center justify-between px-4 py-1.5 bg-slate-800/60 border-t border-slate-700/40 flex-shrink-0">
        <div className="flex items-center gap-4 text-xs text-slate-500 font-mono">
          <span>{lineCount} lines</span>
          <span>{charCount} chars</span>
          <span className="text-slate-600">SimpleScript</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-600">Ctrl+Enter to run</span>
        </div>
      </div>
    </div>
  );
}

export { DEFAULT_CODE, SIMPLESCRIPT_EXAMPLES };
