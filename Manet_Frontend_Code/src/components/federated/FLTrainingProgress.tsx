import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Network, Activity, ArrowUp, ArrowDown } from 'lucide-react';

const FLTrainingProgress = ({ rounds }: { rounds: any[] }) => {
  if (!rounds || rounds.length === 0) return null;

  const finalAccuracy = rounds[rounds.length - 1]?.global_accuracy || 0;
  const finalLoss = rounds[rounds.length - 1]?.global_loss || 0;

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 lg:col-span-2">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
        <div className="flex items-center gap-3">
          <div className="bg-blue-50 border border-blue-100 p-2 rounded-xl">
            <Network className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800">Global Model Convergence</h2>
            <p className="text-xs text-slate-400">Training performance across federated clients</p>
          </div>
        </div>
        <div className="flex items-center gap-4 mt-3 sm:mt-0 text-sm font-semibold text-slate-600">
          <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span> Accuracy</div>
          <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-500"></span> Loss</div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Accuracy Chart */}
        <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-slate-800">Model Convergence (Accuracy)</h3>
            <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-50 border border-emerald-100 text-emerald-600 text-xs font-bold">
              <ArrowUp className="w-3 h-3" /> {(finalAccuracy).toFixed(2)}
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={rounds} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAcc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="round" label={{ value: 'Training Rounds', position: 'insideBottom', offset: -5 }} tick={{fill: '#94a3b8', fontSize: 11}} tickLine={false} axisLine={{stroke: '#e2e8f0'}} />
                <YAxis domain={[0, 1]} tick={{fill: '#94a3b8', fontSize: 11}} tickLine={false} axisLine={false} />
                <Tooltip 
                  formatter={(val: any) => typeof val === 'number' ? [val.toFixed(3), 'Accuracy'] : [val, 'Accuracy']}
                  contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                />
                <Area type="monotone" dataKey="global_accuracy" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorAcc)" dot={{r:3, fill:'#3b82f6', strokeWidth:2, stroke:'#fff'}} activeDot={{r:5, strokeWidth:0}} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Loss Chart */}
        <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-slate-400" /> Model Convergence (Loss)
            </h3>
            <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-50 border border-emerald-100 text-emerald-600 text-xs font-bold">
              <ArrowDown className="w-3 h-3" /> {(finalLoss).toFixed(2)}
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={rounds} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorLoss" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="round" label={{ value: 'Training Rounds', position: 'insideBottom', offset: -5 }} tick={{fill: '#94a3b8', fontSize: 11}} tickLine={false} axisLine={{stroke: '#e2e8f0'}} />
                <YAxis tick={{fill: '#94a3b8', fontSize: 11}} tickLine={false} axisLine={false} />
                <Tooltip 
                  formatter={(val: any) => typeof val === 'number' ? [val.toFixed(4), 'Loss'] : [val, 'Loss']}
                  contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                />
                <Area type="monotone" dataKey="global_loss" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorLoss)" dot={{r:3, fill:'#ef4444', strokeWidth:2, stroke:'#fff'}} activeDot={{r:5, strokeWidth:0}} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FLTrainingProgress;
