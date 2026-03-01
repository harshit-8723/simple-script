import React from 'react';

function OutputConsole({ result }) {
    if (!result) return null;

    return (
        <div className="mt-6 bg-slate-900 rounded-xl p-6 border border-slate-700 shadow-2xl">
            <h2 className="text-white font-bold text-xl mb-4 flex items-center gap-2">
                <span>Terminal Output</span>
                {result.success ? <span className="text-emerald-400 text-sm">● Success</span> : <span className="text-rose-400 text-sm">● Error</span>}
            </h2>

            <div className="bg-black rounded-lg p-4 font-mono text-sm h-48 overflow-y-auto border border-slate-800">
                {!result.success ? (
                    <div className="text-rose-400">
                        <p className="font-bold underline mb-2">Compilation Error:</p>
                        <pre>{result.error}</pre>
                    </div>
                ) : (
                    <div className="space-y-1">
                        {result.output?.map((line, i) => (
                            <div key={i} className="flex gap-4">
                                <span className="text-slate-600 select-none w-4">{i + 1}</span>
                                <span className="text-emerald-400">{line}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
export default OutputConsole;