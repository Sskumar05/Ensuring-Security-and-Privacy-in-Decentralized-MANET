import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Network, ShieldAlert, Route, BrainCircuit, Activity, Menu, X, PlayCircle, ShieldCheck, Database, LogOut, History } from 'lucide-react';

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
      { name: 'Trust Analysis', path: '/trust-analysis', icon: BrainCircuit },
      { name: 'Route Recovery', path: '/route-recovery', icon: Route },
    ]
  },
  {
    title: 'Analytics',
    items: [
      { name: 'Performance Metrics', path: '/performance', icon: Activity },
      { name: 'Federated Learning', path: '/federated-learning', icon: Database },
      { name: 'Simulation History', path: '/history', icon: History },
    ]
  }
];

const Sidebar = ({ isOpen, toggleSidebar }: { isOpen: boolean; toggleSidebar: () => void }) => {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-[#171B38]/60 z-20 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={toggleSidebar}
        />
      )}
      
      {/* Sidebar container */}
      <aside className={`
        fixed top-0 left-0 z-30 h-screen bg-[#171B38] text-slate-300 w-64 border-r border-[#222744]
        transition-transform duration-300 ease-in-out flex flex-col shadow-2xl lg:shadow-none
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Logo area */}
        <div className="h-20 flex items-center justify-center px-4 border-b border-[#222744] shrink-0 bg-[#171B38] relative">
          <img 
            src="/assets/manet-logo.png" 
            alt="MANET Logo" 
            className="w-full max-w-[200px] h-auto max-h-[64px] object-contain"
          />
          <button 
            className="lg:hidden absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors p-1" 
            onClick={toggleSidebar}
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-7 scrollbar-thin scrollbar-thumb-slate-800">
          {NAV_GROUPS.map((group, groupIdx) => (
            <div key={groupIdx}>
              <h3 className="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2.5">
                {group.title}
              </h3>
              <div className="space-y-1.5">
                {group.items.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) => `
                      flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-sm font-medium transition-all duration-200
                      ${isActive 
                        ? 'bg-[#5141C9] text-white shadow-lg shadow-[#5141C9]/30 font-semibold' 
                        : 'text-slate-300 hover:bg-[#202545] hover:text-white'}
                    `}
                    onClick={() => {
                      if (window.innerWidth < 1024) toggleSidebar();
                    }}
                  >
                    {({ isActive }) => (
                      <>
                        <item.icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                        <span>{item.name}</span>
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </div>
        
        {/* Footer info / Logout area matching reference */}
        {/* <div className="p-4 border-t border-[#222744] bg-[#14172E]">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-[#202545] transition-colors cursor-pointer text-sm font-medium">
            <LogOut className="h-4 w-4 text-slate-400" />
            <span>Simulation Session</span>
          </div>
        </div> */}
      </aside>
    </>
  );
};

export default Sidebar;
