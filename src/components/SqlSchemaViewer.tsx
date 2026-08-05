import React, { useState } from 'react';
import { SUPABASE_SQL_SCRIPT } from '../data/mockData';
import { Database, Copy, Check, Terminal, ExternalLink } from 'lucide-react';

export const SqlSchemaViewer: React.FC = () => {
  const [copied, setCopied] = useState<boolean>(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SCRIPT);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-900 text-white rounded-2xl border border-slate-800 p-6 shadow-xl mb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-3">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-teal-600 text-white rounded-xl shadow-md">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-white flex items-center space-x-2">
              <span>Skrip SQL Supabase & Keamanan Row Level Security (RLS)</span>
              <span className="px-2 py-0.5 text-[10px] font-bold text-teal-300 bg-teal-950 border border-teal-800 rounded">
                PostgreSQL
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Salin skrip DDL berikut ke Supabase SQL Editor untuk inisialisasi database
            </p>
          </div>
        </div>

        <button
          onClick={handleCopy}
          className="inline-flex items-center space-x-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-95 shrink-0"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-200" />
              <span>Tersalin ke Clipboard!</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              <span>Salin Kode SQL</span>
            </>
          )}
        </button>
      </div>

      <div className="mt-4 relative">
        <div className="flex items-center space-x-2 px-4 py-2 bg-slate-950 text-xs font-mono text-slate-400 border border-slate-800 rounded-t-xl">
          <Terminal className="w-3.5 h-3.5 text-teal-400" />
          <span>supabase_schema.sql</span>
        </div>
        <pre className="p-4 bg-slate-950 text-teal-300 text-xs font-mono overflow-x-auto rounded-b-xl border-x border-b border-slate-800 max-h-96 scrollbar-thin">
          {SUPABASE_SQL_SCRIPT}
        </pre>
      </div>
    </div>
  );
};
