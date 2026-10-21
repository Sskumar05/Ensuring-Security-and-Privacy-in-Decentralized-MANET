import React from 'react';
import { ShieldCheck, ShieldAlert, Search } from 'lucide-react';

const TrustScoreTable = ({ nodes }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full">
      <div className="px-4 py-3 border-b border-slate-100 flex justify-between items-center">
        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Node Trust Status</h3>
      </div>
      <div className="flex-1 overflow-auto p-0">
        <table className="w-full text-left text-[13px] text-slate-600">
          <thead className="text-[11px] text-slate-500 uppercase bg-slate-50 sticky top-0 border-b border-slate-200">
            <tr>
              <th scope="col" className="px-4 py-2 font-bold tracking-wider">Node ID</th>
              <th scope="col" className="px-4 py-2 font-bold tracking-wider">Trust Score</th>
              <th scope="col" className="px-4 py-2 font-bold tracking-wider">Prediction</th>
              <th scope="col" className="px-4 py-2 font-bold tracking-wider">Status</th>
              <th scope="col" className="px-4 py-2 font-bold tracking-wider">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {nodes.map((node) => (
              <tr key={node.id} className="bg-white hover:bg-slate-50 transition-colors">
                <td className="px-4 py-2 font-bold text-slate-800">Node {node.id}</td>
                <td className="px-4 py-2 font-mono text-xs">
                  <span className={`font-semibold ${node.trustScore == null ? 'text-slate-400' : node.trustScore < 0.5 ? 'text-red-600' : 'text-emerald-600'}`}>
                    {node.trustScore == null ? 'N/A' : `${(node.trustScore * 100).toFixed(2)}%`}
                  </span>
                </td>
                <td className="px-4 py-2">
                  {node.lstmPrediction ? (
                    <span className={`font-semibold ${node.lstmPrediction === 'Malicious' ? 'text-red-600' : 'text-emerald-600'}`}>
                      {node.lstmPrediction}
                    </span>
                  ) : node.trustScore == null ? (
                    <span className="text-slate-400 font-semibold">Unknown</span>
                  ) : node.trustScore < 0.5 ? (
                    <span className="text-red-600 font-semibold">Malicious</span>
                  ) : node.trustScore < 0.7 ? (
                    <span className="text-amber-600 font-semibold">Suspicious</span>
                  ) : (
                    <span className="text-emerald-600 font-semibold">Normal</span>
                  )}
                </td>
                <td className="px-4 py-2">
                  {node.status === 'malicious' ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-50 text-red-700 text-[11px] font-bold border border-red-200">
                      <ShieldAlert className="w-3 h-3" /> Malicious
                    </span>
                  ) : node.trustScore == null ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-50 text-slate-500 text-[11px] font-bold border border-slate-200">
                      Unavailable
                    </span>
                  ) : node.trustScore < 0.7 ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 text-[11px] font-bold border border-amber-200">
                      <Search className="w-3 h-3" /> Suspicious
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[11px] font-bold border border-emerald-200">
                      <ShieldCheck className="w-3 h-3" /> Trusted
                    </span>
                  )}
                </td>
                <td className="px-4 py-2">
                  {node.status === 'malicious' ? (
                    <span className="text-red-600 font-bold text-[10px] uppercase tracking-wider">Blacklisted</span>
                  ) : node.trustScore == null ? (
                    <span className="text-slate-400 font-bold text-[10px] uppercase tracking-wider">-</span>
                  ) : node.trustScore < 0.7 ? (
                    <span className="text-amber-600 font-bold text-[10px] uppercase tracking-wider">Observe</span>
                  ) : (
                    <span className="text-slate-400 font-bold text-[10px] uppercase tracking-wider">Normal</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TrustScoreTable;
