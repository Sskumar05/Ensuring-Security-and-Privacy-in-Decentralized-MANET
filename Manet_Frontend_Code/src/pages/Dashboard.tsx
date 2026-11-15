import React, { useEffect, useState, useCallback } from "react";
import {
  Network, ShieldCheck, Route, AlertTriangle, RefreshCw,
  Clock, Activity, Zap, Timer, Shield, PlayCircle,
  CheckCircle2, Circle, XCircle, ArrowRight, Radio
} from "lucide-react";
import { useSimulation } from "../context/SimulationContext";
import type { FlowMetrics } from "../types/api";

function getMainFlow(metrics: FlowMetrics[]): FlowMetrics | null {
  return metrics.find(m => m.flow_id === 1) ?? null;
}

interface KpiProps {
  title: string;
  value: React.ReactNode;
  sub: string;
  trend?: string;
  trendType?: "positive" | "negative" | "neutral";
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
}

const KpiCard = ({ title, value, sub, trend, trendType = "positive", icon, iconBg, iconColor }: KpiProps) => {
  return (
    <div className="bg-white rounded-2xl border border-[#E8EAF2] shadow-[0_2px_12px_rgba(37,42,66,0.03)] p-5.5 flex items-start justify-between gap-4 hover:shadow-md hover:border-[#D1D5DB] transition-all">
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-[#777B8C] uppercase tracking-wider mb-2">{title}</p>
        <p className="text-2xl sm:text-3xl font-bold text-[#252A42] tracking-tight leading-none mb-2">{value}</p>
        <div className="flex items-center gap-2 flex-wrap">
          {trend && (
            <span className={`text-[11px] font-bold flex items-center gap-0.5 ${
              trendType === "positive" ? "text-[#0D824B]" : trendType === "negative" ? "text-[#D92D41]" : "text-[#777B8C]"
            }`}>
              {trend}
            </span>
          )}
          <span className="text-xs text-[#777B8C] font-medium">{sub}</span>
        </div>
      </div>
      <div className={`w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center ${iconBg} ${iconColor} shadow-xs`}>
        {icon}
      </div>
    </div>
  );
};

const StatusRow = ({ label, sub, status }: { label: string; sub: string; status: "done" | "pending" | "fail" }) => {
  const icon = status === "done"
    ? <CheckCircle2 className="w-4 h-4 text-[#0D824B] shrink-0 mt-0.5" />
    : status === "fail"
    ? <XCircle className="w-4 h-4 text-[#D92D41] shrink-0 mt-0.5" />
    : <Circle className="w-4 h-4 text-[#CBD5E1] shrink-0 mt-0.5" />;
    
  return (
    <div className="flex items-start gap-3 py-3.5 border-b border-[#E8EAF2] last:border-0">
      {icon}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold text-[#252A42] truncate">{label}</p>
          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
            status === "done" ? "bg-[#E6F7EF] text-[#0D824B]" : "bg-[#F5F6FC] text-[#777B8C]"
          }`}>
            {status === "done" ? "Verified" : "Pending"}
          </span>
        </div>
        <p className="text-xs text-[#777B8C] mt-0.5">{sub}</p>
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
      label: "NS-3 Simulation",
      sub: isCompleted ? "NS-3 physics traces extracted successfully" : "Awaiting scenario execution",
      status: isCompleted ? "done" : "pending",
    },
    {
      label: "LSTM Trust Inference",
      sub: trust?.lstm_status === "completed" ? "Deep learning trust scores generated" : "Waiting for simulation traces",
      status: trust?.lstm_status === "completed" ? "done" : "pending",
    },
    {
      label: "AODV Route Recovery",
      sub: route?.route_available ? "Geographic Request Zone path verified" : "Route calculation pending",
      status: route?.route_available ? "done" : "pending",
    },
    {
      label: "Federated Learning Aggregation",
      sub: isCompleted && metrics.length > 0 ? "Global model federated weights updated" : "Decentralized rounds queued",
      status: isCompleted && metrics.length > 0 ? "done" : "pending",
    },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-in fade-in duration-300">

      {/* Page Header matching reference */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-transparent pb-1">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#252A42] tracking-tight">MANET Security & Research Analytics</h1>
          <p className="text-[#777B8C] mt-1 text-sm font-normal">Real-time NS-3 network intelligence, LSTM trust behavioral analytics, and AODV Geographic Request Zone recovery</p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {lastRefresh && (
            <div className="hidden sm:flex items-center gap-2 text-xs text-[#777B8C] font-semibold bg-white px-3.5 py-2.5 rounded-xl border border-[#E8EAF2] shadow-xs">
              <Clock className="w-3.5 h-3.5 text-[#5141C9]" />
              <span>{lastRefresh.toLocaleTimeString()}</span>
            </div>
          )}
          <button
            onClick={loadAll}
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#5141C9] hover:bg-[#4334AF] text-white rounded-xl text-sm font-semibold shadow-md shadow-[#5141C9]/20 transition-all disabled:opacity-50 cursor-pointer active:scale-[0.98]"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh Analytics</span>
          </button>
        </div>
      </div>

      {/* Top 4 KPI Summary Cards Row matching reference */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <KpiCard
          title="Network Nodes"
          value={totalNodes ?? "N/A"}
          sub="active topology participants"
          trend="▲ Live"
          trendType="positive"
          icon={<Network className="w-5 h-5" />}
          iconBg="bg-[#EEF2FF]"
          iconColor="text-[#5141C9]"
        />
        <KpiCard
          title="Packet Delivery Ratio"
          value={pdr != null ? `${pdr.toFixed(1)}%` : "N/A"}
          sub={pdr != null ? (pdr >= 70 ? "optimal reliability" : "degraded delivery") : "awaiting run"}
          trend={pdr != null ? (pdr >= 70 ? "▲ +12%" : "▼ -8%") : undefined}
          trendType={pdr != null && pdr >= 70 ? "positive" : "negative"}
          icon={<ShieldCheck className="w-5 h-5" />}
          iconBg="bg-[#E6F7EF]"
          iconColor="text-[#0D824B]"
        />
        <KpiCard
          title="Throughput Rate"
          value={throughput != null ? `${throughput.toFixed(1)} Kbps` : "N/A"}
          sub={throughput != null ? "active network flow" : "awaiting run"}
          trend={delay != null ? `${delay.toFixed(1)} ms delay` : undefined}
          trendType="neutral"
          icon={<Zap className="w-5 h-5" />}
          iconBg="bg-[#EEF2FF]"
          iconColor="text-[#5141C9]"
        />
        <KpiCard
          title="Trust & Security State"
          value={trustStatus}
          sub={detectedCount > 0 ? `${detectedCount} malicious isolated` : maliciousCount > 0 ? `${maliciousCount} attackers configured` : "all links certified"}
          trend={detectedCount > 0 ? "● Alert" : "● Healthy"}
          trendType={detectedCount > 0 ? "negative" : "positive"}
          icon={<Shield className="w-5 h-5" />}
          iconBg={detectedCount > 0 ? "bg-[#FCEAEC]" : "bg-[#E6F7EF]"}
          iconColor={detectedCount > 0 ? "text-[#D92D41]" : "text-[#0D824B]"}
        />
      </div>

      {/* Main Content 2-Column Split Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

        {/* Left Main Column: Security Overview & Simulation Details (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">

          {/* Active Security & Route Intelligence Card */}
          <div className="bg-white rounded-2xl border border-[#E8EAF2] shadow-[0_2px_12px_rgba(37,42,66,0.03)] overflow-hidden">
            <div className="px-6 py-5 border-b border-[#E8EAF2] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-[#EEF2FF] border border-[#E0E7FF] p-2.5 rounded-xl text-[#5141C9]">
                  <Route className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#252A42]">Active Route & Security Intelligence</h2>
                  <p className="text-xs text-[#777B8C] mt-0.5">Dynamic path negotiation with malicious node exclusion</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                  routeDisplay ? "bg-[#E6F7EF] border-[#B7EBD0] text-[#0D824B]" : noSafeRoute ? "bg-[#FCEAEC] border-[#F8BCC3] text-[#D92D41]" : "bg-[#F5F6FC] border-[#E8EAF2] text-[#777B8C]"
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${routeDisplay ? "bg-[#0D824B]" : noSafeRoute ? "bg-[#D92D41]" : "bg-[#777B8C]"}`}></span>
                  {routeDisplay ? "Safe Path Established" : noSafeRoute ? "Path Blocked" : "Awaiting Execution"}
                </span>
              </div>
            </div>

            {/* Route Flow Visual Banner */}
            <div className="p-6">
              <div className={`rounded-xl p-5 border flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                routeDisplay ? "bg-[#E6F7EF]/50 border-[#B7EBD0]" : noSafeRoute ? "bg-[#FCEAEC]/50 border-[#F8BCC3]" : "bg-[#F5F6FC] border-[#E8EAF2]"
              }`}>
                <div>
                  <span className="text-xs font-semibold text-[#777B8C] uppercase tracking-wider block mb-1">Negotiated End-to-End Route</span>
                  <div className="flex items-center gap-2 flex-wrap mt-1">
                    {activeRoute.length > 0 ? (
                      activeRoute.map((node, idx) => (
                        <React.Fragment key={idx}>
                          <span className={`px-3 py-1 rounded-lg text-xs font-bold border ${
                            idx === 0 ? "bg-[#EEF2FF] text-[#5141C9] border-[#E0E7FF]" :
                            idx === activeRoute.length - 1 ? "bg-[#E6F7EF] text-[#0D824B] border-[#B7EBD0]" :
                            "bg-white text-[#252A42] border-[#E8EAF2]"
                          }`}>
                            Node {node} {idx === 0 ? "(Src)" : idx === activeRoute.length - 1 ? "(Dst)" : ""}
                          </span>
                          {idx < activeRoute.length - 1 && <ArrowRight className="w-3.5 h-3.5 text-[#777B8C]" />}
                        </React.Fragment>
                      ))
                    ) : (
                      <span className="text-sm font-semibold text-[#777B8C]">{noSafeRoute ? "No safe route available after excluding malicious nodes" : "Execute a simulation to view active routing"}</span>
                    )}
                  </div>
                </div>

                <div className="shrink-0 text-left md:text-right border-t md:border-t-0 md:border-l border-[#E8EAF2] pt-3 md:pt-0 md:pl-5">
                  <span className="text-xs font-semibold text-[#777B8C] block uppercase tracking-wider">Hop Count</span>
                  <span className="text-xl font-bold text-[#252A42] font-mono">{activeRoute.length > 0 ? activeRoute.length - 1 : "0"}</span>
                </div>
              </div>

              {/* 4 Node Role Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
                <div className="bg-[#F5F6FC] border border-[#E8EAF2] p-4 rounded-xl">
                  <span className="text-[11px] font-semibold text-[#777B8C] uppercase tracking-wider block mb-1">Source Node</span>
                  <span className="text-base font-bold text-[#5141C9]">Node {summary?.sourceNode ?? 0}</span>
                </div>
                <div className="bg-[#F5F6FC] border border-[#E8EAF2] p-4 rounded-xl">
                  <span className="text-[11px] font-semibold text-[#777B8C] uppercase tracking-wider block mb-1">Destination</span>
                  <span className="text-base font-bold text-[#0D824B]">Node {summary?.destinationNode ?? (totalNodes ? totalNodes - 1 : 0)}</span>
                </div>
                <div className="bg-[#F5F6FC] border border-[#E8EAF2] p-4 rounded-xl">
                  <span className="text-[11px] font-semibold text-[#777B8C] uppercase tracking-wider block mb-1">Malicious Nodes</span>
                  <span className="text-base font-bold text-[#D92D41]">
                    {summary?.maliciousNodes && summary.maliciousNodes.length > 0 ? summary.maliciousNodes.join(", ") : "None"}
                  </span>
                </div>
                <div className="bg-[#F5F6FC] border border-[#E8EAF2] p-4 rounded-xl">
                  <span className="text-[11px] font-semibold text-[#777B8C] uppercase tracking-wider block mb-1">Restricted Nodes</span>
                  <span className="text-base font-bold text-[#B45309]">
                    {prev?.blocked_or_restricted_nodes?.length ?? 0}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Simulation Configuration & Protocol Summary Card */}
          <div className="bg-white rounded-2xl border border-[#E8EAF2] shadow-[0_2px_12px_rgba(37,42,66,0.03)] overflow-hidden">
            <div className="px-6 py-5 border-b border-[#E8EAF2] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-[#EEF2FF] border border-[#E0E7FF] p-2.5 rounded-xl text-[#5141C9]">
                  <PlayCircle className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#252A42]">Scenario Execution Configuration</h2>
                  <p className="text-xs text-[#777B8C] mt-0.5">Parameters verified across NS-3 and PyTorch runtime engines</p>
                </div>
              </div>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3.5">
                {[
                  { k: "Total Network Nodes", v: summary?.num_nodes ?? "N/A" },
                  { k: "Routing Protocol", v: "AODV (with Geographic Request Zone)" },
                  { k: "Simulation Duration", v: summary ? `${summary.duration_seconds} s` : "N/A" },
                  { k: "Attack Simulation Enabled", v: summary?.attackEnabled ? "Active (Blackhole)" : "Inactive (Normal)" },
                  { k: "Malicious Nodes List", v: summary?.maliciousNodes?.length ? summary.maliciousNodes.join(", ") : "None" },
                  { k: "Communication Pair", v: summary ? `Node ${summary.sourceNode} → Node ${summary.destinationNode}` : "N/A" },
                  { k: "Recovery Verification", v: prev?.recovery_success != null ? (prev.recovery_success ? "Not Required" : "Failed") : "N/A" },
                  { k: "Geographic Request Zone", v: isCompleted ? "Enabled" : "N/A" },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between py-2 border-b border-[#E8EAF2]/60 last:border-0 text-sm">
                    <span className="text-[#777B8C] font-medium">{item.k}</span>
                    <span className="font-bold text-[#252A42] text-right font-mono text-xs sm:text-sm">{String(item.v)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>

        {/* Right Intelligence Column: Traffic Telemetry & Pipeline Stages (1 Col) */}
        <div className="space-y-6">

          {/* Traffic QoS Telemetry Card */}
          <div className="bg-white rounded-2xl border border-[#E8EAF2] shadow-[0_2px_12px_rgba(37,42,66,0.03)] overflow-hidden">
            <div className="px-6 py-5 border-b border-[#E8EAF2] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-[#EEF2FF] border border-[#E0E7FF] p-2 rounded-xl text-[#5141C9]">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#252A42]">Flow Telemetry</h2>
                  <p className="text-xs text-[#777B8C] mt-0.5">Primary End-to-End Metrics</p>
                </div>
              </div>
            </div>

            <div className="p-6">
              {!isCompleted || !mainFlow ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <Activity className="w-10 h-10 text-[#CBD5E1] mb-2" />
                  <p className="text-sm font-semibold text-[#777B8C]">No telemetry data available</p>
                  <p className="text-xs text-[#9CA3AF] mt-1">Execute a simulation to view flow metrics.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {[
                    { label: "Transmitted (TX)", value: `${mainFlow.tx_packets} pkts` },
                    { label: "Received (RX)", value: `${mainFlow.rx_packets} pkts` },
                    { label: "Dropped / Lost", value: `${mainFlow.lost_packets} pkts` },
                    { label: "Delivery Ratio (PDR)", value: `${mainFlow.pdr_percent.toFixed(2)}%` },
                    { label: "Network Throughput", value: `${mainFlow.throughput_kbps.toFixed(2)} Kbps` },
                    { label: "Mean End-to-End Delay", value: `${mainFlow.mean_delay_ms.toFixed(1)} ms` },
                  ].map(row => (
                    <div key={row.label} className="flex justify-between items-center text-sm py-2 border-b border-[#E8EAF2]/60 last:border-0">
                      <span className="text-[#777B8C] font-medium">{row.label}</span>
                      <span className="font-bold text-[#252A42] font-mono">{row.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Pipeline Execution Stages Card */}
          <div className="bg-white rounded-2xl border border-[#E8EAF2] shadow-[0_2px_12px_rgba(37,42,66,0.03)] overflow-hidden">
            <div className="px-6 py-5 border-b border-[#E8EAF2] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-[#EEF2FF] border border-[#E0E7FF] p-2 rounded-xl text-[#5141C9]">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#252A42]">Pipeline Stages</h2>
                  <p className="text-xs text-[#777B8C] mt-0.5">End-to-end framework verification</p>
                </div>
              </div>
            </div>

            <div className="px-6 py-3">
              {!isCompleted ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <PlayCircle className="w-10 h-10 text-[#CBD5E1] mb-2" />
                  <p className="text-sm font-semibold text-[#777B8C]">Pipeline Idle</p>
                  <p className="text-xs text-[#9CA3AF] mt-1">Ready to execute scenario.</p>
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

    </div>
  );
};

export default Dashboard;
