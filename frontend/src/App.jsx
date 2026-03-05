import React, { useState } from 'react';
import Editor from './components/Editor';
import OutputConsole from './components/OutputConsole';
import TokenDisplay from './components/TokenDisplay';
import ASTDisplay from './components/ASTDisplay';
import BytecodeDisplay from './components/BytecodeDisplay';
import { compileCode } from './services/compilerAPI';

function App() {
  const [code, setCode] = useState(`main() {\n    make limit = 10\n    write("--- Starting Calculation ---")\n}`);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('output'); // output, tokens, ast, bytecode

  const handleRun = async () => {
    setLoading(true);
    try {
      const data = await compileCode(code);
      setResult(data);
      if (data.success) setActiveTab('output');
    } catch (err) {
      setResult({ success: false, error: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans p-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto flex justify-between items-center mb-8 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-black text-white">SimpleScript</h1>
          <p className="text-slate-500 text-sm">Lexer → Parser → CodeGen → VM</p>
        </div>
        <button 
          onClick={handleRun}
          disabled={loading}
          className="bg-emerald-500 hover:bg-emerald-600 px-8 py-3 rounded-xl font-bold text-white shadow-lg shadow-emerald-500/20 transition-all disabled:opacity-50"
        >
          {loading ? "Compiling..." : "RUN CODE"}
        </button>
      </div>

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Col: Editor & Console */}
        <div className="lg:col-span-6 space-y-6">
          <Editor code={code} onChange={setCode} onCompile={handleRun} isCompiling={loading} />
          <OutputConsole result={result} />
        </div>

        {/* Right Col: Compiler Internals */}
        <div className="lg:col-span-6 bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden flex flex-col shadow-2xl">
          {/* Tabs */}
          <div className="flex bg-slate-800/50 border-b border-slate-800">
            {['tokens', 'ast', 'bytecode'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-4 text-xs font-bold uppercase tracking-wider transition-all ${
                  activeTab === tab ? 'text-emerald-400 border-b-2 border-emerald-400 bg-slate-800' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="p-6 flex-1 overflow-auto">
            {!result ? (
              <div className="h-full flex items-center justify-center text-slate-600 italic">
                Run the code to see internal compiler states...
              </div>
            ) : (
              <>
                {activeTab === 'tokens' && <TokenDisplay tokens={result.tokens} />}
                {activeTab === 'ast' && <ASTDisplay ast={result.ast} />}
                {activeTab === 'bytecode' && <BytecodeDisplay bytecode={result.bytecode} />}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;