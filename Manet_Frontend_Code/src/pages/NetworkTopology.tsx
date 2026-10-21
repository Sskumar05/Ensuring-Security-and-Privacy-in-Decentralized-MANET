import React, { useState, useEffect } from 'react';
import { 
  Network, Server, AlertTriangle, CheckCircle2, 
  XCircle, ShieldAlert, Activity, Route, ZoomIn, 
  ZoomOut, Maximize, Circle, ArrowRight
} from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';

const NetworkTopology = () => {
  const { topology, prevention: summary, route: routeData, loading, error } = useSimulation();

  if (loading) return <div className="p-10 text-slate-500">Loading Topology...</div>;
  if (error) return <div className="p-10 text-red-500">{error}</div>;
  if (!topology || topology.nodes.length === 0) {
    return (
      <div className="p-10 text-center max-w-2xl mx-auto">
        <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-slate-800">No Network Data Available</h2>
        <p className="text-slate-500 mt-2">Run a simulation to generate the network topology.</p>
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

  // Determine bounds for normalization
  let minX = Infinity, minY = Infinity;
  let maxX = -Infinity, maxY = -Infinity;

  if (topology.nodes_pos) {
    Object.values(topology.nodes_pos).forEach((pos: any) => {
      if (Array.isArray(pos)) {
        const [x, y] = pos;
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    });
  }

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

  const nodeVisuals: { [id: number]: {x: number, y: number} } = {};
  
  if (topology.nodes_pos && topology.nodes.length > 0) {
    // Deterministic Oval Network Layout
    const numNodes = topology.nodes.length;
    const centerX = 50;
    const centerY = 50;
    
    // Ellipse dimensions
    const rx = 38; 
    const ry = 34; 
    
    // Identify Source and Destination nodes
    const srcId = summary?.sourceNode ?? routeData?.source_node ?? 0;
    const destId = summary?.destinationNode ?? routeData?.destination_node ?? (numNodes - 1);
    
    // Pin source to the far left, destination to the far right
    nodeVisuals[srcId] = { x: centerX - rx - 4, y: centerY };
    nodeVisuals[destId] = { x: centerX + rx + 4, y: centerY };
    
    // Group all other nodes
    const otherNodes = topology.nodes.filter(n => n.id !== srcId && n.id !== destId);
    const numOther = otherNodes.length;
    
    if (numOther > 0) {
      // Sort to guarantee stable layout across re-renders
      otherNodes.sort((a, b) => a.id - b.id);
      
      const topNodes = [];
      const bottomNodes = [];
      
      // Distribute nodes evenly between top arc and bottom arc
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
        
        // Pad the arc by 20 degrees to avoid overlapping with source/dest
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
            y: centerY - ry * Math.sin(angle) // Y is inverted in web layout
          };
        });
      };
      
      placeArc(topNodes, true);
      placeArc(bottomNodes, false);
    }
  }

  const noSafeRoute = routeData?.status === "no_safe_route" || (routeData?.route_nodes?.length === 0 && !routeData?.route_available);

  return (
    <div className="max-w-7xl mx-auto pb-12 space-y-8 animate-in fade-in duration-500">
      
      {/* Heading */}
      <div>
        <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Network Topology</h1>
        <p className="text-slate-500 mt-1 text-sm font-medium">Real-time visualization of simulated MANET nodes and network connectivity.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        {/* Main Topology Card */}
        <div className="lg:col-span-3 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          
          {/* Card Header */}
          <div className="px-6 py-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4 bg-white">
            <div>
              <h2 className="text-base font-bold text-slate-800">Network Topology</h2>
              <p className="text-xs text-slate-500 mt-0.5">Live Simulation Network - {totalNodes} nodes</p>
            </div>
            
            {/* Badges */}
            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 text-[11px] font-bold tracking-wide">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                Simulation Active
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-[11px] font-bold tracking-wide">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                {totalNodes} Nodes
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 border border-red-100 text-red-600 text-[11px] font-bold tracking-wide">
                <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
                {maliciousCount} Malicious
              </div>
            </div>
          </div>
          
          {/* Visualization Area */}
          <div className="relative w-full bg-white flex-1" style={{ minHeight: '550px' }}>
            {/* Grid Pattern */}
            <div className="absolute inset-0 pointer-events-none" style={{
              backgroundImage: 'radial-gradient(#e2e8f0 1.5px, transparent 1.5px)',
              backgroundSize: '32px 32px',
              opacity: 0.6
            }}></div>

            {/* Controls */}
            {/* <div className="absolute right-6 top-6 flex flex-col bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden z-10">
              <button className="p-2 hover:bg-slate-50 text-slate-400 hover:text-slate-600 border-b border-slate-100 transition-colors">
                <ZoomIn className="w-4 h-4" />
              </button>
              <button className="p-2 hover:bg-slate-50 text-slate-400 hover:text-slate-600 border-b border-slate-100 transition-colors">
                <ZoomOut className="w-4 h-4" />
              </button>
              <button className="p-2 hover:bg-slate-50 text-slate-400 hover:text-slate-600 transition-colors">
                <Maximize className="w-4 h-4" />
              </button>
            </div> */}

            {/* Zoom Indicator */}
            <div className="absolute right-6 bottom-6 text-[10px] font-bold text-slate-400 tracking-wider">
              100%
            </div>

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
                      <polygon points="0 0, 6 3, 0 6" fill="#3b82f6" />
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
                    if (inRoute) return null; // Draw these separately for z-index

                    return (
                      <line 
                        key={`edge-${idx}`} 
                        x1={`${posU.x}%`} y1={`${posU.y}%`} 
                        x2={`${posV.x}%`} y2={`${posV.y}%`} 
                        stroke="#94a3b8" 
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
                          stroke="#3b82f6" 
                          strokeWidth="2.5"
                          markerEnd="url(#arrowhead)"
                        />
                        <line 
                          x1={`${posU.x}%`} y1={`${posU.y}%`} 
                          x2={`${posV.x}%`} y2={`${posV.y}%`} 
                          stroke="rgba(255, 255, 255, 0.6)" 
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

                  let nodeBg = "bg-blue-500";
                  let nodeRing = "";
                  let labelColor = "text-slate-600";
                  let labelRoleColor = "text-blue-500";
                  let roleText = "";
                  let shadow = "";

                  if (malicious) {
                    nodeBg = "bg-red-500";
                    labelColor = "text-red-600";
                    labelRoleColor = "text-red-500";
                    roleText = "MALICIOUS";
                    shadow = "shadow-[0_0_40px_rgba(239,68,68,0.4)]";
                  } else if (source) {
                    nodeBg = "bg-blue-500";
                    nodeRing = "ring-2 ring-offset-4 ring-blue-300 ring-dashed";
                    labelRoleColor = "text-blue-500";
                    roleText = "SOURCE";
                  } else if (dest) {
                    nodeBg = "bg-emerald-500";
                    nodeRing = "ring-2 ring-offset-4 ring-emerald-300 ring-dashed";
                    labelRoleColor = "text-emerald-500";
                    roleText = "DESTINATION";
                  }

                  return (
                    <div 
                      key={node.id}
                      className="absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10"
                      style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                    >
                      {/* Node Circle */}
                      <div className={`relative flex items-center justify-center w-12 h-12 rounded-full text-white font-bold text-sm shadow-md transition-transform hover:scale-105 cursor-pointer ${nodeBg} ${nodeRing} ${shadow}`}>
                        {malicious ? (
                          <ShieldAlert className="w-6 h-6 text-white" />
                        ) : (
                          <span>{node.id}</span>
                        )}
                        
                        {/* Green dot on top right for non-malicious nodes */}
                        {!malicious && (
                          <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-emerald-400 border-2 border-white rounded-full"></div>
                        )}
                      </div>

                      {/* Labels Below */}
                      <div className="mt-3 flex flex-col items-center">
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
          <div className="px-6 py-4 bg-white border-t border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
            
            <div className="flex items-start gap-3">
              <div className="mt-1">
                <Route className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800">Actual Route <span className="text-slate-400 font-medium">(from NS-3 trace)</span></h3>
                <div className="flex items-center gap-1.5 mt-1 text-xs text-slate-500 font-medium">
                  {noSafeRoute ? (
                    <>
                      <XCircle className="w-3.5 h-3.5 text-red-400" />
                      <span>A trusted physical path exists, but NS-3 AODV failed to discover it (route dropped/timeout).</span>
                    </>
                  ) : activeRoute.length > 0 ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      <div className="flex items-center gap-1.5 text-slate-700 font-bold">
                        {activeRoute.map((node, i) => (
                          <React.Fragment key={i}>
                            <span>Node {node}</span>
                            {i < activeRoute.length - 1 && <ArrowRight className="w-3 h-3 text-slate-400" />}
                          </React.Fragment>
                        ))}
                      </div>
                    </>
                  ) : (
                    <>
                      <Circle className="w-3.5 h-3.5 text-slate-300" />
                      <span>Route trace not available or simulation not run.</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Dynamic Status Box */}
            <div className="shrink-0">
              {noSafeRoute ? (
                <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 flex items-start gap-3 max-w-sm">
                  <ShieldAlert className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-red-700">No Trusted Route</p>
                    <p className="text-[10px] leading-tight text-red-500 font-medium mt-0.5">A trusted physical path exists, but NS-3 AODV failed to discover it (route dropped/timeout).</p>
                  </div>
                </div>
              ) : activeRoute.length > 0 ? (
                <div className="bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-3 flex items-start gap-3 max-w-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-emerald-700">Safe Route Found</p>
                    <p className="text-[10px] leading-tight text-emerald-600 font-medium mt-0.5">A trusted physical path was successfully negotiated and verified by NS-3.</p>
                  </div>
                </div>
              ) : null}
            </div>

          </div>

        </div>

        {/* Right Info Panels */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Node Details Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-500" />
              <h3 className="text-sm font-bold text-slate-800">Node Details</h3>
            </div>
            
            <div className="p-5 pt-1 space-y-4">
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-500 font-medium">Total Nodes</span>
                <span className="font-bold text-slate-800">{totalNodes}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-500 font-medium">Active Nodes</span>
                <span className="font-bold text-slate-800">{activeCount}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-500 font-medium">Malicious Nodes</span>
                <span className="font-bold text-red-600">{maliciousCount}</span>
              </div>
              
              <div className="pt-3 border-t border-slate-100 flex justify-between items-center text-sm">
                <span className="text-slate-500 font-medium">Source</span>
                <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded text-xs font-bold">Node {sourceNode}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-500 font-medium">Destination</span>
                <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded text-xs font-bold">Node {destNode}</span>
              </div>

              <div className="pt-3 border-t border-slate-100">
                <span className="text-xs text-slate-400 font-medium mb-2 block">Malicious Nodes</span>
                <div className="flex flex-wrap gap-2">
                  {maliciousNodesList.length > 0 ? (
                    maliciousNodesList.map(m => (
                      <span key={m} className="px-2 py-0.5 bg-red-50 text-red-600 border border-red-100 rounded text-xs font-bold">
                        Node {m}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-500 font-medium">None</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Legend Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 flex items-center gap-2">
              <Circle className="w-5 h-5 text-slate-400" />
              <h3 className="text-sm font-bold text-slate-800">Legend</h3>
            </div>
            
            <div className="p-5 pt-1 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full bg-blue-500 shrink-0"></div>
                <span className="text-xs font-bold text-slate-600">Active / Relay Node</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full bg-red-500 shrink-0"></div>
                <span className="text-xs font-bold text-slate-600">Malicious Node (Isolated)</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full bg-emerald-500 shrink-0"></div>
                <span className="text-xs font-bold text-slate-600">Destination Node</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full border-2 border-blue-400 shrink-0"></div>
                <span className="text-xs font-bold text-slate-600">Source Node</span>
              </div>
              
              <div className="pt-2"></div>
              
              <div className="flex items-center gap-3">
                <div className="w-6 border-b-2 border-dashed border-slate-300 shrink-0"></div>
                <span className="text-xs font-bold text-slate-600 font-medium">Network Connectivity</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-6 flex items-center shrink-0">
                  <div className="w-full h-0.5 bg-blue-500 relative">
                    <div className="absolute right-0 -top-[3px] w-0 h-0 border-l-[4px] border-l-blue-500 border-t-[3.5px] border-t-transparent border-b-[3.5px] border-b-transparent"></div>
                  </div>
                </div>
                <span className="text-xs font-bold text-slate-600 font-medium">Actual Route (NS-3)</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default NetworkTopology;
