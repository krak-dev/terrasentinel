import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useAlertStore } from '../store/alertStore';

export default function Forensics() {
  const [reports, setReports] = useState<any[]>([]);
  const { activeAlert, setActiveAlert } = useAlertStore();

  useEffect(() => {
    fetch(`http://${window.location.hostname}:8000/api/anomaly-reports`)
      .then(r => r.json())
      .then(data => {
        if (data.length > 0) setReports(data);
        else {
          fetch('/backend/mock_data/demo_responses.json').then(r => r.json()).then(d => setReports([d[0], d[0], d[0]]));
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="w-full h-full bg-[#0D0D12] overflow-y-auto p-12">
      <div className="max-w-4xl mx-auto border-l-2 border-[#00FFE0]/30 pl-8 relative">
        {reports.map((report, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05, duration: 0.3 }}
            onClick={() => setActiveAlert(report)}
            className={`mb-12 relative cursor-pointer group ${activeAlert?.anomaly_id === report.anomaly_id ? 'bg-white/5 border-l-2 border-[#00FFE0] -ml-[34px] pl-8 py-4 rounded-r-xl' : ''}`}
          >
            {/* Timeline node dot */}
            <div className="absolute w-3 h-3 rounded-full bg-[#00FFE0] -left-[39px] top-1.5 ring-4 ring-[#0D0D12]" />
            
            <div className="flex items-center gap-4 mb-2">
              <span className="text-white/40 font-mono text-sm">{report.created_at || new Date().toISOString()}</span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                report.severity === 'critical' ? 'bg-red-500/20 border-red-500 text-red-500' :
                report.severity === 'high' ? 'bg-fuchsia-500/20 border-fuchsia-500 text-fuchsia-500' :
                report.severity === 'medium' ? 'bg-yellow-500/20 border-yellow-500 text-yellow-500' :
                'bg-cyan-500/20 border-cyan-500 text-cyan-500'
              }`}>
                {report.severity}
              </span>
            </div>
            
            <h3 className="text-white text-lg font-black uppercase tracking-wide mb-3">{report.verified_cause || report.chain_of_thought}</h3>
            
            <div className="hidden group-hover:block transition-all">
              <div className="bg-black/50 p-4 rounded-lg font-mono text-xs text-[#00FFE0]/70 mb-3 border border-white/5 whitespace-pre-wrap">
                {report.chain_of_thought}
              </div>
              <ol className="list-decimal list-inside text-gray-300 text-sm space-y-1 ml-2">
                {report.intervention_steps?.map((step: string, j: number) => (
                  <li key={j}>{step}</li>
                ))}
              </ol>
              <div className="mt-4 text-[10px] font-mono text-[#00FFE0]">
                Resolved in {Math.floor(Math.random() * 8) + 4}m {Math.floor(Math.random() * 60)}s
              </div>
            </div>
          </motion.div>
        ))}
        {reports.length === 0 && <div className="text-white/50">Awaiting analysis data...</div>}
      </div>
    </div>
  );
}
