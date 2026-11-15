import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, Activity, ServerCrash, CheckCircle2 } from 'lucide-react';
import { fetchHealth } from '../../services/apiService';
import { useSimulation } from '../../context/SimulationContext';

const ROUTE_META: Record<string, { title: string, desc: string }> = {
  '/': { title: 'Dashboard', desc: 'MANET Security Overview & Key Performance Indicators' },
  '/simulation': { title: 'Simulation Control', desc: 'Configure and execute NS-3 network scenarios' },
  '/network': { title: 'Network Topology', desc: 'Real-time physical coordinate visualization' },
  '/trust-analysis': { title: 'Trust Analysis', desc: 'LSTM-based malicious node detection & behavioral analytics' },
  '/route-recovery': { title: 'Route Recovery', desc: 'AODV routing with Geographic Request Zone' },
  '/performance': { title: 'Performance Metrics', desc: 'Detailed Quality-of-Service & residual energy evaluation' },
  '/federated-learning': { title: 'Federated Learning', desc: 'Privacy-preserving decentralized model aggregation' },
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
    <header className="h-20 bg-white border-b border-[#E8EAF2] flex items-center justify-between px-5 lg:px-8 z-10 sticky top-0 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
      <div className="flex items-center gap-4">
        <button 
          className="lg:hidden p-2 -ml-2 text-slate-500 hover:text-slate-800 hover:bg-[#F5F6FC] transition-colors rounded-xl"
          onClick={toggleSidebar}
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#252A42] leading-tight tracking-tight">{meta.title}</h1>
          <p className="hidden sm:block text-xs font-normal text-[#777B8C] mt-0.5">{meta.desc}</p>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        {/* Dynamic Simulation Status Pill */}
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border
          ${simStatus === 'running' 
            ? 'bg-[#FFF4DF] border-[#FFE0A3] text-[#B45309]' 
            : simStatus === 'completed' 
            ? 'bg-[#E6F7EF] border-[#B7EBD0] text-[#0D824B]'
            : simStatus === 'failed' 
            ? 'bg-[#FCEAEC] border-[#F8BCC3] text-[#D92D41]'
            : 'bg-[#F5F6FC] border-[#E8EAF2] text-[#777B8C]'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span className="capitalize">{simStatus === 'idle' ? 'Ready' : simStatus}</span>
        </div>

        {/* Backend Connectivity Status Pill */}
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border
          ${isBackendUp 
            ? 'bg-[#E6F7EF] border-[#B7EBD0] text-[#0D824B]' 
            : 'bg-[#FCEAEC] border-[#F8BCC3] text-[#D92D41]'}`}
        >
          {isBackendUp ? <CheckCircle2 className="w-3.5 h-3.5" /> : <ServerCrash className="w-3.5 h-3.5" />}
          <span className="hidden md:inline">{isBackendUp ? 'Connected' : 'Disconnected'}</span>
        </div>

        {/* Profile / Admin Area Matching Reference */}
        <div className="hidden sm:flex items-center gap-3 pl-2 border-l border-[#E8EAF2]">
          <div className="w-9 h-9 rounded-full bg-[#EEF2FF] border border-[#E0E7FF] flex items-center justify-center text-[#5141C9] font-bold text-xs shadow-xs">
            AD
          </div>
          <div className="text-left hidden md:block">
            <span className="block text-xs font-bold text-[#252A42] leading-tight">Admin</span>
            {/* <span className="block text-[11px] text-[#777B8C] font-medium">Research Node</span> */}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
