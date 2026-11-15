import React, { useState, useEffect } from 'react';
import { 
  Network, Server, AlertTriangle, CheckCircle2, 
  XCircle, ShieldAlert, Activity, Route, Circle, ArrowRight, Radio 
} from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';

const NetworkTopology = () => {
  const { topology, prevention: summary, route: routeData, loading, error } = useSimulation();

  if (loading) return <div className="p-10 text-[#777B8C] text-center font-medium">Loading Network Topology...</div>;
  if (error) return <div className="p-10 text-[#D92D41] text-center font-medium">{error}</div>;
  if (!topology || topology.nodes.length === 0) {
    return (
      <div className="p-10 text-center max-w-2xl mx-auto bg-white rounded-2xl border border-[#E8EAF2] shadow-[0_2px_12px_rgba(37,42,66,0.03)] mt-8">
        <AlertTriangle className="w-12 h-12 text-[#B45309] mx-auto mb-4" />
        <h2 className="text-xl font-bold text-[#252A42]">No Network Data Available</h2>
        <p className="text-[#777B8C] mt-2 text-sm">Run a simulation to generate the network topology coordinate layout.</p>
      </div>
    );
  }

  const totalNodes = topology.nodes.length;
  const maliciousNodesList = topology.nodes.filter(n => n.status === 'malicious').map(n => n.id);
  const maliciousCount = maliciousNodesList.length;
  const activeCount = totalNodes - maliciousCount;

  const sourceNode = summary?.sourceNode ?? routeData?.source_node ?? 0;
  const destNode = summary?.destinationNode ?? routeData?.destination_node ?? (totalNodes - 1);

  // STRICT FRONTEND VALIDATION
  let activeRoute: number[] = [];
  if (routeData && routeData.route_nodes && routeData.route_nodes.length >= 2) {
    const rNodes = routeData.route_nodes;
    const malNodes = routeData.maliciousNodes || maliciousNodesList;
    
    // Mandatory invariant: set(route) ∩ set(maliciousNodes) == empty
    const hasMalicious = rNodes.some(n => malNodes.includes(n));
    if (rNodes[0] === sourceNode && rNodes[rNodes.length - 1] === destNode && !hasMalicious && routeData.status === "safe_route_found") {
      activeRoute = rNodes;
    }
  }

  const isMalicious = (id: number) => maliciousNodesList.includes(id);
  const isSource = (id: number) => id === sourceNode;
  const isDest = (id: number) => id === destNode;
  const isRouteNode = (id: number) => activeRoute.includes(id);

  // Node visual layout calculation
  const nodeVisuals: { [id: number]: {x: number, y: number} } = {};
  
  if (topology.nodes_pos && topology.nodes.length > 0) {
    // Deterministic Oval Network Layout
    const numNodes = topology.nodes.length;
    const centerX = 50;
    const centerY = 50;
    
    const rx = 38; 
    const ry = 34; 
    
    const srcId = summary?.sourceNode ?? routeData?.source_node ?? 0;
    const destId = summary?.destinationNode ?? routeData?.destination_node ?? (numNodes - 1);
    
    nodeVisuals[srcId] = { x: centerX - rx - 4, y: centerY };
    nodeVisuals[destId] = { x: centerX + rx + 4, y: centerY };
    
    const otherNodes = topology.nodes.filter(n => n.id !== srcId && n.id !== destId);
    
    if (otherNodes.length > 0) {
      otherNodes.sort((a, b) => a.id - b.id);
      
      const topNodes: any[] = [];
      const bottomNodes: any[] = [];
      
      otherNodes.forEach((n, idx) => {
        if (idx % 2 === 0) {
          topNodes.push(n);
        } else {
          bottomNodes.push(n);
        }
      });
      
      const placeArc = (nodes: any[], isTop: boolean) => {
        const count = nodes.length;
        if (count === 0) return;
        
        const padding = Math.PI / 9; 
        const startAngle = isTop ? (Math.PI - padding) : (Math.PI + padding);
        const endAngle = isTop ? padding : (2 * Math.PI - padding);
        
        nodes.forEach((n, idx) => {
          let t = 0.5;
          if (count > 1) {
            t = idx / (count - 1);
          }
          
          const angle = startAngle + t * (endAngle - startAngle);
          
          nodeVisuals[n.id] = {
            x: centerX + rx * Math.cos(angle),
            y: centerY - ry * Math.sin(angle)
          };
        });
      };
      
      placeArc(topNodes, true);
      placeArc(bottomNodes, false);
    }
  }

  const noSafeRoute = routeData?.status === "no_safe_route" || (routeData?.route_nodes?.length === 0 && !routeData?.route_available);

  return (
    <div className="max-w-7xl mx-auto pb-12 space-y-6 animate-in fade-in duration-300">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#252A42] tracking-tight">Ad-Hoc Network Topology & Node Layout</h1>
          <p className="text-[#777B8C] mt-1 text-sm font-normal">Real-time coordinate visualization of simulated MANET nodes, link status, and active paths</p>
        </div>
        
        {/* Status badges */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E6F7EF] border border-[#B7EBD0] text-[#0D824B] text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0D824B]"></span>
            Active
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EEF2FF] border border-[#E0E7FF] text-[#5141C9] text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#5141C9]"></span>
            {totalNodes} Nodes
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FCEAEC] border border-[#F8BCC3] text-[#D92D41] text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D92D41]"></span>
            {maliciousCount} Malicious
          </div>
        </div>
      </div>

      {/* Main Workspace Layout (3 Cols Canvas + 1 Col Info) */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        {/* Topology Workspace Canvas (Col span 3) */}
        <div className="lg:col-span-3 bg-white rounded-2xl shadow-[0_2px_12px_rgba(37,42,66,0.03)] border border-[#E8EAF2] overflow-hidden flex flex-col">
          
          {/* Card Header */}
          <div className="px-6 py-5 border-b border-[#E8EAF2] flex flex-wrap items-center justify-between gap-4 bg-white">
            <div>
              <h2 className="text-base font-bold text-[#252A42]">Physical Graph Simulation Layout</h2>
              <p className="text-xs text-[#777B8C] mt-0.5">Live Discrete-Event Environment ({totalNodes} nodes configured)</p>
            </div>
            <div className="text-xs font-medium text-[#777B8C] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#5141C9] animate-pulse"></span>
              Live Coordinate Sync
            </div>
          </div>
          
          {/* Interactive Graph Canvas */}
          <div className="relative w-full bg-white flex-1" style={{ minHeight: '560px' }}>
            {/* Grid Pattern */}
            <div className="absolute inset-0 pointer-events-none" style={{
              backgroundImage: 'radial-gradient(#E8EAF2 1.5px, transparent 1.5px)',
              backgroundSize: '30px 30px',
              opacity: 0.7
            }}></div>

            {topology.nodes_pos && (
              <>
                {/* SVG for Edges */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
                  <style>
                    {`
                      @keyframes routeFlow {
                        from { stroke-dashoffset: 24; }
                        to { stroke-dashoffset: 0; }
                      }
                      .flowing-route {
                        stroke-dasharray: 8 8;
                        animation: routeFlow 1s linear infinite;
                      }
                    `}
                  </style>
                  <defs>
                    <marker id="arrowhead" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                      <polygon points="0 0, 6 3, 0 6" fill="#5141C9" />
                    </marker>
                  </defs>

                  {/* Normal Connectivity Edges */}
                  {topology.network_edges?.map((edge, idx) => {
                    let u, v;
                    if (Array.isArray(edge)) {
                      [u, v] = edge;
                    } else if (edge && typeof edge === 'object') {
                      u = (edge as any).source;
                      v = (edge as any).target;
                    }
                    if (u === undefined || v === undefined) return null;

                    const posU = nodeVisuals[u];
                    const posV = nodeVisuals[v];
                    if (!posU || !posV) return null;
                    
                    const inRoute = isRouteNode(u) && isRouteNode(v);
                    if (inRoute) return null;

                    return (
                      <line 
                        key={`edge-${idx}`} 
                        x1={`${posU.x}%`} y1={`${posU.y}%`} 
                        x2={`${posV.x}%`} y2={`${posV.y}%`} 
                        stroke="#CBD5E1" 
                        strokeWidth="1.5"
                        strokeDasharray="4 4"
                        opacity="0.6"
                      />
                    );
                  })}

                  {/* Active Route Edges */}
                  {activeRoute.length >= 2 && activeRoute.map((nodeId, idx) => {
                    if (idx === activeRoute.length - 1) return null;
                    const nextId = activeRoute[idx + 1];
                    const posU = nodeVisuals[nodeId];
                    const posV = nodeVisuals[nextId];
                    if (!posU || !posV) return null;

                    return (
                      <g key={`route-${idx}`}>
                        <line 
                          x1={`${posU.x}%`} y1={`${posU.y}%`} 
                          x2={`${posV.x}%`} y2={`${posV.y}%`} 
                          stroke="#5141C9" 
                          strokeWidth="2.5"
                          markerEnd="url(#arrowhead)"
                        />
                        <line 
                          x1={`${posU.x}%`} y1={`${posU.y}%`} 
                          x2={`${posV.x}%`} y2={`${posV.y}%`} 
                          stroke="rgba(255, 255, 255, 0.7)" 
                          strokeWidth="2.5"
                          className="flowing-route"
                        />
                      </g>
                    );
                  })}
                </svg>

                {/* Nodes */}
                {topology.nodes.map(node => {
                  const pos = nodeVisuals[node.id];
                  if (!pos) return null;
                  
                  const malicious = isMalicious(node.id);
                  const source = isSource(node.id);
                  const dest = isDest(node.id);

                  let nodeBg = "bg-[#5141C9]";
                  let nodeRing = "";
                  let labelColor = "text-[#777B8C]";
                  let labelRoleColor = "text-[#5141C9]";
                  let roleText = "";
                  let shadow = "";

                  if (malicious) {
                    nodeBg = "bg-[#D92D41]";
                    labelColor = "text-[#D92D41]";
                    labelRoleColor = "text-[#D92D41]";
                    roleText = "MALICIOUS";
                    shadow = "shadow-[0_0_30px_rgba(217,45,65,0.35)]";
                  } else if (source) {
                    nodeBg = "bg-[#5141C9]";
                    nodeRing = "ring-2 ring-offset-4 ring-[#5141C9]/40 ring-dashed";
                    labelRoleColor = "text-[#5141C9]";
                    roleText = "SOURCE";
                  } else if (dest) {
                    nodeBg = "bg-[#0D824B]";
                    nodeRing = "ring-2 ring-offset-4 ring-[#0D824B]/40 ring-dashed";
                    labelRoleColor = "text-[#0D824B]";
                    roleText = "DESTINATION";
                  }

                  return (
                    <div 
                      key={node.id} 
                      className="absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10"
                      style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                    >
                      <div className={`relative flex items-center justify-center w-12 h-12 rounded-full text-white font-bold text-sm shadow-md transition-transform hover:scale-105 cursor-pointer ${nodeBg} ${nodeRing} ${shadow}`}>
                        {malicious ? (
                          <ShieldAlert className="w-6 h-6 text-white" />
                        ) : (
                          <span>{node.id}</span>
                        )}
                        
                        {!malicious && (
                          <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-[#0D824B] border-2 border-white rounded-full"></div>
                        )}
                      </div>

                      <div className="mt-2.5 flex flex-col items-center">
                        <span className={`text-[11px] font-bold ${labelColor}`}>Node {node.id}</span>
                        {roleText && (
                          <span className={`text-[9px] font-black tracking-widest uppercase mt-0.5 ${labelRoleColor}`}>{roleText}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </>
            )}
          </div>

          {/* Route Status Footer */}
          <div className="px-6 py-4.5 bg-white border-t border-[#E8EAF2] flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="mt-1">
                <Route className="w-5 h-5 text-[#5141C9]" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#252A42]">Negotiated Path <span className="text-[#777B8C] font-normal">(from NS-3 trace)</span></h3>
                <div className="flex items-center gap-1.5 mt-1.5 text-xs text-[#777B8C] font-medium">
                  {noSafeRoute ? (
                    <>
                      <XCircle className="w-3.5 h-3.5 text-[#D92D41]" />
                      <span className="text-[#D92D41]">A trusted physical path exists, but NS-3 AODV failed to discover it (route dropped/timeout).</span>
                    </>
                  ) : activeRoute.length > 0 ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#0D824B]" />
                      <div className="flex items-center gap-2 text-[#252A42] font-semibold flex-wrap">
                        {activeRoute.map((node, i) => (
                          <React.Fragment key={i}>
                            <span className="bg-[#F5F6FC] px-2.5 py-0.5 rounded-md border border-[#E8EAF2]">Node {node}</span>
                            {i < activeRoute.length - 1 && <ArrowRight className="w-3 h-3 text-[#777B8C]" />}
                          </React.Fragment>
                        ))}
                      </div>
                    </>
                  ) : (
                    <>
                      <Circle className="w-3.5 h-3.5 text-[#777B8C]" />
                      <span>Route trace not available or simulation not run.</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Dynamic Status Box */}
            <div className="shrink-0">
              {noSafeRoute ? (
                <div className="bg-[#FCEAEC] border border-[#F8BCC3] rounded-xl px-4 py-3 flex items-start gap-3 max-w-sm">
                  <ShieldAlert className="w-5 h-5 text-[#D92D41] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-[#D92D41]">No Trusted Route</p>
                    <p className="text-[10px] leading-tight text-[#D92D41] font-medium mt-0.5">Physical path unavailable due to malicious node quarantine.</p>
                  </div>
                </div>
              ) : activeRoute.length > 0 ? (
                <div className="bg-[#E6F7EF] border border-[#B7EBD0] rounded-xl px-4 py-3 flex items-start gap-3 max-w-sm">
                  <CheckCircle2 className="w-5 h-5 text-[#0D824B] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-[#0D824B]">Safe Route Established</p>
                    <p className="text-[10px] leading-tight text-[#0D824B] font-medium mt-0.5">Negotiated and verified by NS-3 engine.</p>
                  </div>
                </div>
              ) : null}
            </div>
          </div>

        </div>

        {/* Right Info Panels (Col span 1) */}
        <div className="space-y-6">
          
          {/* Node Details Card */}
          <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(37,42,66,0.03)] border border-[#E8EAF2] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E8EAF2] flex items-center gap-2.5">
              <div className="bg-[#EEF2FF] border border-[#E0E7FF] p-2 rounded-lg text-[#5141C9]">
                <Activity className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-[#252A42]">Node Telemetry</h3>
            </div>
            
            <div className="p-5 space-y-3.5">
              <div className="flex justify-between items-center text-sm py-1 border-b border-[#E8EAF2]/60">
                <span className="text-[#777B8C] font-medium">Total Topology Nodes</span>
                <span className="font-bold text-[#252A42] font-mono">{totalNodes}</span>
              </div>
              <div className="flex justify-between items-center text-sm py-1 border-b border-[#E8EAF2]/60">
                <span className="text-[#777B8C] font-medium">Active Safe Relays</span>
                <span className="font-bold text-[#0D824B] font-mono">{activeCount}</span>
              </div>
              <div className="flex justify-between items-center text-sm py-1 border-b border-[#E8EAF2]/60">
                <span className="text-[#777B8C] font-medium">Malicious Attackers</span>
                <span className="font-bold text-[#D92D41] font-mono">{maliciousCount}</span>
              </div>
              
              <div className="pt-2 flex justify-between items-center text-sm">
                <span className="text-[#777B8C] font-medium">Source Node</span>
                <span className="px-2.5 py-0.5 bg-[#EEF2FF] text-[#5141C9] border border-[#E0E7FF] rounded-md text-xs font-bold">Node {sourceNode}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-[#777B8C] font-medium">Destination Node</span>
                <span className="px-2.5 py-0.5 bg-[#E6F7EF] text-[#0D824B] border border-[#B7EBD0] rounded-md text-xs font-bold">Node {destNode}</span>
              </div>

              <div className="pt-3 border-t border-[#E8EAF2]">
                <span className="text-xs text-[#777B8C] font-semibold mb-2 block">Malicious Attackers</span>
                <div className="flex flex-wrap gap-2">
                  {maliciousNodesList.length > 0 ? (
                    maliciousNodesList.map(m => (
                      <span key={m} className="px-2.5 py-0.5 bg-[#FCEAEC] text-[#D92D41] border border-[#F8BCC3] rounded-md text-xs font-bold">
                        Node {m}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-[#777B8C] font-medium">None</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Legend Card */}
          <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(37,42,66,0.03)] border border-[#E8EAF2] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E8EAF2] flex items-center gap-2.5">
              <div className="bg-[#EEF2FF] border border-[#E0E7FF] p-2 rounded-lg text-[#5141C9]">
                <Circle className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-[#252A42]">Visual Legend</h3>
            </div>
            
            <div className="p-5 space-y-3.5">
              <div className="flex items-center gap-3">
                <div className="w-3.5 h-3.5 rounded-full bg-[#5141C9] shrink-0"></div>
                <span className="text-xs font-semibold text-[#777B8C]">Active / Relay Node</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-3.5 h-3.5 rounded-full bg-[#D92D41] shrink-0"></div>
                <span className="text-xs font-semibold text-[#777B8C]">Malicious Node (Isolated)</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-3.5 h-3.5 rounded-full bg-[#0D824B] shrink-0"></div>
                <span className="text-xs font-semibold text-[#777B8C]">Destination Node</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-3.5 h-3.5 rounded-full border-2 border-[#5141C9] bg-[#EEF2FF] shrink-0"></div>
                <span className="text-xs font-semibold text-[#777B8C]">Source Node</span>
              </div>
              
              <div className="pt-2 border-t border-[#E8EAF2]"></div>
              
              <div className="flex items-center gap-3">
                <div className="w-6 border-b-2 border-dashed border-[#CBD5E1] shrink-0"></div>
                <span className="text-xs font-semibold text-[#777B8C]">Network Ad-hoc Link</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-6 flex items-center shrink-0">
                  <div className="w-full h-0.5 bg-[#5141C9] relative">
                    <div className="absolute right-0 -top-[3px] w-0 h-0 border-l-[4px] border-l-[#5141C9] border-t-[3.5px] border-t-transparent border-b-[3.5px] border-b-transparent"></div>
                  </div>
                </div>
                <span className="text-xs font-semibold text-[#777B8C]">Negotiated Safe Path (NS-3)</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default NetworkTopology;
