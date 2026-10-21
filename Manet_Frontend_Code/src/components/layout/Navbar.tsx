import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, Activity, ServerCrash, CheckCircle2 } from 'lucide-react';
import { fetchHealth } from '../../services/apiService';
import { useSimulation } from '../../context/SimulationContext';

const ROUTE_META: Record<string, { title: string, desc: string }> = {
  '/': { title: 'Dashboard', desc: 'MANET Security Overview & KPIs' },
  '/simulation': { title: 'Simulation Control', desc: 'Configure and execute NS-3 scenarios' },
  '/network': { title: 'Network Topology', desc: 'Live physical visualization' },
  '/ml-detection': { title: 'Trust Analysis', desc: 'LSTM-based malicious node detection' },
  '/route-recovery': { title: 'Route Recovery', desc: 'AODV routing with Geographic Request Zone' },
  '/performance': { title: 'Performance Metrics', desc: 'Network efficiency analysis' },
  '/federated-learning': { title: 'Federated Learning', desc: 'Privacy-Preserving Model Aggregation' },
};

const Navbar = ({ toggleSidebar }: { toggleSidebar: () => void }) => {
  const location = useLocation();
  const meta = ROUTE_META[location.pathname] || { title: 'Dashboard', desc: '' };
  
  const { status: contextStatus } = useSimulation();
  const simStatus = contextStatus?.status || 'idle';
  const [isBackendUp, setIsBackendUp] = useState<boolean>(true);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        await fetchHealth();
        setIsBackendUp(true);
      } catch {
        setIsBackendUp(false);
      }
    };
    checkStatus();
    const int = setInterval(checkStatus, 5000);
    return () => clearInterval(int);
  }, []);

  return (
    <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-4 lg:px-8 z-10 sticky top-0 shadow-sm">
      <div className="flex items-center gap-4">
        <button 
          className="lg:hidden p-2 -ml-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors rounded-lg"
          onClick={toggleSidebar}
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="hidden sm:block">
          <h1 className="text-lg font-bold text-slate-800 leading-tight">{meta.title}</h1>
          <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">{meta.desc}</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-semibold
          ${simStatus === 'running' ? 'bg-amber-50 border-amber-200 text-amber-700' 
            : simStatus === 'completed' ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
            : simStatus === 'failed' ? 'bg-red-50 border-red-200 text-red-700'
            : 'bg-slate-50 border-slate-200 text-slate-600'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span className="capitalize">{simStatus === 'idle' ? 'Ready' : simStatus}</span>
        </div>

        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-semibold
          ${isBackendUp ? 'bg-cyan-50 border-cyan-200 text-cyan-700' : 'bg-red-50 border-red-200 text-red-700'}`}
        >
          {isBackendUp ? <CheckCircle2 className="w-3.5 h-3.5" /> : <ServerCrash className="w-3.5 h-3.5" />}
          <span>{isBackendUp ? 'Backend Connected' : 'Backend Disconnected'}</span>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
