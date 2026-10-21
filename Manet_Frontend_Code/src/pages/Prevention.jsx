import React, { useState, useEffect } from 'react';
import { ShieldCheck, FileText, Lock } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';

const Prevention = () => {
  const { prevention: summary, summary: simSummary, loading } = useSimulation();

  if (loading) return <div className="p-10 text-slate-500">Loading Prevention Data...</div>;
  if (!summary) return <div className="p-10 text-red-500">Backend unavailable. No prevention data.</div>;

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Prevention Mechanism</h1>
        <p className="text-slate-500 mt-1">Integration of offline ML detection into NS-3 `ScheduleBlacklist()`.</p>
      </div>

      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 flex gap-4">
        <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0" />
        <div>
          <h3 className="font-semibold text-emerald-800">Dynamic Isolation Triggered</h3>
          <p className="text-sm text-emerald-700 mt-1">
            At proof-of-concept <code className="bg-emerald-100 px-1 rounded">t=30.0s</code>, the trust.csv configuration dynamically invoked AODV node isolation for detected malicious behavior.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        {/* ML Detected Nodes */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <FileText className="w-6 h-6 text-blue-600" />
              <h3 className="text-lg font-bold text-slate-800">trust.csv Content</h3>
            </div>
          </div>
          <p className="text-sm text-slate-600 mb-4">Generated from offline ML predictions to orchestrate NS-3 isolation.</p>
          <div className="bg-slate-900 text-slate-300 p-4 rounded-lg font-mono text-sm overflow-x-auto">
            <p>time,node</p>
            {summary.blocked_or_restricted_nodes?.map((node, i) => (
              <p key={i}>30.0,{node}</p>
            ))}
            {(!summary.blocked_or_restricted_nodes || summary.blocked_or_restricted_nodes.length === 0) && <p className="text-slate-500 italic">No nodes isolated.</p>}
          </div>
        </div>

        {/* Isolation Results */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <Lock className="w-6 h-6 text-red-600" />
              <h3 className="text-lg font-bold text-slate-800">Isolated Nodes</h3>
            </div>
          </div>
          <p className="text-sm text-slate-600 mb-4">Nodes successfully blacklisted from AODV routing at t=30.0s.</p>
          
          <ul className="space-y-3">
            {summary.blocked_or_restricted_nodes?.map((node, i) => {
              const isGroundTruth = simSummary?.maliciousNodes?.includes(Number(node));
              return (
                <li key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="font-bold text-slate-800">Node {node}</span>
                  {isGroundTruth ? (
                    <span className="px-2.5 py-1 bg-red-100 text-red-700 text-xs font-bold rounded-md">Attacker</span>
                  ) : (
                    <span className="px-2.5 py-1 bg-amber-100 text-amber-700 text-xs font-bold rounded-md">False Positive</span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Prevention;
