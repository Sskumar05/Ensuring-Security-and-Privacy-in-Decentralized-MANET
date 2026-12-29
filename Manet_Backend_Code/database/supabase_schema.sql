-- ============================================================================
-- Supabase PostgreSQL Schema for Decentralized MANET Security Project
-- Project: Ensuring Security and Privacy in Decentralized MANETs
-- Version: 2.0.0 (Audited & Production-Ready)
-- ============================================================================

-- Table 1: simulation_runs
CREATE TABLE IF NOT EXISTS simulation_runs (
    run_id VARCHAR(64) PRIMARY KEY,
    status VARCHAR(32) NOT NULL DEFAULT 'completed',
    num_nodes INTEGER NOT NULL,
    attack_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    attacker_nodes JSONB DEFAULT '[]'::jsonb,
    source_node INTEGER DEFAULT 0,
    destination_node INTEGER,
    sim_area VARCHAR(64) DEFAULT '300x300m',
    mobility_model VARCHAR(64) DEFAULT 'RandomWaypoint',
    routing_protocol VARCHAR(64) DEFAULT 'AODV-LAR',
    duration_seconds NUMERIC(8,2),
    config JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sim_runs_created ON simulation_runs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sim_runs_status ON simulation_runs(status);

-- Table 2: network_nodes
CREATE TABLE IF NOT EXISTS network_nodes (
    id BIGSERIAL PRIMARY KEY,
    run_id VARCHAR(64) NOT NULL REFERENCES simulation_runs(run_id) ON DELETE CASCADE,
    node_id INTEGER NOT NULL,
    ip_address VARCHAR(45) NOT NULL,
    role VARCHAR(32) NOT NULL,
    is_malicious BOOLEAN NOT NULL DEFAULT FALSE,
    initial_energy NUMERIC(10,4),
    remaining_energy NUMERIC(10,4),
    consumed_energy NUMERIC(10,4),
    residual_energy_percent NUMERIC(6,3),
    pos_x NUMERIC(10,3),
    pos_y NUMERIC(10,3),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_run_node UNIQUE(run_id, node_id)
);

CREATE INDEX IF NOT EXISTS idx_net_nodes_run ON network_nodes(run_id);
CREATE INDEX IF NOT EXISTS idx_net_nodes_mal ON network_nodes(is_malicious);

-- Table 3: trust_predictions
CREATE TABLE IF NOT EXISTS trust_predictions (
    id BIGSERIAL PRIMARY KEY,
    run_id VARCHAR(64) NOT NULL REFERENCES simulation_runs(run_id) ON DELETE CASCADE,
    node_id INTEGER NOT NULL,
    time_sec NUMERIC(8,4) NOT NULL,
    model_name VARCHAR(64) NOT NULL,
    is_authoritative BOOLEAN NOT NULL DEFAULT TRUE,
    trust_score NUMERIC(6,4) NOT NULL,
    attack_probability NUMERIC(6,4),
    predicted_malicious INTEGER NOT NULL DEFAULT 0,
    inference_status VARCHAR(32) DEFAULT 'completed',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_run_node_time_model UNIQUE(run_id, node_id, time_sec, model_name, is_authoritative)
);

CREATE INDEX IF NOT EXISTS idx_trust_pred_lookup ON trust_predictions(run_id, model_name, is_authoritative);
CREATE INDEX IF NOT EXISTS idx_trust_pred_run_node ON trust_predictions(run_id, node_id);
CREATE INDEX IF NOT EXISTS idx_trust_pred_time ON trust_predictions(time_sec);

-- Table 4: malicious_detections
CREATE TABLE IF NOT EXISTS malicious_detections (
    id BIGSERIAL PRIMARY KEY,
    run_id VARCHAR(64) NOT NULL REFERENCES simulation_runs(run_id) ON DELETE CASCADE,
    node_id INTEGER NOT NULL,
    model_name VARCHAR(64) NOT NULL,
    is_authoritative BOOLEAN NOT NULL DEFAULT TRUE,
    detection_time NUMERIC(8,4),
    minimum_trust_score NUMERIC(6,4),
    active_average_trust_score NUMERIC(6,4),
    latest_trust_score NUMERIC(6,4),
    is_blacklisted BOOLEAN NOT NULL DEFAULT FALSE,
    ground_truth_malicious BOOLEAN NOT NULL DEFAULT FALSE,
    detection_result VARCHAR(64) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_run_node_detection UNIQUE(run_id, node_id, model_name, is_authoritative)
);

CREATE INDEX IF NOT EXISTS idx_mal_det_lookup ON malicious_detections(run_id, model_name, is_authoritative);
CREATE INDEX IF NOT EXISTS idx_mal_det_blacklisted ON malicious_detections(is_blacklisted);

-- Table 5: simulation_metrics
CREATE TABLE IF NOT EXISTS simulation_metrics (
    id BIGSERIAL PRIMARY KEY,
    run_id VARCHAR(64) NOT NULL REFERENCES simulation_runs(run_id) ON DELETE CASCADE,
    scenario_type VARCHAR(32) NOT NULL DEFAULT 'attack', -- 'baseline' or 'attack'
    flow_id INTEGER NOT NULL,
    source_addr VARCHAR(45) NOT NULL,
    dest_addr VARCHAR(45) NOT NULL,
    tx_packets INTEGER NOT NULL,
    rx_packets INTEGER NOT NULL,
    lost_packets INTEGER NOT NULL,
    pdr_percent NUMERIC(6,2) NOT NULL,
    throughput_kbps NUMERIC(10,4) NOT NULL,
    mean_delay_ms NUMERIC(10,4) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_run_scenario_flow UNIQUE(run_id, scenario_type, flow_id)
);

CREATE INDEX IF NOT EXISTS idx_sim_metrics_run ON simulation_metrics(run_id);
CREATE INDEX IF NOT EXISTS idx_sim_metrics_scenario ON simulation_metrics(run_id, scenario_type);

-- Table 6: route_recovery (Supports Multiple Attempts & Model Comparisons)
CREATE TABLE IF NOT EXISTS route_recovery (
    id BIGSERIAL PRIMARY KEY,
    run_id VARCHAR(64) NOT NULL REFERENCES simulation_runs(run_id) ON DELETE CASCADE,
    recovery_attempt VARCHAR(32) NOT NULL DEFAULT 'primary', -- 'primary', 'secondary', 'retry_1'
    recovery_phase VARCHAR(32) NOT NULL DEFAULT 'p2_detour', -- 'p1_attack', 'p2_detour'
    model_name VARCHAR(64) NOT NULL DEFAULT 'Model A (Centralized)',
    source_node INTEGER NOT NULL,
    destination_node INTEGER NOT NULL,
    original_route JSONB NOT NULL DEFAULT '[]'::jsonb,
    recovered_route JSONB NOT NULL DEFAULT '[]'::jsonb,
    original_hop_count INTEGER NOT NULL DEFAULT 0,
    recovered_hop_count INTEGER NOT NULL DEFAULT 0,
    malicious_nodes_avoided JSONB DEFAULT '[]'::jsonb,
    recovery_success BOOLEAN NOT NULL DEFAULT FALSE,
    protocol VARCHAR(32) DEFAULT 'AODV-LAR',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_run_route_attempt UNIQUE(run_id, recovery_attempt, recovery_phase, model_name)
);

CREATE INDEX IF NOT EXISTS idx_route_rec_run ON route_recovery(run_id);
CREATE INDEX IF NOT EXISTS idx_route_rec_lookup ON route_recovery(run_id, model_name, recovery_phase);

-- Table 7: federated_learning_metrics
CREATE TABLE IF NOT EXISTS federated_learning_metrics (
    id BIGSERIAL PRIMARY KEY,
    run_id VARCHAR(64) NOT NULL REFERENCES simulation_runs(run_id) ON DELETE CASCADE,
    experiment_id VARCHAR(128),
    round_number INTEGER NOT NULL,
    client_id INTEGER NOT NULL DEFAULT -1, -- -1 denotes Global Aggregation, >=0 denotes Local Client ID
    sample_count INTEGER NOT NULL,
    training_loss NUMERIC(10,6),
    evaluation_loss NUMERIC(10,6),
    accuracy NUMERIC(6,4),
    precision NUMERIC(6,4),
    recall NUMERIC(6,4),
    f1_score NUMERIC(6,4),
    roc_auc NUMERIC(6,4),
    aggregation_weight NUMERIC(6,4),
    round_status VARCHAR(32) DEFAULT 'completed',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_run_fl_round_client UNIQUE(run_id, round_number, client_id)
);

CREATE INDEX IF NOT EXISTS idx_fl_metrics_run ON federated_learning_metrics(run_id);
CREATE INDEX IF NOT EXISTS idx_fl_metrics_round ON federated_learning_metrics(round_number);

-- Table 8: model_performance
CREATE TABLE IF NOT EXISTS model_performance (
    id BIGSERIAL PRIMARY KEY,
    run_id VARCHAR(64) DEFAULT 'GLOBAL' REFERENCES simulation_runs(run_id) ON DELETE CASCADE,
    model_name VARCHAR(64) NOT NULL,
    evaluation_dataset_id VARCHAR(128) NOT NULL,
    total_samples INTEGER NOT NULL,
    true_positives INTEGER NOT NULL,
    false_positives INTEGER NOT NULL,
    true_negatives INTEGER NOT NULL,
    false_negatives INTEGER NOT NULL,
    accuracy NUMERIC(6,4) NOT NULL,
    precision NUMERIC(6,4) NOT NULL,
    recall NUMERIC(6,4) NOT NULL,
    f1_score NUMERIC(6,4) NOT NULL,
    specificity NUMERIC(6,4),
    roc_auc NUMERIC(6,4),
    is_authoritative BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_model_eval UNIQUE(run_id, model_name, evaluation_dataset_id, is_authoritative)
);

CREATE INDEX IF NOT EXISTS idx_model_perf_lookup ON model_performance(model_name, is_authoritative);
CREATE INDEX IF NOT EXISTS idx_model_perf_run ON model_performance(run_id);

-- ----------------------------------------------------------------------------
-- Row Level Security (RLS) - Idempotent, Safe, and Backend Service-Role Only
-- ----------------------------------------------------------------------------
ALTER TABLE simulation_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE network_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE trust_predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE malicious_detections ENABLE ROW LEVEL SECURITY;
ALTER TABLE simulation_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE route_recovery ENABLE ROW LEVEL SECURITY;
ALTER TABLE federated_learning_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE model_performance ENABLE ROW LEVEL SECURITY;

DO $$ 
DECLARE
    tbl TEXT;
BEGIN
    FOR tbl IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' 
               AND tablename IN ('simulation_runs', 'network_nodes', 'trust_predictions', 
                                 'malicious_detections', 'simulation_metrics', 'route_recovery', 
                                 'federated_learning_metrics', 'model_performance')
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS "Allow service role full access" ON %I;', tbl);
        EXECUTE format('CREATE POLICY "Allow service role full access" ON %I TO service_role USING (true) WITH CHECK (true);', tbl);
    END LOOP;
END $$;
