import {
  SimulationSummary,
  SimulationStatus,
  FlowMetrics,
  ComparisonResponse,
  DynamicTrustAnalysis,
  PreventionSummary,
  RoutingPathResponse,
  NetworkTopologyResponse,
  FLStatus,
  FLRoundsResponse
} from '../types/api';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

const fetchJson = async <T>(endpoint: string): Promise<T> => {
  const response = await fetch(`${API_BASE_URL}${endpoint}`);
  if (!response.ok) {
    throw new Error(`API error: ${response.statusText}`);
  }
  return response.json();
};

const postJson = async <T>(endpoint: string, body: any): Promise<T> => {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.detail || `API error: ${response.statusText}`);
  }
  return response.json();
};

export const fetchHealth = () => fetchJson<{ status: string }>('/health');

export const runSimulation = (
  nNodes: number,
  attackEnabled = false,
  maliciousNodes: number[] = [],
  sourceNode = 0,
  destinationNode: number | null = null,
  simArea: number = 300
) => postJson<any>('/simulation/run', { nNodes, attackEnabled, maliciousNodes, sourceNode, destinationNode, simArea });

export const fetchSimulationStatus = () => fetchJson<SimulationStatus>('/simulation/status');
export const fetchSimulationSummary = () => fetchJson<SimulationSummary>('/simulation/summary');
export const fetchSimulationMetrics = () => fetchJson<FlowMetrics[]>('/simulation/metrics');
export const fetchMetricsComparison = () => fetchJson<ComparisonResponse>('/metrics/comparison');

export const fetchNodes = () => fetchJson<NetworkTopologyResponse>('/network/nodes');
export const fetchRoutingPath = () => fetchJson<RoutingPathResponse>('/routing/path');
export const fetchPreventionSummary = () => fetchJson<PreventionSummary>('/prevention/summary');
export const fetchDynamicTrust = () => fetchJson<DynamicTrustAnalysis>('/trust/dynamic');

export const fetchFLStatus = () => fetchJson<FLStatus>('/fl/status');
export const fetchFLRounds = () => fetchJson<FLRoundsResponse>('/fl/rounds');
export const fetchFLClients = () => fetchJson<any>('/fl/clients');
