import React, { useEffect, useState, useCallback } from "react";
import {
  Network, ShieldCheck, Route, AlertTriangle, RefreshCw,
  Clock, Activity, Zap, Timer, Shield, PlayCircle,
  CheckCircle2, Circle, XCircle
} from "lucide-react";
import { useSimulation } from "../context/SimulationContext";
import type { FlowMetrics } from "../types/api";

function getMainFlow(metrics: FlowMetrics[]): FlowMetrics | null {
  return metrics.find(m => m.flow_id === 1) ?? null;
}

interface KpiProps {
  title: string;
  value: React.ReactNode;
  sub?: string;
  icon: React.ReactNode;
  accent?: "blue" | "green" | "red" | "amber" | "slate";
}

const KpiCard = ({ title, value, sub, icon, accent = "blue" }: KpiProps) => {
  const colors = {
    blue:  { ring: "border-blue-100",  bg: "bg-blue-50",   text: "text-blue-600"  },
    green: { ring: "border-green-100", bg: "bg-green-50",  text: "text-green-600" },
    red:   { ring: "border-red-100",   bg: "bg-red-50",    text: "text-red-600"   },
    amber: { ring: "border-amber-100", bg: "bg-amber-50",  text: "text-amber-600" },
    slate: { ring: "border-slate-100", bg: "bg-slate-50",  text: "text-slate-500" },
  }[accent];
  return (
    <div className={`bg-white rounded-2xl border ${colors.ring} shadow-sm p-5 flex items-start gap-4 hover:shadow-md transition-shadow`}>
      <div className={`${colors.bg} ${colors.text} p-3 rounded-xl shrink-0`}>{icon}</div>
      <div className="min-w-0">
        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-1">{title}</p>
        <p className="text-2xl font-black text-slate-800 tracking-tight leading-none">{value}</p>
        {sub && <p className="text-xs text-slate-400 mt-1.5 font-medium">{sub}</p>}
      </div>
    </div>
  );
};

const InfoBlock = ({ label, value, icon, accent = "slate" }: {
  label: string; value: React.ReactNode; icon: React.ReactNode;
  accent?: "blue" | "green" | "red" | "amber" | "slate";
}) => {
  const colors = {
    blue:  "bg-blue-50 text-blue-600 border-blue-100",
    green: "bg-green-50 text-green-600 border-green-100",
    red:   "bg-red-50 text-red-600 border-red-100",
    amber: "bg-amber-50 text-amber-600 border-amber-100",
    slate: "bg-slate-50 text-slate-500 border-slate-100",
  }[accent];
  return (
    <div className="flex items-start gap-3">
      <div className={`border ${colors} p-2.5 rounded-xl shrink-0`}>{icon}</div>
      <div>
        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">{label}</p>
        <div className="text-xl font-black text-slate-800 tracking-tight leading-tight">{value}</div>
      </div>
    </div>
  );
};

