import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import {
  fetchSimulationStatus,
  fetchSimulationSummary,
  fetchPreventionSummary,
  fetchSimulationMetrics,
  fetchDynamicTrust,
  fetchRoutingPath,
  fetchNodes,
  fetchFLStatus,
  fetchFLRounds,
  fetchFLClients,
  fetchMetricsComparison
} from '../services/apiService';
import {
  SimulationStatus,
  SimulationSummary,
  PreventionSummary,
  FlowMetrics,
  DynamicTrustAnalysis,
  RoutingPathResponse,
  NetworkTopologyResponse,
  FLStatus,
  FLRoundMetrics,
  ComparisonResponse
} from '../types/api';

interface SimulationContextProps {
  status: SimulationStatus | null;
  summary: SimulationSummary | null;
  prevention: PreventionSummary | null;
  metrics: FlowMetrics[];
  comparisonMetrics: ComparisonResponse | null;
  trust: DynamicTrustAnalysis | null;
  route: RoutingPathResponse | null;
  topology: NetworkTopologyResponse | null;
  flStatus: FLStatus | null;
  flRounds: FLRoundMetrics[];
  flClients: any[];
  loading: boolean;
  error: string | null;
  lastRefresh: Date | null;
  refreshAll: () => Promise<void>;
  startPollingStatus: () => void;
  stopPollingStatus: () => void;
  clearState: () => void;
}

const SimulationContext = createContext<SimulationContextProps | undefined>(undefined);

export const SimulationProvider = ({ children }: { children: ReactNode }) => {
  const [status, setStatus] = useState<SimulationStatus | null>(null);
  const [summary, setSummary] = useState<SimulationSummary | null>(null);
  const [prevention, setPrevention] = useState<PreventionSummary | null>(null);
  const [metrics, setMetrics] = useState<FlowMetrics[]>([]);
  const [comparisonMetrics, setComparisonMetrics] = useState<ComparisonResponse | null>(null);
  const [trust, setTrust] = useState<DynamicTrustAnalysis | null>(null);
  const [route, setRoute] = useState<RoutingPathResponse | null>(null);
  const [topology, setTopology] = useState<NetworkTopologyResponse | null>(null);
  const [flStatus, setFlStatus] = useState<FLStatus | null>(null);
  const [flRounds, setFlRounds] = useState<FLRoundMetrics[]>([]);
  const [flClients, setFlClients] = useState<any[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  
  const [isPolling, setIsPolling] = useState(false);

  const clearState = useCallback(() => {
    setStatus(null);
    setSummary(null);
    setPrevention(null);
    setMetrics([]);
    setComparisonMetrics(null);
    setTrust(null);
    setRoute(null);
    setTopology(null);
    setFlStatus(null);
    setFlRounds([]);
    setFlClients([]);
    setError(null);
  }, []);

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    try {
      const [
        s, sm, p, m, comp, t, r, topo, flS, flR, flC
      ] = await Promise.all([
        fetchSimulationStatus().catch(() => null),
        fetchSimulationSummary().catch(() => null),
        fetchPreventionSummary().catch(() => null),
        fetchSimulationMetrics().catch(() => []),
        fetchMetricsComparison().catch(() => null),
        fetchDynamicTrust().catch(() => null),
        fetchRoutingPath().catch(() => null),
        fetchNodes().catch(() => null),
        fetchFLStatus().catch(() => null),
        fetchFLRounds().catch(() => null),
        fetchFLClients().catch(() => null)
      ]);
      
      setStatus(s);
      setSummary(sm);
      setPrevention(p);
      setMetrics(m ?? []);
      setComparisonMetrics(comp);
      setTrust(t);
      setRoute(r);
      setTopology(topo);
      setFlStatus(flS);
      setFlRounds(flR?.rounds || []);
      setFlClients(flC?.clients || []);
      setLastRefresh(new Date());
    } catch (err: any) {
      setError(err.message || "Failed to fetch simulation data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPolling) {
      interval = setInterval(async () => {
        try {
          const s = await fetchSimulationStatus();
          setStatus(s);
          if (s.status === 'completed' || s.status === 'failed') {
            setIsPolling(false);
            if (s.status === 'completed') {
               fetchAllData();
            }
          }
        } catch (e) {
          setIsPolling(false);
        }
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [isPolling, fetchAllData]);

  const startPollingStatus = useCallback(() => setIsPolling(true), []);
  const stopPollingStatus = useCallback(() => setIsPolling(false), []);

  return (
    <SimulationContext.Provider
      value={{
        status,
        summary,
        prevention,
        metrics,
        comparisonMetrics,
        trust,
        route,
        topology,
        flStatus,
        flRounds,
        flClients,
        loading,
        error,
        lastRefresh,
        refreshAll: fetchAllData,
        startPollingStatus,
        stopPollingStatus,
        clearState
      }}
    >
      {children}
    </SimulationContext.Provider>
  );
};

export const useSimulation = () => {
  const context = useContext(SimulationContext);
  if (context === undefined) {
    throw new Error('useSimulation must be used within a SimulationProvider');
  }
  return context;
};
