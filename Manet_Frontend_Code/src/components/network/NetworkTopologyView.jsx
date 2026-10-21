import React, { useMemo, useState, useRef, useCallback } from 'react';
import { ZoomIn, ZoomOut, Maximize, ShieldAlert, Cpu, Wifi } from 'lucide-react';

// Deterministic organic layout for N nodes across the canvas
// Produces a visually spread-out, non-linear arrangement
const computeOrganicLayout = (nodes) => {
  if (!nodes || nodes.length === 0) return {};
  const sorted = [...nodes].sort((a, b) => a.id - b.id);
  const n = sorted.length;

  // Pre-defined layouts for common MANET sizes (8, 6, 10 nodes etc.)
  // These are percentage-based (0-100 in both axes)
  const LAYOUTS = {
    1: [[50, 50]],
    2: [[20, 50], [80, 50]],
    3: [[20, 50], [50, 25], [80, 50]],
    4: [[20, 50], [45, 25], [55, 75], [80, 50]],
    5: [[15, 50], [35, 22], [55, 72], [70, 30], [85, 50]],
    6: [[12, 50], [30, 20], [50, 65], [60, 25], [75, 72], [88, 50]],
    7: [[10, 50], [25, 20], [42, 70], [55, 30], [68, 72], [80, 25], [90, 50]],
    8: [[10, 50], [25, 22], [42, 72], [55, 30], [52, 70], [68, 25], [82, 68], [90, 50]],
    9: [[10, 50], [22, 22], [38, 72], [50, 30], [50, 70], [65, 20], [75, 65], [85, 30], [92, 50]],
    10: [[8, 50], [20, 20], [35, 72], [45, 30], [48, 68], [60, 22], [70, 68], [78, 28], [88, 65], [95, 45]],
  };

  const positions = {};
  const sourceNode = sorted.find(nd => nd.role === 'Source');
  const destNode = sorted.find(nd => nd.role === 'Destination');
  const relays = sorted.filter(nd => nd.role !== 'Source' && nd.role !== 'Destination');

  const layout = LAYOUTS[n] || generateFallbackLayout(n);

  // Place source at leftmost, destination at rightmost, relays in between
  const srcIdx = 0;
  const dstIdx = layout.length - 1;

  if (sourceNode) {
    positions[sourceNode.id] = { x: layout[srcIdx][0], y: layout[srcIdx][1] };
  }
  if (destNode && destNode.id !== sourceNode?.id) {
    positions[destNode.id] = { x: layout[dstIdx][0], y: layout[dstIdx][1] };
  }

  const relayPositions = layout.slice(1, layout.length - 1);
  relays.forEach((nd, i) => {
    const pos = relayPositions[i] || [
      20 + ((i + 1) / (relays.length + 1)) * 60,
      30 + (i % 2) * 40,
    ];
    positions[nd.id] = { x: pos[0], y: pos[1] };
  });

  return positions;
};

function generateFallbackLayout(n) {
  const layout = [];
  layout.push([10, 50]); // source
  for (let i = 1; i < n - 1; i++) {
    const x = 10 + (i / (n - 1)) * 80;
    const y = 35 + (i % 3) * 17;
    layout.push([x, y]);
  }
  layout.push([90, 50]); // destination
  return layout;
}

// Arrow marker definition for SVG
const ARROW_MARKER_ID = 'route-arrow';

