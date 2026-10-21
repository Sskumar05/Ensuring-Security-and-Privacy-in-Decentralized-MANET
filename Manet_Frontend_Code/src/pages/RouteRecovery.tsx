import React, { useState, useEffect } from 'react';
import { Route, AlertTriangle, ArrowRight, ShieldCheck, CheckCircle, Network, XCircle } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';

const RouteRecovery = () => {
  const { topology, prevention: summary, route: routeData, loading } = useSimulation();

  if (loading) return <div className="p-10 text-slate-500">Loading Route Recovery Data...</div>;
  
  if (!summary || summary.status === 'unavailable' || !topology) {
    return (
      <div className="p-10 text-center max-w-2xl mx-auto">
        <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-slate-800">No Route Recovery Data Available</h2>
        <p className="text-slate-500 mt-2">
          Run a simulation to generate prevention and route recovery data.
        </p>
      </div>
    );
  }

  const restrictedNodes = summary.blocked_or_restricted_nodes || [];
  const sourceNode = routeData?.source_node ?? summary.source;
  const destNode = routeData?.destination_node ?? summary.destination;
  
  // STRICT FRONTEND VALIDATION
  // The frontend must NEVER invent, modify, hide, or replace the route returned by the backend.
  // Do not use Pass 1 route (summary.recovered_route) as a fallback.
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
    ? summary.original_route.map((r: any) => parseInt(r.split('.').pop() || '0') - 1)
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
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-8 text-center flex flex-col items-center justify-center h-64">
          <XCircle className="w-8 h-8 text-slate-300 mb-2" />
          <p className="text-sm font-semibold text-slate-500">{title} unavailable</p>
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
        <div className="mb-4">
          <h3 className="text-sm font-bold text-slate-800">{title}</h3>
          <p className="text-xs text-slate-500">{subtitle}</p>
        </div>
        
        <div className="relative w-full h-64 bg-slate-50/50 rounded-xl border border-slate-100 overflow-hidden shadow-inner">
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
            backgroundSize: '20px 20px',
            opacity: 0.5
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
                  stroke={inPath ? (isRecovered ? "#10b981" : "#3b82f6") : "#cbd5e1"} 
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
            
            let ringColor = "border-slate-300";
            let bgColor = "bg-white";
            let dotColor = "bg-slate-400";
            
            if (isRestricted) {
              ringColor = "border-red-400";
              bgColor = "bg-red-50";
              dotColor = "bg-red-500";
            } else if (isSrc) {
              ringColor = "border-blue-400";
              bgColor = "bg-blue-50";
              dotColor = "bg-blue-500";
            } else if (isDst) {
              ringColor = "border-emerald-400";
              bgColor = "bg-emerald-50";
              dotColor = "bg-emerald-500";
            }

            return (
              <div 
                key={node.id} 
                className="absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              >
                <div className="absolute -top-5 opacity-90 whitespace-nowrap">
                  <p className="font-bold text-slate-700 text-[9px]">Node {node.id}</p>
                </div>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 shadow-sm z-10 ${ringColor} ${bgColor}`}>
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
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
          <Network className="w-8 h-8 text-blue-600" />
          Route Recovery
        </h1>
        <p className="text-slate-500 mt-1 font-medium pl-11">AODV-based routing with Geographic Request Zone</p>
      </div>

      {/* Top Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-3 gap-4 items-start">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col h-full">
          <div className="flex items-center gap-2 mb-2">
            <div className={`p-1.5 rounded-lg ${isSuccessful ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
              <Route className="w-4 h-4" />
            </div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Route Status</p>
          </div>
          <p className={`text-xl font-black tracking-tight ${isSuccessful ? 'text-emerald-600' : 'text-slate-700'}`}>
            {isSuccessful ? "Successful" : "Unavailable"}
          </p>
          <p className="text-xs text-slate-400 mt-1">{isSuccessful ? "Route found and established" : "No active route"}</p>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col h-full">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 rounded-lg bg-blue-100 text-blue-600">
              <Network className="w-4 h-4" />
            </div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Source → Destination</p>
          </div>
          <p className="text-xl font-black tracking-tight text-slate-800">
            Node {sourceNode ?? '?'} → Node {destNode ?? '?'}
          </p>
          <p className="text-xs text-slate-400 mt-1">Active route bounds</p>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col h-full">
          <div className="flex items-center gap-2 mb-2">
            <div className={`p-1.5 rounded-lg ${summary.recovery_success ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
              <ShieldCheck className="w-4 h-4" />
            </div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Recovery Status</p>
          </div>
          <p className={`text-xl font-black tracking-tight ${summary.recovery_success ? 'text-emerald-600' : 'text-slate-700'}`}>
            {summary.recovery_success ? 'Success' : 'Not Required'}
          </p>
          <p className="text-xs text-slate-400 mt-1">Trust + Geo Zone application</p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Route Visualization */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-blue-50 border border-blue-100 p-2 rounded-xl">
                <Network className="w-5 h-5 text-blue-600" />
              </div>
              <h2 className="text-base font-bold text-slate-800">Route Visualization</h2>
            </div>
            <div className="hidden sm:flex items-center gap-4 text-xs font-medium text-slate-500">
              <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-slate-400"></span> Normal</div>
              <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span> Source</div>
              <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Destination</div>
              <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-500"></span> Malicious</div>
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
              <div className="flex flex-col items-center justify-center h-full min-h-64 bg-slate-50 rounded-xl border border-slate-100 border-dashed p-6 text-center">
                {isSuccessful ? (
                  <>
                    <CheckCircle className="w-8 h-8 text-emerald-500 mb-2" />
                    <p className="text-sm font-semibold text-slate-500">Safe route found after excluding malicious nodes.</p>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-8 h-8 text-red-500 mb-2" />
                    <p className="text-sm font-semibold text-red-600">No safe route available after excluding malicious nodes.</p>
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
              <div className="flex flex-col items-center justify-center h-full min-h-64 bg-slate-50 rounded-xl border border-slate-100 border-dashed">
                <XCircle className="w-8 h-8 text-slate-300 mb-2" />
                <p className="text-sm font-semibold text-slate-500">Recovered route unavailable</p>
              </div>
            )}
          </div>
        </div>

        {/* Route Details */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden self-start">
          <div className="px-6 py-5 border-b border-slate-100 flex items-center gap-3">
            <div className="bg-slate-50 border border-slate-100 p-2 rounded-xl">
              <CheckCircle className="w-5 h-5 text-slate-600" />
            </div>
            <h2 className="text-base font-bold text-slate-800">Route Details</h2>
          </div>
          
          <div className="p-6 space-y-6">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Routing Protocol</p>
              <p className="text-sm font-semibold text-slate-800">AODV (with Geographic Request Zone)</p>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Original Route</p>
                <div className="bg-slate-50 rounded-lg p-3 text-sm font-medium text-slate-700 flex items-center flex-wrap gap-2">
                  {originalRoute.length > 0 ? originalRoute.map((node, i) => (
                    <React.Fragment key={i}>
                      <span>{node}</span>
                      {i < originalRoute.length - 1 && <ArrowRight className="w-3.5 h-3.5 text-slate-400" />}
                    </React.Fragment>
                  )) : (
                    <span className="text-slate-400">Unavailable</span>
                  )}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Recovered Route</p>
                <div className={`rounded-lg p-3 text-sm font-medium flex items-center flex-wrap gap-2 ${activeRoute.length > 0 ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-50 text-slate-500'}`}>
                  {activeRoute.length > 0 ? activeRoute.map((node, i) => (
                    <React.Fragment key={i}>
                      <span>{node}</span>
                      {i < activeRoute.length - 1 && <ArrowRight className="w-3.5 h-3.5 text-emerald-500" />}
                    </React.Fragment>
                  )) : (
                    <span>Unavailable</span>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-500 font-medium">Recovered Hop Count</span>
                <span className="text-sm font-bold text-slate-800">
                  {summary.recovered_hop_count && summary.recovered_hop_count > 0 ? summary.recovered_hop_count : (activeRoute.length > 0 ? activeRoute.length - 1 : 'N/A')}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-500 font-medium">Malicious Nodes</span>
                <span className="text-sm font-bold text-red-600">
                  {routeData?.maliciousNodes?.length ? routeData.maliciousNodes.join(', ') : 'None'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-500 font-medium">Restricted Nodes</span>
                <span className="text-sm font-bold text-amber-600">
                  {restrictedNodes.length > 0 ? restrictedNodes.length : 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-500 font-medium">Geographic Request Zone</span>
                <span className="text-sm font-bold text-slate-800">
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