const StatusRow = ({ label, sub, status }: { label: string; sub: string; status: "done" | "pending" | "fail" }) => {
  const icon = status === "done"
    ? <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
    : status === "fail"
    ? <XCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
    : <Circle className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />;
  return (
    <div className="flex items-start gap-3 py-3 border-b border-slate-50 last:border-0">
      {icon}
      <div>
        <p className="text-sm font-semibold text-slate-800">{label}</p>
        <p className="text-xs text-slate-400">{sub}</p>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const {
    status,
    summary,
    prevention: prev,
    metrics,
    trust,
    route,
    loading,
    lastRefresh,
    refreshAll
  } = useSimulation();

  const loadAll = refreshAll;

  const isCompleted   = status?.status === "completed";
  const mainFlow      = getMainFlow(metrics);
  const totalNodes    = summary?.num_nodes ?? null;
  const pdr           = mainFlow ? mainFlow.pdr_percent : null;
  const throughput    = mainFlow ? mainFlow.throughput_kbps : null;
  const delay         = mainFlow ? mainFlow.mean_delay_ms : null;
  const maliciousCount = summary?.maliciousNodes?.length ?? 0;
  const detectedCount  = trust?.nodes?.filter(n => n.predicted_malicious).length ?? 0;

  const trustStatus = !isCompleted
    ? "No Simulation"
    : detectedCount > 0 ? "Threats Detected"
    : maliciousCount > 0 ? "Monitoring"
    : "Protected";
  const trustAccent: KpiProps["accent"] =
    trustStatus === "Protected" ? "green"
    : trustStatus === "Monitoring" ? "amber"
    : trustStatus === "Threats Detected" ? "red"
    : "slate";

  // STRICT FRONTEND VALIDATION
  let activeRoute: number[] = [];
  if (route && route.route_nodes && route.route_nodes.length >= 2) {
    const rNodes = route.route_nodes;
    const malNodes = route.maliciousNodes || [];
    const sourceNode = route.source_node ?? summary?.sourceNode ?? 0;
    const destNode = route.destination_node ?? summary?.destinationNode ?? 0;
    
    // Mandatory invariant: set(route) ∩ set(maliciousNodes) == empty
    const hasMalicious = rNodes.some(n => malNodes.includes(n));
    if (rNodes[0] === sourceNode && rNodes[rNodes.length - 1] === destNode && !hasMalicious && route.status === "safe_route_found") {
      activeRoute = rNodes;
    }
  }

  const routeDisplay = activeRoute.length > 0 ? activeRoute.join(" → ") : null;
  const noSafeRoute = route?.status === "no_safe_route" || (isCompleted && activeRoute.length === 0);

  type StageStatus = "done" | "pending" | "fail";
  const stages: { label: string; sub: string; status: StageStatus }[] = [
    {
      label: "Simulation Completed",
      sub: isCompleted ? "NS-3 simulation finished successfully" : "Awaiting simulation run",
      status: isCompleted ? "done" : "pending",
    },
    {
      label: "LSTM Analysis Completed",
      sub: trust?.lstm_status === "completed" ? "Trust prediction completed" : "Not yet available",
      status: trust?.lstm_status === "completed" ? "done" : "pending",
    },
    {
      label: "Route Analysis Completed",
      sub: route?.route_available ? "AODV routing with Geographic Request Zone" : "Route data unavailable",
      status: route?.route_available ? "done" : "pending",
    },
    {
      label: "Federated Learning Completed",
      sub: isCompleted && metrics.length > 0 ? "Global model updated" : "Not yet run",
      status: isCompleted && metrics.length > 0 ? "done" : "pending",
    },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">MANET Security Overview</h1>
          <p className="text-slate-500 mt-1 font-medium">Real-time security and network performance monitoring</p>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          {lastRefresh && (
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400 font-medium">
              <Clock className="w-3.5 h-3.5" />
              <span>Updated {lastRefresh.toLocaleTimeString()}</span>
            </div>
          )}
          <button
            onClick={loadAll}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 shadow-sm transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* KPI Row */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 h-28 animate-pulse">
              <div className="w-10 h-10 bg-slate-100 rounded-xl mb-3" />
              <div className="h-3 bg-slate-100 rounded w-2/3 mb-2" />
              <div className="h-6 bg-slate-100 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <KpiCard
            title="Network Nodes"
            value={totalNodes ?? "N/A"}
            sub="Total nodes in the network"
            icon={<Network className="w-5 h-5" />}
            accent="blue"
          />
          <KpiCard
            title="Packet Delivery Ratio"
            value={pdr != null ? `${pdr.toFixed(1)}%` : "N/A"}
            sub={pdr != null ? (pdr >= 70 ? "? Good" : pdr >= 40 ? "? Moderate" : "? Low") : "Run simulation"}
            icon={<ShieldCheck className="w-5 h-5" />}
            accent={pdr != null ? (pdr >= 70 ? "green" : pdr >= 40 ? "amber" : "red") : "slate"}
          />
          <KpiCard
            title="Throughput"
            value={throughput != null ? `${throughput.toFixed(1)} Kbps` : "N/A"}
            sub={throughput != null ? "? Active" : "Run simulation"}
            icon={<Zap className="w-5 h-5" />}
            accent={throughput != null ? "blue" : "slate"}
          />
          <KpiCard
            title="Average Delay"
            value={delay != null ? `${delay.toFixed(1)} ms` : "N/A"}
            sub={delay != null ? (delay < 100 ? "? Low" : delay < 300 ? "? Moderate" : "? High") : "Run simulation"}
            icon={<Timer className="w-5 h-5" />}
            accent={delay != null ? (delay < 100 ? "green" : delay < 300 ? "amber" : "red") : "slate"}
          />
          <KpiCard
            title="Trust Status"
            value={trustStatus}
            sub={
              trustStatus === "Protected" ? "Network operating safely"
              : trustStatus === "Threats Detected" ? `${detectedCount} node(s) flagged`
              : trustStatus === "Monitoring" ? `${maliciousCount} malicious node(s) injected`
              : "No simulation data"
            }
            icon={<Shield className="w-5 h-5" />}
            accent={trustAccent}
          />
        </div>
      )}

      {/* Middle Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

        {/* Network Security Overview */}
        <div className="lg:col-span-2 self-start bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100 flex items-center gap-3">
            <div className="bg-blue-50 border border-blue-100 p-2.5 rounded-xl">
              <Shield className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-800">Network Security Overview</h2>
              <p className="text-xs text-slate-400 mt-0.5">Current security status and simulation summary</p>
            </div>
          </div>
          <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-6">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-[42px] h-[42px] bg-slate-100 rounded-xl shrink-0 animate-pulse" />
                  <div className="space-y-2 w-full pt-1">
                    <div className="h-3 bg-slate-100 rounded w-20 animate-pulse" />
                    <div className="h-6 bg-slate-100 rounded w-16 animate-pulse" />
                  </div>
                </div>
              ))
            ) : (
              <>
                <InfoBlock
                  label="Source Node"
                  value={summary != null ? `Node ${summary.sourceNode}` : "N/A"}
                  icon={<Route className="w-4 h-4" />}
                  accent="blue"
                />
                <InfoBlock
                  label="Destination Node"
                  value={summary != null ? `Node ${summary.destinationNode}` : "N/A"}
                  icon={<Route className="w-4 h-4" />}
                  accent="green"
                />
                <InfoBlock
                  label="Malicious Nodes"
                  value={
                    summary?.maliciousNodes && summary.maliciousNodes.length > 0 ? (
                      <span>
                        <span className="text-red-600">{summary.maliciousNodes.length}</span>
                        <span className="block text-xs text-red-400 font-bold mt-0.5">({summary.maliciousNodes.join(", ")})</span>
                      </span>
                    ) : (
                      <span className="text-slate-400 text-base font-bold">None</span>
                    )
                  }
                  icon={<AlertTriangle className="w-4 h-4" />}
                  accent={summary?.maliciousNodes && summary.maliciousNodes.length > 0 ? "red" : "slate"}
                />
                <InfoBlock
                  label="Restricted Nodes"
                  value={
                    prev?.blocked_or_restricted_nodes != null
                      ? prev.blocked_or_restricted_nodes.length > 0
                        ? <span className="text-amber-600">{prev.blocked_or_restricted_nodes.length}</span>
                        : <span>0</span>
                      : <span className="text-slate-400 text-base font-bold">N/A</span>
                  }
                  icon={<XCircle className="w-4 h-4" />}
                  accent={prev?.blocked_or_restricted_nodes && prev.blocked_or_restricted_nodes.length > 0 ? "amber" : "slate"}
                />
              </>
            )}
          </div>
        </div>

        {/* Network Performance */}
        <div className="self-start bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100 flex items-center gap-3">
            <div className="bg-slate-50 border border-slate-100 p-2.5 rounded-xl">
              <Activity className="w-5 h-5 text-slate-600" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-800">Network Performance</h2>
              <p className="text-xs text-slate-400 mt-0.5">Main flow (source to destination)</p>
            </div>
          </div>
          <div className="p-6">
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="flex justify-between items-center text-sm border-b border-slate-50 pb-3 last:border-0 last:pb-0">
                    <div className="h-5 bg-slate-100 rounded w-24 animate-pulse" />
                    <div className="h-5 bg-slate-100 rounded w-16 animate-pulse" />
                  </div>
                ))}
              </div>
            ) : !isCompleted || !mainFlow ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Activity className="w-10 h-10 text-slate-200 mb-3" />
                <p className="text-sm font-semibold text-slate-500">No performance data available</p>
                <p className="text-xs text-slate-400 mt-1">Run a simulation to see metrics.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {[
                  { label: "TX Packets", value: mainFlow.tx_packets.toString() },
                  { label: "RX Packets", value: mainFlow.rx_packets.toString() },
                  { label: "Lost",       value: mainFlow.lost_packets.toString() },
                  { label: "PDR",        value: `${mainFlow.pdr_percent.toFixed(1)}%` },
                  { label: "Throughput", value: `${mainFlow.throughput_kbps.toFixed(2)} Kbps` },
                  { label: "Mean Delay", value: `${mainFlow.mean_delay_ms.toFixed(1)} ms` },
                ].map(row => (
                  <div key={row.label} className="flex justify-between items-center text-sm border-b border-slate-50 pb-3 last:border-0 last:pb-0">
                    <span className="text-slate-500 font-medium">{row.label}</span>
                    <span className="font-bold text-slate-800">{row.value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

        {/* Simulation Summary */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden lg:-mt-[45%]">
          <div className="px-6 py-5 border-b border-slate-100 flex items-center gap-3">
            <div className="bg-slate-50 border border-slate-100 p-2.5 rounded-xl">
              <PlayCircle className="w-5 h-5 text-slate-600" />
            </div>
            <h2 className="text-base font-bold text-slate-800">Simulation Summary</h2>
          </div>
          <div className="p-6">
            {loading ? (
              <ul className="space-y-3">
                {Array.from({ length: 7 }).map((_, i) => (
                  <li key={i} className="flex justify-between items-center text-sm border-b border-slate-50 pb-3 last:border-0 last:pb-0">
                    <div className="h-5 bg-slate-100 rounded w-32 animate-pulse" />
                    <div className="h-5 bg-slate-100 rounded w-20 animate-pulse" />
                  </li>
                ))}
              </ul>
            ) : !summary ? (
              <div className="text-sm text-slate-400 text-center py-6">
                No simulation data available.<br />
                <span className="text-xs">Run a simulation to populate this card.</span>
              </div>
            ) : (
              <ul className="space-y-3">
                {[
                  { k: "Total Nodes",       v: summary.num_nodes },
                  { k: "Routing Protocol",  v: "AODV with Geographic Request Zone" },
                  { k: "Simulation Time",   v: `${summary.duration_seconds} s` },
                  { k: "Attack Enabled",    v: summary.attackEnabled ? "Yes" : "No" },
                  { k: "Malicious Nodes",   v: summary.maliciousNodes?.length > 0 ? summary.maliciousNodes.join(", ") : "None" },
                  { k: "Source to Dest",    v: `${summary.sourceNode} to ${summary.destinationNode}` },
                  { k: "Route Status",      v: route?.status === "safe_route_found" ? "Safe Route Found" : (route?.status === "no_safe_route" || isCompleted) ? "No Safe Route Available" : "N/A" },
                ].map(row => (
                  <li key={row.k} className="flex justify-between text-sm border-b border-slate-50 pb-3 last:border-0 last:pb-0">
                    <span className="text-slate-500 font-medium">{row.k}</span>
                    <span className={`font-bold text-right max-w-[55%] ${
                      row.k === "Route Status" && route?.status === "safe_route_found" ? "text-green-600"
                      : row.k === "Route Status" && route?.status === "no_safe_route" ? "text-red-600"
                      : row.k === "Attack Enabled" && summary.attackEnabled ? "text-red-600"
                      : "text-slate-800"
                    }`}>
                      {String(row.v)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Route / Prevention Summary */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden lg:-mt-[45%]">
          <div className="px-6 py-5 border-b border-slate-100 flex items-center gap-3">
            <div className="bg-green-50 border border-green-100 p-2.5 rounded-xl">
              <Route className="w-5 h-5 text-green-600" />
            </div>
            <h2 className="text-base font-bold text-slate-800">Route / Prevention Summary</h2>
          </div>
          <div className="p-6 space-y-5">
            {loading ? (
              <>
                <div className="rounded-xl p-4 bg-slate-50 border border-slate-100">
                  <div className="h-3 bg-slate-200 rounded w-24 animate-pulse mb-3" />
                  <div className="h-7 bg-slate-200 rounded w-48 animate-pulse" />
                </div>
                <div className="space-y-1">
                  {Array.from({ length: 2 }).map((_, i) => (
                    <div key={i} className="flex items-center justify-between text-sm py-2.5 border-b border-slate-50 last:border-0">
                      <div className="flex items-center gap-2 text-slate-500 font-medium">
                        <div className="w-4 h-4 bg-slate-100 rounded-full animate-pulse" />
                        <div className="h-5 bg-slate-100 rounded w-32 animate-pulse" />
                      </div>
                      <div className="h-5 bg-slate-100 rounded w-16 animate-pulse" />
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <>
                <div className={`rounded-xl p-4 border ${routeDisplay ? "bg-green-50/60 border-green-100" : noSafeRoute ? "bg-red-50/60 border-red-100" : "bg-slate-50 border-slate-100"}`}>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-2 flex items-center gap-2">
                    {routeDisplay ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : noSafeRoute ? <XCircle className="w-4 h-4 text-red-500" /> : <Circle className="w-4 h-4 text-slate-300" />}
                    Active Route
                  </p>
                  <p className={`text-xl font-black tracking-tight ${routeDisplay ? "text-green-700" : noSafeRoute ? "text-red-700 text-base" : "text-slate-400"}`}>
                    {routeDisplay ?? (noSafeRoute ? "No safe route available" : "N/A")}
                  </p>
                </div>
                <div className="space-y-1">
                  {[
                    // {
                    //   icon: <XCircle className="w-4 h-4 text-amber-500" />,
                    //   label: "Blocked Nodes",
                    //   value: prev?.blocked_or_restricted_nodes != null
                    //     ? prev.blocked_or_restricted_nodes.length > 0 ? prev.blocked_or_restricted_nodes.join(", ") : "N/A"
                    //     : "N/A",
                    // },
                    {
                      icon: <ShieldCheck className="w-4 h-4 text-blue-500" />,
                      label: "Recovery Status",
                      value: prev?.recovery_success != null
                        ? prev.recovery_success ? "Not Required" : "Failed"
                        : "N/A",
                    },
                    {
                      icon: <Network className="w-4 h-4 text-indigo-500" />,
                      label: "Geographic Request Zone",
                      value: isCompleted ? "Enabled" : "N/A",
                    },
                  ].map(row => (
                    <div key={row.label} className="flex items-center justify-between text-sm py-2.5 border-b border-slate-50 last:border-0">
                      <div className="flex items-center gap-2 text-slate-500 font-medium">
                        {row.icon}{row.label}
                      </div>
                      <span className="font-bold text-slate-700">{row.value}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Simulation Status */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100 flex items-center gap-3">
            <div className="bg-slate-50 border border-slate-100 p-2.5 rounded-xl">
              <Clock className="w-5 h-5 text-slate-600" />
            </div>
            <h2 className="text-base font-bold text-slate-800">Simulation Status</h2>
          </div>
          <div className="px-6 py-4">
            {loading ? (
              <div>
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-start gap-3 py-3 border-b border-slate-50 last:border-0">
                    <div className="w-4 h-4 bg-slate-100 rounded-full shrink-0 mt-0.5 animate-pulse" />
                    <div className="space-y-1.5 w-full pt-1">
                      <div className="h-4 bg-slate-100 rounded w-40 animate-pulse" />
                      <div className="h-3 bg-slate-100 rounded w-56 animate-pulse" />
                    </div>
                  </div>
                ))}
              </div>
            ) : !isCompleted ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <PlayCircle className="w-10 h-10 text-slate-200 mb-3" />
                <p className="text-sm font-semibold text-slate-500">No simulation data available</p>
                <p className="text-xs text-slate-400 mt-1">Run a simulation to see the status.</p>
              </div>
            ) : (
              <div>
                {stages.map((s, i) => (
                  <StatusRow key={i} label={s.label} sub={s.sub} status={s.status} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