const NetworkTopologyView = ({
  nodes,
  networkEdges = [],
  routeData = null,
  pathNodes = [],
}) => {
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const containerRef = useRef(null);

  // Compute organic layout positions
  const layoutPositions = useMemo(() => computeOrganicLayout(nodes), [nodes]);

  // Map nodes to their layout positions
  const layoutedNodes = useMemo(() => {
    if (!nodes || nodes.length === 0) return [];
    return nodes.map(nd => ({
      ...nd,
      _x: layoutPositions[nd.id]?.x ?? 50,
      _y: layoutPositions[nd.id]?.y ?? 50,
    }));
  }, [nodes, layoutPositions]);

  // Compute connectivity edges — from real backend data, including malicious nodes
  const connectivityEdges = useMemo(() => {
    const lines = [];

    networkEdges.forEach(edge => {
      const u = edge.source;
      const v = edge.target;

      const nodeU = layoutedNodes.find(n => n.id === u);
      const nodeV = layoutedNodes.find(n => n.id === v);
      if (nodeU && nodeV) {
        lines.push({ id: `conn-${u}-${v}`, x1: nodeU._x, y1: nodeU._y, x2: nodeV._x, y2: nodeV._y });
      }
    });

    return lines;
  }, [networkEdges, layoutedNodes]);

  // Compute route arrow segments — hop-by-hop from pathNodes
  const routeSegments = useMemo(() => {
    if (!pathNodes || pathNodes.length < 2) return [];
    const segments = [];
    
    // Render the segments directly from the parsed backend path

    for (let i = 0; i < pathNodes.length - 1; i++) {
      const fromId = pathNodes[i];
      const toId = pathNodes[i + 1];

      const fromNode = layoutedNodes.find(n => n.id === fromId);
      const toNode = layoutedNodes.find(n => n.id === toId);
      if (fromNode && toNode) {
        segments.push({ id: `route-${fromId}-${toId}`, x1: fromNode._x, y1: fromNode._y, x2: toNode._x, y2: toNode._y, fromId, toId });
      } else {
        console.warn(`[NetworkTopology] Route segment ${fromId}→${toId}: node not found`);
      }
    }
    return segments;
  }, [pathNodes, layoutedNodes, networkEdges]);

  // Zoom / Pan handlers
  const handleZoomIn = useCallback(() => setScale(s => Math.min(s + 0.25, 3)), []);
  const handleZoomOut = useCallback(() => setScale(s => Math.max(s - 0.25, 0.4)), []);
  const handleFit = useCallback(() => { setScale(1); setPan({ x: 0, y: 0 }); }, []);

  const handleMouseDown = useCallback((e) => {
    if (e.button !== 0) return;
    setIsDragging(true);
    dragStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  }, [pan]);

  const handleMouseMove = useCallback((e) => {
    if (!isDragging) return;
    setPan({ x: e.clientX - dragStart.current.x, y: e.clientY - dragStart.current.y });
  }, [isDragging]);

  const handleMouseUp = useCallback(() => setIsDragging(false), []);

  // Determine node visual type
  const getNodeType = (node) => {
    if (node.status === 'malicious') return 'malicious';
    if (node.role === 'Source') return 'source';
    if (node.role === 'Destination') return 'destination';
    return 'relay';
  };

  const nodeTypeStyles = {
    source: 'bg-blue-600 shadow-blue-500/40 border-4 border-blue-200',
    destination: 'bg-emerald-600 shadow-emerald-500/40 border-4 border-emerald-200',
    relay: 'bg-blue-500 shadow-blue-400/30',
    malicious: 'bg-red-500 shadow-red-500/40 border-2 border-red-300',
  };

  const routeNodeIds = new Set(pathNodes);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 overflow-hidden select-none"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
    >
      {/* Zoom Controls */}
      <div className="absolute top-4 right-4 z-50 flex flex-col bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden">
        <button
          onClick={handleZoomIn}
          className="p-2.5 hover:bg-slate-50 border-b border-slate-100 text-slate-600 transition-colors"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={handleZoomOut}
          className="p-2.5 hover:bg-slate-50 border-b border-slate-100 text-slate-600 transition-colors"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          onClick={handleFit}
          className="p-2.5 hover:bg-slate-50 text-slate-600 transition-colors"
          title="Fit View"
        >
          <Maximize className="w-4 h-4" />
        </button>
      </div>

      {/* Scale label */}
      <div className="absolute bottom-3 right-4 z-50 text-xs text-slate-400 bg-white/70 backdrop-blur-sm px-2 py-0.5 rounded-full border border-slate-100">
        {Math.round(scale * 100)}%
      </div>

      {/* Transformable Canvas */}
      <div
        className="absolute inset-0"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
          transformOrigin: 'center center',
        }}
      >
        {/* SVG Layer for edges */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{ overflow: 'visible' }}
        >
          <defs>
            <style>
              {`
                @keyframes route-flow {
                  from { stroke-dashoffset: 12; }
                  to { stroke-dashoffset: 0; }
                }
              `}
            </style>
            {/* Arrow marker for route segments */}
            <marker
              id={ARROW_MARKER_ID}
              markerWidth="10"
              markerHeight="7"
              refX="9"
              refY="3.5"
              orient="auto"
            >
              <polygon points="0 0, 10 3.5, 0 7" fill="#2563eb" />
            </marker>
            {/* Glow filter for route */}
            <filter id="route-glow">
              <feGaussianBlur stdDeviation="2" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* ── Network Connectivity Lines (thin gray, no arrows) ── */}
          {connectivityEdges.map(edge => (
            <line
              key={edge.id}
              x1={`${edge.x1}%`}
              y1={`${edge.y1}%`}
              x2={`${edge.x2}%`}
              y2={`${edge.y2}%`}
              stroke="#cbd5e1"
              strokeWidth="1.5"
              strokeDasharray="none"
              opacity="0.7"
            />
          ))}

          {/* ── Actual Route Segments (blue directional arrows, hop-by-hop) ── */}
          {routeSegments.map(seg => {
            // Shorten lines slightly so arrow doesn't overlap node circle
            const dx = seg.x2 - seg.x1;
            const dy = seg.y2 - seg.y1;
            const len = Math.sqrt(dx * dx + dy * dy) || 1;
            // Offset ~3.5% from each node center (node radius ≈ 3%)
            const offset = 3.5 / len;
            const x1Adj = seg.x1 + dx * offset;
            const y1Adj = seg.y1 + dy * offset;
            const x2Adj = seg.x2 - dx * offset;
            const y2Adj = seg.y2 - dy * offset;

            return (
              <g key={seg.id}>
                {/* Shadow / glow behind route line */}
                <line
                  x1={`${x1Adj}%`}
                  y1={`${y1Adj}%`}
                  x2={`${x2Adj}%`}
                  y2={`${y2Adj}%`}
                  stroke="#93c5fd"
                  strokeWidth="6"
                  strokeLinecap="round"
                  opacity="0.35"
                />
                {/* Subtle base line with arrowhead */}
                <line
                  x1={`${x1Adj}%`}
                  y1={`${y1Adj}%`}
                  x2={`${x2Adj}%`}
                  y2={`${y2Adj}%`}
                  stroke="#60a5fa"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  markerEnd={`url(#${ARROW_MARKER_ID})`}
                  opacity="0.5"
                />
                {/* Moving dots (animated) */}
                <line
                  x1={`${x1Adj}%`}
                  y1={`${y1Adj}%`}
                  x2={`${x2Adj}%`}
                  y2={`${y2Adj}%`}
                  stroke="#2563eb"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray="0 12"
                  style={{ animation: 'route-flow 0.8s linear infinite' }}
                />
              </g>
            );
          })}
        </svg>

        {/* ── Node Circles ── */}
        {layoutedNodes.map(node => {
          const nodeType = getNodeType(node);
          const isMalicious = nodeType === 'malicious';
          const isSource = nodeType === 'source';
          const isDest = nodeType === 'destination';
          const isOnRoute = routeNodeIds.has(node.id);

          return (
            <div
              key={node.id}
              className="absolute group"
              style={{
                left: `${node._x}%`,
                top: `${node._y}%`,
                transform: 'translate(-50%, -50%)',
                zIndex: isOnRoute ? 30 : isMalicious ? 25 : 20,
              }}
            >
              {/* Pulsing ring for malicious nodes */}
              {isMalicious && (
                <div className="absolute inset-0 rounded-full bg-red-500 opacity-20 animate-ping" style={{ transform: 'scale(1.8)' }} />
              )}

              {/* Spinning dashed border for source/dest */}
              {(isSource || isDest) && (
                <div
                  className={`absolute rounded-full border-2 border-dashed ${isSource ? 'border-blue-400/60' : 'border-emerald-400/60'}`}
                  style={{
                    inset: '-8px',
                    animation: 'spin 12s linear infinite',
                  }}
                />
              )}

              {/* Node Circle */}
              <div
                className={`
                  relative w-12 h-12 rounded-full flex items-center justify-center
                  text-white shadow-lg transition-all duration-200
                  group-hover:scale-110 group-hover:shadow-xl
                  ${nodeTypeStyles[nodeType]}
                `}
              >
                {/* Icon or number */}
                {isMalicious ? (
                  <ShieldAlert className="w-5 h-5" />
                ) : (
                  <span className="text-sm font-bold font-mono">{node.id}</span>
                )}

                {/* Status dot */}
                <div
                  className={`
                    absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white
                    ${isMalicious ? 'bg-red-400' : isOnRoute ? 'bg-blue-400' : 'bg-emerald-400'}
                  `}
                />
              </div>

              {/* Node Label */}
              <div
                className={`
                  absolute top-14 left-1/2 -translate-x-1/2
                  bg-white rounded-lg px-2 py-1 shadow-sm border
                  flex flex-col items-center whitespace-nowrap
                  text-xs font-semibold text-slate-700
                  transition-all duration-200 group-hover:shadow-md
                  ${isMalicious ? 'border-red-200 bg-red-50' : isSource ? 'border-blue-200' : isDest ? 'border-emerald-200' : 'border-slate-200'}
                `}
              >
                <span>Node {node.id}</span>
                {isSource && (
                  <span className="text-[9px] uppercase text-blue-600 font-bold tracking-wider mt-0.5">Source</span>
                )}
                {isDest && (
                  <span className="text-[9px] uppercase text-emerald-600 font-bold tracking-wider mt-0.5">Destination</span>
                )}
                {isMalicious && (
                  <span className="text-[9px] uppercase text-red-600 font-bold tracking-wider mt-0.5">Malicious</span>
                )}
              </div>

              {/* Hover Tooltip */}
              <div className="absolute bottom-16 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-150 z-50">
                <div className="bg-slate-900 text-white rounded-xl shadow-2xl p-3 w-48 text-xs border border-slate-700">
                  <div className="flex items-center gap-2 mb-2 pb-2 border-b border-slate-700">
                    <Cpu className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-bold text-sm">Node {node.id}</span>
                  </div>
                  <div className="space-y-1.5 text-slate-300">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Status</span>
                      <span className={`font-semibold ${isMalicious ? 'text-red-400' : 'text-emerald-400'}`}>
                        {isMalicious ? 'Malicious' : 'Active'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Role</span>
                      <span className="font-medium text-white">{node.role}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">IP</span>
                      <span className="font-mono text-blue-300">{node.ip}</span>
                    </div>
                    {isOnRoute && !isMalicious && (
                      <div className="flex justify-between">
                        <span className="text-slate-500">On Route</span>
                        <span className="text-blue-400 font-semibold">Yes</span>
                      </div>
                    )}
                  </div>
                  <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-slate-900 border-b border-r border-slate-700 rotate-45" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default NetworkTopologyView;
