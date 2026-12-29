import React from 'react';
import { 
  Network, ShieldAlert, ShieldCheck, AlertTriangle, 
  ArrowRight, CheckCircle, XCircle, Info, Compass, Layers 
} from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';

const RouteRecovery = () => {
  const { route: routeData, prevention: summary, topology, loading } = useSimulation();

  if (loading) return <div className="p-10 text-[#777B8C] text-center font-medium">Loading Route Recovery Analytics...</div>;

  if (!summary || !topology) {
    return (
      <div className="p-10 text-center max-w-2xl mx-auto bg-white rounded-2xl border border-[#E8EAF2] shadow-[0_2px_12px_rgba(37,42,66,0.03)] mt-8">
        <AlertTriangle className="w-12 h-12 text-[#B45309] mx-auto mb-4" />
        <h2 className="text-xl font-bold text-[#252A42]">No Route Data Available</h2>
        <p className="text-[#777B8C] mt-2 text-sm">Run a simulation with malicious nodes to view route recovery metrics.</p>
      </div>
    );
  }

  const restrictedNodes = summary.blocked_or_restricted_nodes || [];
  const sourceNode = routeData?.source_node ?? summary.source;
  const destNode = routeData?.destination_node ?? summary.destination;
  
  // STRICT FRONTEND VALIDATION
  let activeRoute: number[] = [];
  if (routeData && routeData.route_nodes && routeData.route_nodes.length >= 2) {
    const rNodes = routeData.route_nodes;
    const malNodes = routeData.maliciousNodes || [];
    
    // Mandatory invariant: set(route) ∩ set(maliciousNodes) == empty
    const hasMalicious = rNodes.some(n => malNodes.includes(n));
    if (rNodes[0] === sourceNode && rNodes[rNodes.length - 1] === destNode && !hasMalicious && routeData.status === "safe_route_found") {
      activeRoute = rNodes;
    }
  }
  
  const originalRoute = summary.original_route && summary.original_route.length > 0
    ? summary.original_route.map((r: any) => typeof r === 'number' ? r : parseInt(r.toString().split('.').pop() || '0') - 1)
    : [];

  const isSuccessful = activeRoute.length > 0;

  // Render a topology minimap
  const TopologyMinimap = ({ 
    nodes, 
    edges, 
    positions, 
    path, 
    title, 
    subtitle,
    isRecovered
  }: any) => {
    if (!positions || Object.keys(positions).length === 0) {
      return (
        <div className="bg-[#F5F6FC] border border-[#E8EAF2] rounded-xl p-8 text-center flex flex-col items-center justify-center h-64">
          <XCircle className="w-8 h-8 text-[#777B8C] mb-2" />
          <p className="text-sm font-semibold text-[#777B8C]">{title} unavailable</p>
        </div>
      );
    }

    let minX = Infinity, minY = Infinity;
    let maxX = -Infinity, maxY = -Infinity;

    Object.values(positions).forEach((pos: any) => {
      if (Array.isArray(pos)) {
        if (pos[0] < minX) minX = pos[0];
        if (pos[1] < minY) minY = pos[1];
        if (pos[0] > maxX) maxX = pos[0];
        if (pos[1] > maxY) maxY = pos[1];
      }
    });

    if (maxX === minX) { maxX += 100; minX -= 100; }
    if (maxY === minY) { maxY += 100; minY -= 100; }

    const padX = (maxX - minX) * 0.15;
    const padY = (maxY - minY) * 0.15;
    
    const plotMinX = minX - padX;
    const plotMaxX = maxX + padX;
    const plotMinY = minY - padY;
    const plotMaxY = maxY + padY;

    const rangeX = plotMaxX - plotMinX;
    const rangeY = plotMaxY - plotMinY;

    const vPos: any = {};
    nodes.forEach((n: any) => {
      const pos = positions[n.id];
      if (pos && Array.isArray(pos)) {
        let vx = ((pos[0] - plotMinX) / rangeX) * 100;
        let vy = ((pos[1] - plotMinY) / rangeY) * 100;
        vx = Math.max(5, Math.min(95, vx));
        vy = Math.max(5, Math.min(95, vy));
        vPos[n.id] = { x: vx, y: vy };
      }
    });

    return (
      <div>
        <div className="mb-3.5 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#252A42]">{title}</h3>
            <p className="text-xs text-[#777B8C]">{subtitle}</p>
          </div>
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
            isRecovered ? "bg-[#E6F7EF] border-[#B7EBD0] text-[#0D824B]" : "bg-[#EEF2FF] border-[#E0E7FF] text-[#5141C9]"
          }`}>
            {isRecovered ? "Trust-Enforced" : "Initial Route"}
          </span>
        </div>
        
        <div className="relative w-full h-64 bg-[#F5F6FC] rounded-xl border border-[#E8EAF2] overflow-hidden">
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(#CBD5E1 1px, transparent 1px)',
            backgroundSize: '20px 20px',
            opacity: 0.6
          }}></div>

          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            {edges?.map((edge: any, idx: number) => {
              let u, v;
              if (Array.isArray(edge)) {
                [u, v] = edge;
              } else if (edge && typeof edge === 'object') {
                u = edge.source;
                v = edge.target;
              }
              if (u === undefined || v === undefined) return null;

              const posU = vPos[u];
              const posV = vPos[v];
              if (!posU || !posV) return null;
              
              let inPath = false;
              for (let i = 0; i < path.length - 1; i++) {
                if ((path[i] === u && path[i+1] === v) || (path[i] === v && path[i+1] === u)) {
                  inPath = true;
                  break;
                }
              }

              return (
                <line 
                  key={idx} 
                  x1={`${posU.x}%`} y1={`${posU.y}%`} 
                  x2={`${posV.x}%`} y2={`${posV.y}%`} 
                  stroke={inPath ? (isRecovered ? "#0D824B" : "#5141C9") : "#CBD5E1"} 
                  strokeWidth={inPath ? "2.5" : "1.5"}
                  strokeDasharray={inPath ? "none" : "4 4"}
                  opacity={inPath ? 1 : 0.6}
                />
              );
            })}
          </svg>

          {nodes.map((node: any) => {
            const pos = vPos[node.id];
            if (!pos) return null;
            
            const isRestricted = restrictedNodes.includes(node.id) || node.status === 'malicious';
            const isSrc = node.id === sourceNode;
            const isDst = node.id === destNode;
            
            let ringColor = "border-[#E8EAF2]";
            let bgColor = "bg-white";
            let dotColor = "bg-[#777B8C]";
            
            if (isRestricted) {
              ringColor = "border-[#F8BCC3]";
              bgColor = "bg-[#FCEAEC]";
              dotColor = "bg-[#D92D41]";
            } else if (isSrc) {
              ringColor = "border-[#5141C9]/30";
              bgColor = "bg-[#EEF2FF]";
              dotColor = "bg-[#5141C9]";
            } else if (isDst) {
              ringColor = "border-[#B7EBD0]";
              bgColor = "bg-[#E6F7EF]";
              dotColor = "bg-[#0D824B]";
            }

            return (
              <div 
                key={node.id} 
                className="absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              >
                <div className="absolute -top-5 opacity-90 whitespace-nowrap">
                  <p className="font-bold text-[#252A42] text-[9px]">Node {node.id}</p>
                </div>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 shadow-xs z-10 ${ringColor} ${bgColor}`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${dotColor}`}></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#252A42] tracking-tight">Route Recovery & Geographic Zone Analysis</h1>
          <p className="text-[#777B8C] mt-1 text-sm font-normal">AODV reactive routing with Location-Aided Routing (LAR) Request Zones and malicious node quarantine</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E8EAF2] text-xs font-semibold text-[#252A42] shadow-xs">
            <Compass className="w-4 h-4 text-[#5141C9]" />
            <span>Geographic Zone Active</span>
          </div>
        </div>
      </div>

      {/* Top 4 KPI Cards matching reference */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl border border-[#E8EAF2] shadow-[0_2px_12px_rgba(37,42,66,0.03)] p-5.5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#777B8C] uppercase tracking-wider mb-2">Total Topology Nodes</p>
            <p className="text-2xl sm:text-3xl font-bold text-[#252A42] tracking-tight font-mono mb-2">{summary.total_nodes ?? topology.nodes.length}</p>
            <span className="text-xs text-[#777B8C] font-medium">simulated ad-hoc network</span>
          </div>
          <div className="w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center bg-[#EEF2FF] text-[#5141C9]">
            <Network className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8EAF2] shadow-[0_2px_12px_rgba(37,42,66,0.03)] p-5.5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#777B8C] uppercase tracking-wider mb-2">Malicious Excluded</p>
            <p className="text-2xl sm:text-3xl font-bold text-[#D92D41] tracking-tight font-mono mb-2">{summary.malicious_nodes_count ?? 0}</p>
            <span className="text-xs text-[#777B8C] font-medium">isolated from routing table</span>
          </div>
          <div className="w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center bg-[#FCEAEC] text-[#D92D41]">
            <ShieldAlert className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8EAF2] shadow-[0_2px_12px_rgba(37,42,66,0.03)] p-5.5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#777B8C] uppercase tracking-wider mb-2">Recovered Hop Count</p>
            <p className="text-2xl sm:text-3xl font-bold text-[#252A42] tracking-tight font-mono mb-2">
              {summary.recovered_hop_count && summary.recovered_hop_count > 0 ? summary.recovered_hop_count : (activeRoute.length > 0 ? activeRoute.length - 1 : 'N/A')}
            </p>
            <span className="text-xs text-[#777B8C] font-medium">end-to-end traversal hops</span>
          </div>
          <div className="w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center bg-[#EEF2FF] text-[#5141C9]">
            <Compass className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8EAF2] shadow-[0_2px_12px_rgba(37,42,66,0.03)] p-5.5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#777B8C] uppercase tracking-wider mb-2">Recovery Status</p>
            <p className={`text-2xl sm:text-3xl font-bold tracking-tight mb-2 ${summary.recovery_success ? 'text-[#0D824B]' : 'text-[#252A42]'}`}>
              {summary.recovery_success ? 'Success' : 'Not Required'}
            </p>
            <span className="text-xs text-[#777B8C] font-medium">Trust + LAR Zone applied</span>
          </div>
          <div className={`w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center ${summary.recovery_success ? 'bg-[#E6F7EF] text-[#0D824B]' : 'bg-[#F5F6FC] text-[#777B8C]'}`}>
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Route Visualization Workbench (2 Cols) */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-[0_2px_12px_rgba(37,42,66,0.03)] border border-[#E8EAF2] overflow-hidden">
          <div className="px-6 py-5 border-b border-[#E8EAF2] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-[#EEF2FF] border border-[#E0E7FF] p-2 rounded-xl">
                <Network className="w-5 h-5 text-[#5141C9]" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#252A42]">Route Visualization Workbench</h2>
                <p className="text-xs text-[#777B8C] mt-0.5">Physical graph comparison before and after malicious quarantine</p>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-4 text-xs font-semibold text-[#777B8C]">
              <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-slate-400"></span> Normal</div>
              <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#5141C9]"></span> Source</div>
              <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#0D824B]"></span> Destination</div>
              <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#D92D41]"></span> Malicious</div>
            </div>
          </div>
          
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            {originalRoute.length > 0 ? (
              <TopologyMinimap 
                nodes={topology.nodes} 
                edges={topology.network_edges} 
                positions={topology.nodes_pos} 
                path={originalRoute}
                title="Original Route"
                subtitle="Before Trust Application"
                isRecovered={false}
              />
            ) : (
              <div className="flex flex-col items-center justify-center h-full min-h-64 bg-[#F5F6FC] rounded-xl border border-[#E8EAF2] border-dashed p-6 text-center">
                {isSuccessful ? (
                  <>
                    <CheckCircle className="w-8 h-8 text-[#0D824B] mb-2" />
                    <p className="text-sm font-semibold text-[#777B8C]">Safe route found after excluding malicious nodes.</p>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-8 h-8 text-[#D92D41] mb-2" />
                    <p className="text-sm font-semibold text-[#D92D41]">No safe route available after excluding malicious nodes.</p>
                  </>
                )}
              </div>
            )}

            {activeRoute.length > 0 ? (
              <TopologyMinimap 
                nodes={topology.nodes} 
                edges={topology.network_edges} 
                positions={topology.nodes_pos} 
                path={activeRoute}
                title="Recovered Route"
                subtitle="After Dynamic Node Restriction"
                isRecovered={true}
              />
            ) : (
              <div className="flex flex-col items-center justify-center h-full min-h-64 bg-[#F5F6FC] rounded-xl border border-[#E8EAF2] border-dashed">
                <XCircle className="w-8 h-8 text-[#777B8C] mb-2" />
                <p className="text-sm font-semibold text-[#777B8C]">Recovered route unavailable</p>
              </div>
            )}
          </div>
        </div>

        {/* Route Details Panel (1 Col) */}
        <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(37,42,66,0.03)] border border-[#E8EAF2] overflow-hidden self-start">
          <div className="px-6 py-5 border-b border-[#E8EAF2] flex items-center gap-3">
            <div className="bg-[#EEF2FF] border border-[#E0E7FF] p-2 rounded-xl">
              <CheckCircle className="w-5 h-5 text-[#5141C9]" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#252A42]">Route Telemetry</h2>
              <p className="text-xs text-[#777B8C] mt-0.5">Hop breakdown & protocol parameters</p>
            </div>
          </div>
          
          <div className="p-6 space-y-6">
            <div>
              <p className="text-xs font-semibold text-[#777B8C] uppercase tracking-wider mb-1">Routing Protocol</p>
              <p className="text-sm font-bold text-[#252A42]">AODV (with Geographic Request Zone)</p>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold text-[#777B8C] uppercase tracking-wider mb-1.5">Original Route Path</p>
                <div className="bg-[#F5F6FC] border border-[#E8EAF2] rounded-xl p-3 text-sm font-medium text-[#252A42] flex items-center flex-wrap gap-2">
                  {originalRoute.length > 0 ? originalRoute.map((node, i) => (
                    <React.Fragment key={i}>
                      <span className="font-semibold font-mono">Node {node}</span>
                      {i < originalRoute.length - 1 && <ArrowRight className="w-3.5 h-3.5 text-[#777B8C]" />}
                    </React.Fragment>
                  )) : (
                    <span className="text-[#777B8C]">Unavailable</span>
                  )}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#777B8C] uppercase tracking-wider mb-1.5">Recovered Safe Route Path</p>
                <div className={`rounded-xl p-3 text-sm font-medium flex items-center flex-wrap gap-2 border ${activeRoute.length > 0 ? 'bg-[#E6F7EF] text-[#0D824B] border-[#B7EBD0]' : 'bg-[#F5F6FC] text-[#777B8C] border-[#E8EAF2]'}`}>
                  {activeRoute.length > 0 ? activeRoute.map((node, i) => (
                    <React.Fragment key={i}>
                      <span className="font-semibold font-mono">Node {node}</span>
                      {i < activeRoute.length - 1 && <ArrowRight className="w-3.5 h-3.5 text-[#0D824B]" />}
                    </React.Fragment>
                  )) : (
                    <span>Unavailable</span>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E8EAF2] space-y-3.5">
              <div className="flex justify-between items-center text-sm">
                <span className="text-[#777B8C] font-medium">Recovered Hop Count</span>
                <span className="font-bold text-[#252A42] font-mono">
                  {summary.recovered_hop_count && summary.recovered_hop_count > 0 ? summary.recovered_hop_count : (activeRoute.length > 0 ? activeRoute.length - 1 : 'N/A')}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-[#777B8C] font-medium">Malicious Nodes Excluded</span>
                <span className="font-bold text-[#D92D41] font-mono">
                  {routeData?.maliciousNodes?.length ? routeData.maliciousNodes.join(', ') : 'None'}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-[#777B8C] font-medium">Restricted Nodes</span>
                <span className="font-bold text-[#B45309] font-mono">
                  {restrictedNodes.length > 0 ? restrictedNodes.length : 0}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-[#777B8C] font-medium">Geographic Request Zone</span>
                <span className="font-bold text-[#0D824B]">
                  {summary.routing_method?.includes('Geographic') || summary.routing_method?.includes('LAR') ? 'Enabled' : 'Unavailable'}
                </span>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default RouteRecovery;
