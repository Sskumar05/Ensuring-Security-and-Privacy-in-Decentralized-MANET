export interface SimulationSummary {
  num_nodes: number;
  area: string;
  mobility: string;
  routing: string;
  duration_seconds: number;
  sourceNode: number;
  destinationNode: number;
  main_flow: string;
  attackEnabled: boolean;
  maliciousNodes: number[];
}

export interface SimulationStatus {
  status: 'idle' | 'running' | 'completed' | 'failed' | 'unavailable';
  run_id?: string;
  nNodes?: number;
  sourceNode?: number;
  destinationNode?: number;
  duration_seconds?: number;
  attackEnabled?: boolean;
  maliciousNodes?: number[];
}

export interface FlowMetrics {
  flow_id: number;
  source_addr: string;
  dest_addr: string;
  tx_packets: number;
  rx_packets: number;
  lost_packets: number;
  pdr_percent: number;
  throughput_kbps: number;
  mean_delay_ms: number;
}

export interface EnergyMetrics {
  available: boolean;
  average_percentage: number;
  nodes: {
    node_id: number;
    initial_energy_j: number;
    remaining_energy_j: number;
    consumed_energy_j: number;
    residual_energy_percent: number;
  }[];
}

export interface ComparisonResponse {
  baseline: FlowMetrics;
  attack: FlowMetrics;
  maliciousNodes: number[] | null;
  pdr_drop_percent: number;
  baseline_energy: EnergyMetrics | null;
  current_run_energy: EnergyMetrics | null;
}

export interface TrustNode {
  node: number;
  role: string;
  predicted_trust_score: number | null;
  predicted_malicious: boolean | null;
  ground_truth_malicious: boolean;
  trust_threshold: number;
  rx: number | null;
  fw: number | null;
  drop: number | null;
}

export interface DynamicTrustAnalysis {
  status?: string;
  run_config: {
    nNodes: number;
    attackEnabled: boolean;
    maliciousNodes: number[];
  };
  nodes: TrustNode[];
  lstm_predictions: any[];
  lstm_status: string;
  lstm_reason: string | null;
  trace_available: boolean;
}

export interface RoutingPathResponse {
  route_available: boolean;
  route: string[];
  message: string;
  source?: number;
  destination?: number;
  source_node?: number;
  destination_node?: number;
  maliciousNodes?: number[];
  run_id?: string;
  route_nodes?: number[];
  status?: string;
}

export interface PreventionSummary {
  status?: string;
  reason?: string;
  run_id?: string;
  source?: number;
  destination?: number;
  detected_low_trust_nodes?: number[];
  blocked_or_restricted_nodes?: number[];
  original_route?: string[];
  recovered_route?: string[];
  original_hop_count?: number;
  recovered_hop_count?: number;
  recovery_success?: boolean;
  trust_scores?: Record<string, number>;
  trust_threshold?: number;
  routing_method?: string;
}

export interface NetworkNode {
  id: number;
  ip: string;
  role: string;
  status: string;
}

export interface NetworkTopologyResponse {
  nodes: NetworkNode[];
  network_edges: [number, number][];
  nodes_pos: Record<string, [number, number]>;
}

export interface FLStatus {
  status: string;
  reason: string;
  clients: number;
  rounds: number;
}

export interface FLRoundMetrics {
  round: number;
  global_loss: number;
  global_accuracy: number;
  clients: {
    client_id: number;
    samples: number;
    local_loss: number;
    local_accuracy: number;
  }[];
}

export interface FLRoundsResponse {
  rounds: FLRoundMetrics[];
}

export interface HistoryRunSummary {
  run_id: string;
  status: string;
  num_nodes: number;
  attack_enabled: boolean;
  attacker_nodes: number[];
  source_node: number;
  destination_node: number;
  sim_area: string;
  mobility_model: string;
  routing_protocol: string;
  duration_seconds: number;
  config: any;
  created_at: string;
}

export interface HistoryListResponse {
  total: number;
  runs: HistoryRunSummary[];
  limit: number;
  offset: number;
}

export interface HistoryDetailResponse {
  run_id: string;
  run: HistoryRunSummary;
  counts: {
    network_nodes: number;
    simulation_metrics: number;
    federated_learning_metrics: number;
    federated_learning_rounds: number;
    trust_predictions: number;
    malicious_detections: number;
    route_recovery: number;
    model_performance: number;
  };
  network_nodes: any[];
  simulation_metrics: any[];
  federated_learning_metrics: any[];
  trust_predictions_sample: any[];
  malicious_detections: any[];
  route_recovery: any | null;
  model_performance_note: string;
}

export interface HistoryTrustResponse {
  run_id: string;
  total: number;
  limit: number;
  offset: number;
  predictions: any[];
}

