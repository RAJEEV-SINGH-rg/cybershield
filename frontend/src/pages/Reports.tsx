import React, { useState, useEffect } from 'react';
import {
  FileText, Download, Shield, Cpu, EyeOff, Database, CheckCircle,
  ExternalLink, Clock
} from 'lucide-react';
import { api } from '@/lib/api';

export function Reports() {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    setLoading(true);
    try {
      const data = await api.reports.listReports();
      setReports(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (reportId: string) => {
    const url = api.reports.getDownloadUrl(reportId);
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#1f293d] pb-4">
        <h1 className="text-2xl font-black uppercase text-white flex items-center gap-2">
          <FileText className="h-6 w-6 text-[#faae33]" /> SECURITY AUDIT & POSTURE REPORTS
        </h1>
        <p className="text-xs md:text-sm text-[#94a3b8]">
          Exportable evidence-based cybersecurity documentation, compliance assessments, and quantum migration plans.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reports.map((rep) => (
          <div
            key={rep.id}
            className="bg-[#111827] border border-[#1f293d] hover:border-[#334155] rounded-xl p-6 flex flex-col justify-between transition-all"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#faae33]/15 text-[#faae33] font-bold uppercase">
                  {rep.type}
                </span>
                <span className="text-xs font-mono text-[#64748b]">{rep.format}</span>
              </div>

              <h2 className="text-base font-bold text-white uppercase">{rep.title}</h2>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Scope: {rep.scope}
              </p>
            </div>

            <div className="pt-6 border-t border-[#1f293d] mt-6 flex items-center justify-between">
              <span className="text-[10px] font-mono text-[#64748b]">
                Generated: {new Date(rep.last_updated).toLocaleDateString()}
              </span>
              <button
                onClick={() => handleDownload(rep.id)}
                className="btn-pill-primary text-xs py-2 px-4 flex items-center gap-1.5"
              >
                <Download className="h-3.5 w-3.5" /> Download Report
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
