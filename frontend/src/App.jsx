import React, { useState } from 'react';
import Editor from './components/Editor';
import OutputConsole from './components/OutputConsole';
import { compileCode } from './services/compilerAPI';

function App() {
    const [code, setCode] = useState("main() {\n    make x = 10\n    write(\"Value: \", x)\n}");
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleRun = async () => {
        setLoading(true);
        try {
            const data = await compileCode(code);
            setResult(data);
        } catch (err) {
            setResult({ success: false, error: err.message });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 p-8 flex flex-col items-center">
            <header className="mb-10 text-center">
                <h1 className="text-5xl font-extrabold text-white mb-2 tracking-tight">
                    <span className="bg-clip-text text-transparent bg-linear-to-r from-emerald-400 to-cyan-400">SimpleScript</span> Compiler
                </h1>
            </header>

            <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Editor
                    code={code}
                    onChange={setCode}
                    onCompile={handleRun}
                    isCompiling={loading}
                />
                <div className="flex flex-col">
                    <OutputConsole result={result} />
                    {/* todo :  add TokenDisplay and ASTDisplay here later */}
                </div>
            </main>
        </div>
    );
}

export default App;