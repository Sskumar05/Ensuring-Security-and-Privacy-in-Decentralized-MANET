import React, { useState, useEffect } from 'react';
import {
  Database,
  Search,
  RefreshCw,
  Clock,
  ShieldCheck,
  ShieldAlert,
  Server,
  Layers,
  ArrowRight,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Info,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  Cpu,
  Route,
  Activity,
  GitBranch,
  BarChart3
} from 'lucide-react';
import {
  fetchSimulationHistory,
  fetchSimulationHistoryDetail,
  fetchSimulationHistoryTrust
} from '../services/apiService';
import {
  HistoryRunSummary,
  HistoryDetailResponse,
  HistoryTrustResponse
} from '../types/api';

const SimulationHistory: React.FC = () => {
  // List state
  const [runs, setRuns] = useState<HistoryRunSummary[]>([]);
  const [totalRuns, setTotalRuns] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Pagination & Filters
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedNodes, setSelectedNodes] = useState<string>('all');

  // Detail Modal / Drawer state
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null);
  const [detailData, setDetailData] = useState<HistoryDetailResponse | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailTab, setDetailTab] = useState<'overview' | 'nodes' | 'metrics' | 'trust' | 'detections' | 'route' | 'fl'>('overview');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Load runs
  const loadHistory = async () => {
    try {
      setLoading(true);
      setError(null);
      const offset = (page - 1) * pageSize;
      const res = await fetchSimulationHistory({
        limit: pageSize,
        offset,
        search: searchQuery.trim() || undefined,
        status: selectedStatus !== 'all' ? selectedStatus : undefined,
        nodes: selectedNodes !== 'all' ? parseInt(selectedNodes, 10) : undefined,
      });
      setRuns(res.runs || []);
      setTotalRuns(res.total || 0);
    } catch (err: any) {
      console.error('Failed to load history:', err);
      setError(err.message || 'Failed to fetch history from Supabase.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, [page, pageSize, selectedStatus, selectedNodes]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    loadHistory();
  };

  const handleOpenDetail = async (runId: string) => {
    setSelectedRunId(runId);
    setDetailLoading(true);
    setDetailTab('overview');
    try {
      const detail = await fetchSimulationHistoryDetail(runId);
      setDetailData(detail);
    } catch (err: any) {
      console.error('Failed to fetch run details:', err);
      alert('Error fetching details for run: ' + (err.message || runId));
    } finally {
      setDetailLoading(false);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const totalPages = Math.ceil(totalRuns / pageSize) || 1;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 animate-in fade-in duration-300">
      {/* Top Banner / Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-2 bg-[#5141C9]/10 text-[#5141C9] rounded-xl">
              <Database className="w-5 h-5" />
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#252A42] tracking-tight">
              Simulation History & Supabase Audit Vault
            </h1>
          </div>
          <p className="text-[#777B8C] mt-1 text-sm font-normal">
            Direct real-time query interface across all 8 PostgreSQL tables in Supabase project <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-indigo-700">thasamhcmtmurzumyail</code>.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3.5 py-2 bg-white rounded-xl border border-[#E8EAF2] text-xs font-semibold text-[#252A42] flex items-center gap-2 shadow-xs">
            <Server className="w-3.5 h-3.5 text-[#5141C9]" />
            <span>Total Persisted Runs:</span>
            <span className="text-[#5141C9] font-bold">{totalRuns.toLocaleString()}</span>
          </div>

          <button
            onClick={loadHistory}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-[#5141C9] hover:bg-[#4334AF] text-white rounded-xl text-sm font-semibold shadow-md shadow-[#5141C9]/20 transition-all disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#E8EAF2] shadow-xs flex flex-col md:flex-row items-center gap-4">
        <form onSubmit={handleSearchSubmit} className="flex-1 w-full relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by Run ID (e.g. 20261115_010453...)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-24 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#5141C9] focus:bg-white transition-all text-[#252A42]"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1 bg-[#5141C9] text-white text-xs font-medium rounded-lg hover:bg-[#4334AF] transition-colors"
          >
            Search
          </button>
        </form>

        <div className="flex items-center gap-3 w-full md:w-auto shrink-0">
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-500">Status:</label>
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setPage(1);
              }}
              className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-[#5141C9] text-[#252A42]"
            >
              <option value="all">All Statuses</option>
              <option value="completed">Completed</option>
              <option value="failed">Failed</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-500">Nodes:</label>
            <select
              value={selectedNodes}
              onChange={(e) => {
                setSelectedNodes(e.target.value);
                setPage(1);
              }}
              className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-[#5141C9] text-[#252A42]"
            >
              <option value="all">All Topologies</option>
              <option value="5">5 Nodes</option>
              <option value="8">8 Nodes</option>
              <option value="10">10 Nodes</option>
              <option value="15">15 Nodes</option>
              <option value="20">20 Nodes</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-500">Per Page:</label>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(parseInt(e.target.value, 10));
                setPage(1);
              }}
              className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-[#5141C9] text-[#252A42]"
            >
              <option value="10">10</option>
              <option value="15">15</option>
              <option value="25">25</option>
              <option value="50">50</option>
            </select>
          </div>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-sm flex items-center gap-3">
          <XCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Table */}
      <div className="bg-white rounded-2xl border border-[#E8EAF2] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-[#E8EAF2] text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-4">Run ID & Timestamp</th>
                <th className="py-3.5 px-4">Nodes</th>
                <th className="py-3.5 px-4">Attack Scenario</th>
                <th className="py-3.5 px-4">Flow Routing</th>
                <th className="py-3.5 px-4">Duration</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Database Audit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8EAF2] text-xs font-medium text-[#252A42]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <div className="flex items-center justify-center gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin text-[#5141C9]" />
                      <span>Loading records from Supabase...</span>
                    </div>
                  </td>
                </tr>
              ) : runs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No simulation records matched the query.
                  </td>
                </tr>
              ) : (
                runs.map((r) => {
                  const attackCount = r.attacker_nodes ? r.attacker_nodes.length : 0;
                  return (
                    <tr
                      key={r.run_id}
                      className="hover:bg-slate-50/60 transition-colors group cursor-pointer"
                      onClick={() => handleOpenDetail(r.run_id)}
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[12px] font-semibold text-slate-800">
                            {r.run_id}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopy(r.run_id);
                            }}
                            className="text-slate-400 hover:text-[#5141C9] p-0.5 rounded transition-colors"
                            title="Copy Run ID"
                          >
                            {copiedId === r.run_id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{new Date(r.created_at).toLocaleString()}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-semibold text-xs border border-indigo-100">
                          <Cpu className="w-3.5 h-3.5" />
                          {r.num_nodes} Nodes
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        {r.attack_enabled ? (
                          <div className="flex flex-col gap-1 items-start">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 font-medium text-[11px] border border-amber-200">
                              <ShieldAlert className="w-3 h-3 text-amber-600" />
                              Attack Active ({attackCount})
                            </span>
                            <span className="text-[11px] font-mono text-slate-500">
                              Nodes: [{r.attacker_nodes ? r.attacker_nodes.join(', ') : 'none'}]
                            </span>
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 font-medium text-[11px] border border-emerald-200">
                            <ShieldCheck className="w-3 h-3 text-emerald-600" />
                            Baseline (No Attack)
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-mono text-xs text-slate-700 flex items-center gap-1.5">
                          <span>Node {r.source_node}</span>
                          <ArrowRight className="w-3 h-3 text-slate-400" />
                          <span>Node {r.destination_node}</span>
                        </div>
                        <span className="text-[11px] text-slate-400">
                          {r.routing_protocol || 'AODV-LAR'} ({r.mobility_model || 'RWP'})
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-slate-600">
                        {r.duration_seconds ? `${r.duration_seconds.toFixed(1)}s` : '—'}
                      </td>

                      <td className="py-3.5 px-4">
                        {r.status === 'completed' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold text-[11px]">
                            <CheckCircle2 className="w-3 h-3" />
                            completed
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 font-semibold text-[11px]">
                            <XCircle className="w-3 h-3" />
                            {r.status}
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenDetail(r.run_id);
                          }}
                          className="px-3 py-1.5 bg-slate-100 group-hover:bg-[#5141C9] text-slate-600 group-hover:text-white rounded-lg text-xs font-semibold transition-all inline-flex items-center gap-1.5"
                        >
                          <span>Inspect</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-4 border-t border-[#E8EAF2] bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600 font-medium">
          <div>
            Showing <span className="font-bold">{runs.length > 0 ? (page - 1) * pageSize + 1 : 0}</span> to{' '}
            <span className="font-bold">{Math.min(page * pageSize, totalRuns)}</span> of{' '}
            <span className="font-bold">{totalRuns.toLocaleString()}</span> historical runs
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1 || loading}
              className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 py-1 bg-white border border-slate-200 rounded-lg font-semibold text-slate-800">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages || loading}
              className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* DETAIL MODAL / DRAWER */}
      {selectedRunId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-5xl max-h-[92vh] rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="p-2 bg-[#5141C9]/10 text-[#5141C9] rounded-xl">
                  <Database className="w-5 h-5" />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base sm:text-lg font-bold text-[#252A42] font-mono">
                      {selectedRunId}
                    </h2>
                    <button
                      onClick={() => handleCopy(selectedRunId)}
                      className="text-slate-400 hover:text-[#5141C9] p-1 rounded"
                    >
                      {copiedId === selectedRunId ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <span className="text-xs text-slate-500 font-medium">
                    PostgreSQL Record Detail across 8 Supabase Tables
                  </span>
                </div>
              </div>

              <button
                onClick={() => {
                  setSelectedRunId(null);
                  setDetailData(null);
                }}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            {detailLoading || !detailData ? (
              <div className="p-16 text-center text-slate-400 flex flex-col items-center gap-3">
                <RefreshCw className="w-6 h-6 animate-spin text-[#5141C9]" />
                <span className="text-sm font-medium">Querying all 8 Supabase tables for run {selectedRunId}...</span>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto flex flex-col">
                {/* 8-Table Record Counts Ribbon */}
                <div className="p-4 bg-indigo-50/60 border-b border-indigo-100 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
                  <div className="p-2 bg-white rounded-xl border border-indigo-100 text-center shadow-2xs">
                    <div className="text-[10px] text-slate-500 font-bold uppercase truncate">simulation_runs</div>
                    <div className="text-sm font-bold text-indigo-700">1</div>
                  </div>
                  <div className="p-2 bg-white rounded-xl border border-indigo-100 text-center shadow-2xs">
                    <div className="text-[10px] text-slate-500 font-bold uppercase truncate">network_nodes</div>
                    <div className="text-sm font-bold text-indigo-700">{detailData.counts.network_nodes}</div>
                  </div>
                  <div className="p-2 bg-white rounded-xl border border-indigo-100 text-center shadow-2xs">
                    <div className="text-[10px] text-slate-500 font-bold uppercase truncate">sim_metrics</div>
                    <div className="text-sm font-bold text-indigo-700">{detailData.counts.simulation_metrics}</div>
                  </div>
                  <div className="p-2 bg-white rounded-xl border border-indigo-100 text-center shadow-2xs">
                    <div className="text-[10px] text-slate-500 font-bold uppercase truncate">fl_metrics</div>
                    <div className="text-sm font-bold text-indigo-700">{detailData.counts.federated_learning_metrics}</div>
                  </div>
                  <div className="p-2 bg-white rounded-xl border border-indigo-100 text-center shadow-2xs">
                    <div className="text-[10px] text-slate-500 font-bold uppercase truncate">trust_pred</div>
                    <div className="text-sm font-bold text-indigo-700">{detailData.counts.trust_predictions}</div>
                  </div>
                  <div className="p-2 bg-white rounded-xl border border-indigo-100 text-center shadow-2xs">
                    <div className="text-[10px] text-slate-500 font-bold uppercase truncate">malicious_det</div>
                    <div className="text-sm font-bold text-indigo-700">{detailData.counts.malicious_detections}</div>
                  </div>
                  <div className="p-2 bg-white rounded-xl border border-indigo-100 text-center shadow-2xs">
                    <div className="text-[10px] text-slate-500 font-bold uppercase truncate">route_recov</div>
                    <div className="text-sm font-bold text-indigo-700">{detailData.counts.route_recovery}</div>
                  </div>
                  <div className="p-2 bg-white rounded-xl border border-indigo-100 text-center shadow-2xs">
                    <div className="text-[10px] text-slate-500 font-bold uppercase truncate">model_perf</div>
                    <div className="text-sm font-bold text-slate-400">0 (offline)</div>
                  </div>
                </div>

                {/* Sub-Navigation Tabs */}
                <div className="px-5 border-b border-slate-200 bg-white flex items-center gap-2 overflow-x-auto text-xs font-semibold text-slate-600">
                  <button
                    onClick={() => setDetailTab('overview')}
                    className={`py-3 px-3 border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                      detailTab === 'overview'
                        ? 'border-[#5141C9] text-[#5141C9]'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Info className="w-3.5 h-3.5" />
                    <span>Run Overview</span>
                  </button>

                  <button
                    onClick={() => setDetailTab('nodes')}
                    className={`py-3 px-3 border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                      detailTab === 'nodes'
                        ? 'border-[#5141C9] text-[#5141C9]'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Cpu className="w-3.5 h-3.5" />
                    <span>Nodes ({detailData.network_nodes.length})</span>
                  </button>

                  <button
                    onClick={() => setDetailTab('metrics')}
                    className={`py-3 px-3 border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                      detailTab === 'metrics'
                        ? 'border-[#5141C9] text-[#5141C9]'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <BarChart3 className="w-3.5 h-3.5" />
                    <span>Simulation Flows ({detailData.simulation_metrics.length})</span>
                  </button>

                  <button
                    onClick={() => setDetailTab('trust')}
                    className={`py-3 px-3 border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                      detailTab === 'trust'
                        ? 'border-[#5141C9] text-[#5141C9]'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Model A: Trust Scores ({detailData.counts.trust_predictions})</span>
                  </button>

                  <button
                    onClick={() => setDetailTab('detections')}
                    className={`py-3 px-3 border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                      detailTab === 'detections'
                        ? 'border-[#5141C9] text-[#5141C9]'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>Detections ({detailData.malicious_detections.length})</span>
                  </button>

                  <button
                    onClick={() => setDetailTab('route')}
                    className={`py-3 px-3 border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                      detailTab === 'route'
                        ? 'border-[#5141C9] text-[#5141C9]'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Route className="w-3.5 h-3.5" />
                    <span>Route Recovery</span>
                  </button>

                  <button
                    onClick={() => setDetailTab('fl')}
                    className={`py-3 px-3 border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                      detailTab === 'fl'
                        ? 'border-[#5141C9] text-[#5141C9]'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <GitBranch className="w-3.5 h-3.5" />
                    <span>Model B: Shadow FL ({detailData.federated_learning_metrics.length})</span>
                  </button>
                </div>

                {/* Tab Content Panes */}
                <div className="p-6 flex-1 bg-slate-50/50">
                  {/* OVERVIEW TAB */}
                  {detailTab === 'overview' && (
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-white p-4 rounded-2xl border border-slate-200">
                          <span className="text-xs text-slate-400 font-semibold uppercase">Topology & Scale</span>
                          <div className="text-xl font-bold text-slate-800 mt-1">{detailData.run.num_nodes} Ad-Hoc Nodes</div>
                          <div className="text-xs text-slate-500 mt-1">Area: {detailData.run.sim_area}m²</div>
                        </div>

                        <div className="bg-white p-4 rounded-2xl border border-slate-200">
                          <span className="text-xs text-slate-400 font-semibold uppercase">Attack Scenario</span>
                          <div className="text-xl font-bold text-slate-800 mt-1">
                            {detailData.run.attack_enabled ? 'Active Attack' : 'Clean Baseline'}
                          </div>
                          <div className="text-xs text-slate-500 mt-1">
                            Malicious Nodes: [{detailData.run.attacker_nodes ? detailData.run.attacker_nodes.join(', ') : 'none'}]
                          </div>
                        </div>

                        <div className="bg-white p-4 rounded-2xl border border-slate-200">
                          <span className="text-xs text-slate-400 font-semibold uppercase">Routing Execution</span>
                          <div className="text-xl font-bold text-slate-800 mt-1">{detailData.run.routing_protocol || 'AODV-LAR'}</div>
                          <div className="text-xs text-slate-500 mt-1">Mobility: {detailData.run.mobility_model || 'RandomWaypoint'}</div>
                        </div>
                      </div>

                      {/* Model Authority Notice */}
                      <div className="p-4 rounded-2xl border border-indigo-200 bg-indigo-50/70 flex items-start gap-3">
                        <ShieldCheck className="w-5 h-5 text-indigo-700 shrink-0 mt-0.5" />
                        <div className="text-xs text-indigo-950">
                          <strong className="font-bold">Architectural Model Authority Notice:</strong>
                          <p className="mt-1">
                            In accordance with system security boundaries, <strong>Model A (Centralized LSTM)</strong> acts as the <strong>Authoritative</strong> decision-maker for node trust scores, blacklisting, and route re-routing. <strong>Model B (Federated Learning)</strong> operates strictly in <strong>Shadow Mode</strong>, providing privacy-preserving multi-party loss & accuracy convergence metrics without altering live routing decisions.
                          </p>
                        </div>
                      </div>

                      {/* Offline Benchmark Note */}
                      <div className="p-4 rounded-2xl border border-slate-200 bg-white flex items-start gap-3">
                        <Info className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                        <div className="text-xs text-slate-600">
                          <strong className="font-bold">Table <code>model_performance</code> Note:</strong>
                          <p className="mt-0.5">
                            {detailData.model_performance_note}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* NETWORK NODES TAB */}
                  {detailTab === 'nodes' && (
                    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold text-[11px]">
                            <th className="py-2.5 px-4">Node ID</th>
                            <th className="py-2.5 px-4">Role</th>
                            <th className="py-2.5 px-4">Coordinates (X, Y)</th>
                            <th className="py-2.5 px-4">Energy Level</th>
                            <th className="py-2.5 px-4">Malicious Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                          {detailData.network_nodes.map((n: any) => (
                            <tr key={n.id || n.node_id} className="hover:bg-slate-50">
                              <td className="py-2.5 px-4 font-mono font-bold text-slate-900">
                                Node {n.node_id}
                              </td>
                              <td className="py-2.5 px-4">
                                <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                                  n.role === 'source' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                                  n.role === 'destination' ? 'bg-purple-50 text-purple-700 border border-purple-200' :
                                  n.role === 'malicious' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                                  'bg-slate-50 text-slate-600 border border-slate-200'
                                }`}>
                                  {n.role}
                                </span>
                              </td>
                              <td className="py-2.5 px-4 font-mono text-slate-500">
                                ({n.pos_x?.toFixed(1) || '0.0'}, {n.pos_y?.toFixed(1) || '0.0'})
                              </td>
                              <td className="py-2.5 px-4">
                                <span className="font-semibold text-slate-800">
                                  {n.energy_level ? `${n.energy_level}%` : '100%'}
                                </span>
                              </td>
                              <td className="py-2.5 px-4">
                                {n.is_malicious ? (
                                  <span className="text-rose-600 font-semibold flex items-center gap-1">
                                    <XCircle className="w-3.5 h-3.5" /> Malicious
                                  </span>
                                ) : (
                                  <span className="text-emerald-600 font-semibold flex items-center gap-1">
                                    <CheckCircle2 className="w-3.5 h-3.5" /> Benign
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* SIMULATION METRICS TAB */}
                  {detailTab === 'metrics' && (
                    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold text-[11px]">
                            <th className="py-2.5 px-4">Flow ID</th>
                            <th className="py-2.5 px-4">Endpoints</th>
                            <th className="py-2.5 px-4">Packets (TX / RX / Lost)</th>
                            <th className="py-2.5 px-4">PDR (%)</th>
                            <th className="py-2.5 px-4">Throughput (Kbps)</th>
                            <th className="py-2.5 px-4">Mean Delay (ms)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                          {detailData.simulation_metrics.map((m: any, idx: number) => (
                            <tr key={m.id || idx} className="hover:bg-slate-50">
                              <td className="py-2.5 px-4 font-mono font-bold text-slate-900">
                                Flow #{m.flow_id}
                              </td>
                              <td className="py-2.5 px-4 font-mono text-slate-600 text-[11px]">
                                {m.source_addr} &rarr; {m.dest_addr}
                              </td>
                              <td className="py-2.5 px-4 text-slate-600">
                                <span className="text-blue-600 font-semibold">{m.tx_packets}</span> /{' '}
                                <span className="text-emerald-600 font-semibold">{m.rx_packets}</span> /{' '}
                                <span className="text-rose-600 font-semibold">{m.lost_packets}</span>
                              </td>
                              <td className="py-2.5 px-4">
                                <span className={`font-bold ${
                                  m.pdr_percent >= 80 ? 'text-emerald-600' :
                                  m.pdr_percent >= 50 ? 'text-amber-600' : 'text-rose-600'
                                }`}>
                                  {m.pdr_percent?.toFixed(1)}%
                                </span>
                              </td>
                              <td className="py-2.5 px-4 font-mono text-slate-800">
                                {m.throughput_kbps?.toFixed(2)} Kbps
                              </td>
                              <td className="py-2.5 px-4 font-mono text-slate-800">
                                {m.mean_delay_ms?.toFixed(2)} ms
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* TRUST PREDICTIONS TAB */}
                  {detailTab === 'trust' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-lg text-xs font-bold border border-emerald-200">
                            Model A (Centralized LSTM): Authoritative
                          </span>
                          <span className="text-xs text-slate-500">
                            Sample display of 50 records from {detailData.counts.trust_predictions} total records
                          </span>
                        </div>
                      </div>

                      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold text-[11px]">
                              <th className="py-2.5 px-4">Node ID</th>
                              <th className="py-2.5 px-4">Predicted Trust Score</th>
                              <th className="py-2.5 px-4">Threshold</th>
                              <th className="py-2.5 px-4">Predicted Malicious</th>
                              <th className="py-2.5 px-4">Ground Truth</th>
                              <th className="py-2.5 px-4">Model Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                            {detailData.trust_predictions_sample.map((t: any, idx: number) => (
                              <tr key={t.id || idx} className="hover:bg-slate-50">
                                <td className="py-2.5 px-4 font-mono font-bold text-slate-900">
                                  Node {t.node_id}
                                </td>
                                <td className="py-2.5 px-4 font-mono">
                                  <span className={`font-bold ${
                                    t.predicted_trust_score >= 0.7 ? 'text-emerald-600' :
                                    t.predicted_trust_score >= 0.4 ? 'text-amber-600' : 'text-rose-600'
                                  }`}>
                                    {t.predicted_trust_score?.toFixed(4)}
                                  </span>
                                </td>
                                <td className="py-2.5 px-4 font-mono text-slate-500">
                                  {t.trust_threshold || '0.50'}
                                </td>
                                <td className="py-2.5 px-4">
                                  {t.predicted_malicious ? (
                                    <span className="text-rose-600 font-bold">YES (Malicious)</span>
                                  ) : (
                                    <span className="text-emerald-600 font-semibold">NO (Trusted)</span>
                                  )}
                                </td>
                                <td className="py-2.5 px-4 text-slate-500">
                                  {t.ground_truth_malicious ? 'Malicious' : 'Benign'}
                                </td>
                                <td className="py-2.5 px-4">
                                  <span className="text-indigo-700 font-semibold text-[11px]">
                                    Authoritative
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* MALICIOUS DETECTIONS TAB */}
                  {detailTab === 'detections' && (
                    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold text-[11px]">
                            <th className="py-2.5 px-4">Node ID</th>
                            <th className="py-2.5 px-4">Detection Model</th>
                            <th className="py-2.5 px-4">Predicted Malicious</th>
                            <th className="py-2.5 px-4">Ground Truth</th>
                            <th className="py-2.5 px-4">Blacklisted Status</th>
                            <th className="py-2.5 px-4">Authority</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                          {detailData.malicious_detections.length === 0 ? (
                            <tr>
                              <td colSpan={6} className="py-8 text-center text-slate-400">
                                No malicious nodes recorded in this run.
                              </td>
                            </tr>
                          ) : (
                            detailData.malicious_detections.map((d: any, idx: number) => (
                              <tr key={d.id || idx} className="hover:bg-slate-50">
                                <td className="py-2.5 px-4 font-mono font-bold text-slate-900">
                                  Node {d.node_id}
                                </td>
                                <td className="py-2.5 px-4 font-semibold text-slate-800">
                                  {d.detection_model || 'Centralized LSTM'}
                                </td>
                                <td className="py-2.5 px-4 font-bold text-rose-600">
                                  {d.predicted_malicious ? 'MALICIOUS' : 'BENIGN'}
                                </td>
                                <td className="py-2.5 px-4 text-slate-600">
                                  {d.ground_truth_malicious ? 'Ground Truth Malicious' : 'Benign'}
                                </td>
                                <td className="py-2.5 px-4">
                                  {d.blacklisted ? (
                                    <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-bold text-[11px]">
                                      BLACKLISTED
                                    </span>
                                  ) : (
                                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px]">
                                      Active
                                    </span>
                                  )}
                                </td>
                                <td className="py-2.5 px-4 text-indigo-700 font-bold">
                                  {d.is_authoritative ? 'AUTHORITATIVE' : 'SHADOW'}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* ROUTE RECOVERY TAB */}
                  {detailTab === 'route' && (
                    <div className="space-y-4">
                      {detailData.route_recovery ? (
                        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4 shadow-xs">
                          <div className="flex items-center justify-between">
                            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                              <Route className="w-4 h-4 text-[#5141C9]" />
                              <span>Route Recovery Event Record</span>
                            </h3>
                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                              detailData.route_recovery.recovery_success
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}>
                              {detailData.route_recovery.recovery_success ? 'Recovery Successful' : 'Recovery Failed'}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                              <span className="text-[11px] font-bold text-slate-500 uppercase">Original Route</span>
                              <div className="text-sm font-mono font-semibold text-slate-800 mt-1">
                                {Array.isArray(detailData.route_recovery.original_route)
                                  ? detailData.route_recovery.original_route.join(' -> ')
                                  : 'None'}
                              </div>
                              <span className="text-xs text-slate-400 mt-1 block">
                                Hop count: {detailData.route_recovery.original_hop_count}
                              </span>
                            </div>

                            <div className="p-3 bg-emerald-50/70 rounded-xl border border-emerald-200">
                              <span className="text-[11px] font-bold text-emerald-700 uppercase">Recovered Safe Route</span>
                              <div className="text-sm font-mono font-semibold text-emerald-950 mt-1">
                                {Array.isArray(detailData.route_recovery.recovered_route)
                                  ? detailData.route_recovery.recovered_route.join(' -> ')
                                  : 'None'}
                              </div>
                              <span className="text-xs text-emerald-700 mt-1 block">
                                Hop count: {detailData.route_recovery.recovered_hop_count}
                              </span>
                            </div>
                          </div>

                          <div className="text-xs text-slate-600">
                            <strong>Avoided Malicious Nodes: </strong>
                            <span className="font-mono text-rose-700 font-bold">
                              [{detailData.route_recovery.malicious_nodes_avoided?.join(', ') || 'none'}]
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-400">
                          No route recovery record was required or triggered for this simulation.
                        </div>
                      )}
                    </div>
                  )}

                  {/* FEDERATED LEARNING TAB */}
                  {detailTab === 'fl' && (
                    <div className="space-y-4">
                      <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/70 flex items-start gap-3">
                        <GitBranch className="w-5 h-5 text-purple-700 shrink-0 mt-0.5" />
                        <div className="text-xs text-purple-950">
                          <strong className="font-bold">Model B (Federated Learning) Shadow Telemetry:</strong>
                          <p className="mt-1">
                            Federated Learning executes decentralized gradient aggregation (FedAvg) over 5 rounds with 3 participating clients. Each round produces 1 global record + 3 client records = 4 records per round, totaling 20 rows per simulation. Model B runs in shadow telemetry mode.
                          </p>
                        </div>
                      </div>

                      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold text-[11px]">
                              <th className="py-2.5 px-4">Round</th>
                              <th className="py-2.5 px-4">Client ID</th>
                              <th className="py-2.5 px-4">Samples</th>
                              <th className="py-2.5 px-4">Local Loss / Acc</th>
                              <th className="py-2.5 px-4">Global Loss / Acc</th>
                              <th className="py-2.5 px-4">Mode</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                            {detailData.federated_learning_metrics.map((fl: any, idx: number) => (
                              <tr key={fl.id || idx} className="hover:bg-slate-50">
                                <td className="py-2.5 px-4 font-bold text-slate-900">
                                  Round {fl.round_number}
                                </td>
                                <td className="py-2.5 px-4 font-mono font-semibold">
                                  {fl.client_id === 0 ? (
                                    <span className="text-purple-700 font-bold">Global Aggregator (0)</span>
                                  ) : (
                                    <span className="text-slate-600">Client {fl.client_id}</span>
                                  )}
                                </td>
                                <td className="py-2.5 px-4 text-slate-600">
                                  {fl.samples_count || '100'}
                                </td>
                                <td className="py-2.5 px-4 font-mono">
                                  {fl.local_loss !== null ? fl.local_loss.toFixed(4) : '—'} /{' '}
                                  {fl.local_accuracy !== null ? `${(fl.local_accuracy * 100).toFixed(1)}%` : '—'}
                                </td>
                                <td className="py-2.5 px-4 font-mono font-bold text-purple-700">
                                  {fl.global_loss !== null ? fl.global_loss.toFixed(4) : '—'} /{' '}
                                  {fl.global_accuracy !== null ? `${(fl.global_accuracy * 100).toFixed(1)}%` : '—'}
                                </td>
                                <td className="py-2.5 px-4">
                                  <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-800 font-semibold text-[10px]">
                                    SHADOW ONLY
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-200 bg-slate-50/80 flex items-center justify-between text-xs text-slate-500">
              <span className="font-mono text-[11px]">Database: Supabase PostgreSQL (thasamhcmtmurzumyail)</span>
              <button
                onClick={() => {
                  setSelectedRunId(null);
                  setDetailData(null);
                }}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold rounded-xl transition-colors cursor-pointer"
              >
                Close Audit Viewer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SimulationHistory;

