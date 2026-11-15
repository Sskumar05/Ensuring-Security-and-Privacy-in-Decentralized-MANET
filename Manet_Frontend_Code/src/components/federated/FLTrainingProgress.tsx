import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Network, Activity, ArrowUp, ArrowDown } from 'lucide-react';

const FLTrainingProgress = ({ rounds }: { rounds: any[] }) => {
  if (!rounds || rounds.length === 0) return null;

  const finalAccuracy = rounds[rounds.length - 1]?.global_accuracy || 0;
  const finalLoss = rounds[rounds.length - 1]?.global_loss || 0;

  return (
    <div className="bg-white p-6 rounded-2xl shadow-[0_2px_12px_rgba(37,42,66,0.03)] border border-[#E8EAF2] lg:col-span-2">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
        <div className="flex items-center gap-3">
          <div className="bg-[#EEF2FF] border border-[#E0E7FF] p-2 rounded-xl">
            <Network className="w-5 h-5 text-[#5141C9]" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#252A42]">Global Model Convergence</h2>
            <p className="text-xs text-[#777B8C]">Training performance across federated clients</p>
          </div>
        </div>
        <div className="flex items-center gap-4 mt-3 sm:mt-0 text-sm font-semibold text-[#777B8C]">
          <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#5141C9]"></span> Accuracy</div>
          <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#D92D41]"></span> Loss</div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Accuracy Chart */}
        <div className="bg-[#F5F6FC] p-4 rounded-xl border border-[#E8EAF2]">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-[#252A42]">Model Convergence (Accuracy)</h3>
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#E6F7EF] border border-[#B7EBD0] text-[#0D824B] text-xs font-bold">
              <ArrowUp className="w-3 h-3" /> {(finalAccuracy).toFixed(2)}
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={rounds} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAcc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#5141C9" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#5141C9" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8EAF2" />
                <XAxis dataKey="round" label={{ value: 'Training Rounds', position: 'insideBottom', offset: -5 }} tick={{fill: '#777B8C', fontSize: 11}} tickLine={false} axisLine={{stroke: '#E8EAF2'}} />
                <YAxis domain={[0, 1]} tick={{fill: '#777B8C', fontSize: 11}} tickLine={false} axisLine={false} />
                <Tooltip 
                  formatter={(val: any) => typeof val === 'number' ? [val.toFixed(3), 'Accuracy'] : [val, 'Accuracy']}
                  contentStyle={{borderRadius: '8px', border: '1px solid #E8EAF2', boxShadow: '0 4px 12px rgba(37,42,66,0.06)'}}
                />
                <Area type="monotone" dataKey="global_accuracy" stroke="#5141C9" strokeWidth={2} fillOpacity={1} fill="url(#colorAcc)" dot={{r:3, fill:'#5141C9', strokeWidth:2, stroke:'#fff'}} activeDot={{r:5, strokeWidth:0}} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Loss Chart */}
        <div className="bg-[#F5F6FC] p-4 rounded-xl border border-[#E8EAF2]">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-[#252A42] flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-[#777B8C]" /> Model Convergence (Loss)
            </h3>
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#E6F7EF] border border-[#B7EBD0] text-[#0D824B] text-xs font-bold">
              <ArrowDown className="w-3 h-3" /> {(finalLoss).toFixed(2)}
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={rounds} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorLoss" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D92D41" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#D92D41" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8EAF2" />
                <XAxis dataKey="round" label={{ value: 'Training Rounds', position: 'insideBottom', offset: -5 }} tick={{fill: '#777B8C', fontSize: 11}} tickLine={false} axisLine={{stroke: '#E8EAF2'}} />
                <YAxis tick={{fill: '#777B8C', fontSize: 11}} tickLine={false} axisLine={false} />
                <Tooltip 
                  formatter={(val: any) => typeof val === 'number' ? [val.toFixed(4), 'Loss'] : [val, 'Loss']}
                  contentStyle={{borderRadius: '8px', border: '1px solid #E8EAF2', boxShadow: '0 4px 12px rgba(37,42,66,0.06)'}}
                />
                <Area type="monotone" dataKey="global_loss" stroke="#D92D41" strokeWidth={2} fillOpacity={1} fill="url(#colorLoss)" dot={{r:3, fill:'#D92D41', strokeWidth:2, stroke:'#fff'}} activeDot={{r:5, strokeWidth:0}} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FLTrainingProgress;
