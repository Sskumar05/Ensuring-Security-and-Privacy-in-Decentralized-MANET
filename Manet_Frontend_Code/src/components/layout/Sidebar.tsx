import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Network, ShieldAlert, Route, BrainCircuit, Activity, Menu, X, PlayCircle, ShieldCheck, Database } from 'lucide-react';

const NAV_GROUPS = [
  {
    title: 'Overview',
    items: [
      { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    ]
  },
  {
    title: 'Simulation',
    items: [
      { name: 'Simulation', path: '/simulation', icon: PlayCircle },
      { name: 'Network Topology', path: '/network', icon: Network },
    ]
  },
  {
    title: 'Security',
    items: [
      { name: 'Trust Analysis', path: '/ml-detection', icon: BrainCircuit },
      { name: 'Route Recovery', path: '/route-recovery', icon: Route },
    ]
  },
  {
    title: 'Analytics',
    items: [
      { name: 'Performance Metrics', path: '/performance', icon: Activity },
      { name: 'Federated Learning', path: '/federated-learning', icon: Database },
    ]
  }
];

const Sidebar = ({ isOpen, toggleSidebar }: { isOpen: boolean; toggleSidebar: () => void }) => {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 z-20 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={toggleSidebar}
        />
      )}
      
      {/* Sidebar container */}
      <aside className={`
        fixed top-0 left-0 z-30 h-screen bg-[#0f172a] text-slate-300 w-64 border-r border-slate-800
        transition-transform duration-300 ease-in-out flex flex-col shadow-2xl lg:shadow-none
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Logo area */}
        <div className="h-16 flex items-center px-6 border-b border-slate-800 shrink-0 bg-[#0f172a]">
          <div className="flex items-center gap-3 text-white">
            <div className="bg-cyan-500/20 p-1.5 rounded-lg border border-cyan-500/30">
              <ShieldCheck className="h-5 w-5 text-cyan-400" />
            </div>
            <div>
              <span className="block font-bold text-[15px] leading-tight tracking-tight text-white">MANET</span>
              <span className="block text-[10px] font-semibold tracking-wider text-cyan-400 uppercase">Security System</span>
            </div>
          </div>
          <button className="lg:hidden ml-auto text-slate-400 hover:text-white transition-colors p-1" onClick={toggleSidebar}>
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-8 scrollbar-thin scrollbar-thumb-slate-700">
          {NAV_GROUPS.map((group, groupIdx) => (
            <div key={groupIdx}>
              <h3 className="px-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                {group.title}
              </h3>
              <div className="space-y-1">
                {group.items.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) => `
                      flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
                      ${isActive 
                        ? 'bg-cyan-500/10 text-cyan-400 shadow-[inset_2px_0_0_0_rgba(34,211,238,1)]' 
                        : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'}
                    `}
                    onClick={() => {
                      if (window.innerWidth < 1024) toggleSidebar();
                    }}
                  >
                    <item.icon className={`h-4 w-4 ${window.location.pathname === item.path ? 'text-cyan-400' : 'text-slate-500'}`} />
                    {item.name}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </div>
        
        {/* Footer info */}
        <div className="p-5 border-t border-slate-800 bg-slate-900/50">
          <p className="font-semibold text-slate-300 text-xs mb-1">Final-Year Project</p>
          <p className="text-[10px] text-slate-500 leading-relaxed">Ensuring Security and Privacy in Decentralized MANETs</p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
