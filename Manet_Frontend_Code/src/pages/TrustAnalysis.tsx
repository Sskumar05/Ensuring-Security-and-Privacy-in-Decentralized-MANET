import React, { useState, useEffect } from 'react';
import { BrainCircuit, ShieldAlert, ShieldCheck, AlertTriangle } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import { TrustNode } from '../types/api';

const TrustAnalysis = () => {
  const { trust: data, loading } = useSimulation();

  if (loading) return <div className="p-10 text-slate-500">Loading Trust Data...</div>;

  if (!data || data.status !== 'completed' || !data.trace_available) {
    return (
      <div className="p-10 text-center max-w-2xl mx-auto">
        <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-slate-800">No Trust Data Available</h2>
        <p className="text-slate-500 mt-2">
          {data?.lstm_reason || 'Run a simulation to generate dynamic trust evaluation data.'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Trust Analysis (LSTM)</h1>
        <p className="text-slate-500 mt-1">Real-time inference using the trained PyTorch LSTM model on actual NS-3 network-layer features.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Average Trust</p>
          <p className="text-2xl font-black tracking-tight text-slate-800">
            {data.nodes.length > 0 
              ? (data.nodes.reduce((acc, curr) => acc + (curr.predicted_trust_score || 0), 0) / data.nodes.length).toFixed(4)
              : 'N/A'}
          </p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Trust Threshold</p>
          <p className="text-2xl font-black tracking-tight text-slate-800">0.5000</p>
        </div>
        <div className="bg-red-50/50 p-6 rounded-2xl shadow-sm border border-red-100">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Predicted Malicious</p>
          <p className="text-2xl font-black tracking-tight text-red-700">
            {data.nodes.filter(n => n.predicted_malicious).length}
          </p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Ground Truth Malicious</p>
          <p className="text-2xl font-black tracking-tight text-slate-800">
            {data.run_config.maliciousNodes.length}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-800">Node Trust Evaluation</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Node</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Predicted Trust Score</th>
                <th className="px-6 py-4">LSTM Prediction</th>
                <th className="px-6 py-4">Ground Truth</th>
                <th className="px-6 py-4 text-right">Traffic (Rx / Fw / Drop)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.nodes.map((node: TrustNode) => (
                <tr key={node.node} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-semibold text-slate-800">Node {node.node}</td>
                  <td className="px-6 py-4">
                    <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs">{node.role}</span>
                  </td>
                  <td className="px-6 py-4">
                    {node.predicted_trust_score !== null 
                      ? <span className="font-mono">{node.predicted_trust_score.toFixed(4)}</span>
                      : 'N/A'
                    }
                  </td>
                  <td className="px-6 py-4">
                    {node.predicted_malicious === null ? (
                      <span className="text-slate-400">N/A</span>
                    ) : node.predicted_malicious ? (
                      <span className="inline-flex items-center gap-1.5 bg-red-100 text-red-700 px-2.5 py-1 rounded-full text-xs font-semibold">
                        <ShieldAlert className="w-3.5 h-3.5" /> Malicious
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full text-xs font-semibold">
                        <ShieldCheck className="w-3.5 h-3.5" /> Trusted
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {node.ground_truth_malicious ? (
                      <span className="text-red-600 font-bold">Malicious</span>
                    ) : (
                      <span className="text-slate-500">Normal</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right text-slate-500 font-mono text-xs">
                    {node.rx ?? '-'} / {node.fw ?? '-'} / {node.drop ?? '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TrustAnalysis;
