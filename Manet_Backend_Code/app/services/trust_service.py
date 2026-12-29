import os
import csv
import json
import subprocess
import sys
from typing import Dict, List, Any, Optional

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
TRUST_DATASET_PATH = os.path.join(BASE_DIR, 'trust_dataset.csv')
PREDICTIONS_PATH = os.path.join(BASE_DIR, 'ml', 'lstm_predictions_node4.csv')
METRICS_PATH = os.path.join(BASE_DIR, 'lstm_metrics.json')
PREDICT_SCRIPT = os.path.join(BASE_DIR, 'test_seed', 'predict_trust.py')
if not os.path.exists(PREDICT_SCRIPT):
    PREDICT_SCRIPT = os.path.join(BASE_DIR, 'ml', 'predict_trust.py')
LSTM_MODEL_PATH = os.path.join(BASE_DIR, 'lstm_trust_model.pth')

def get_trust_scores() -> List[Dict[str, Any]]:
    if not os.path.exists(TRUST_DATASET_PATH):
        return []
    
    # We want to aggregate the behavior for each node
    # capturing any malicious activity that occurred during the run
    agg_scores = {}
    try:
        with open(TRUST_DATASET_PATH, mode='r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                node_id = int(row['node'])
                is_malicious = int(row['label']) == 1
                trust_score = 0.0 if is_malicious else 1.0
                
                if node_id not in agg_scores:
                    agg_scores[node_id] = {
                        "node": node_id,
                        "time": float(row['time']),
                        "rx": int(float(row['rx'])),
                        "fw": int(float(row['fw'])),
                        "drop": int(float(row['drop'])),
                        "malicious": is_malicious,
                        "trust_score": trust_score
                    }
                else:
                    # Update with latest chronological metrics
                    agg_scores[node_id]["time"] = float(row['time'])
                    agg_scores[node_id]["rx"] = int(float(row['rx']))
                    agg_scores[node_id]["fw"] = int(float(row['fw']))
                    agg_scores[node_id]["drop"] = int(float(row['drop']))
                    
                    # Aggregate the worst behavior: if it was EVER malicious, keep it malicious
                    if is_malicious:
                        agg_scores[node_id]["malicious"] = True
                        agg_scores[node_id]["trust_score"] = 0.0
    except Exception as e:
        print(f"Error reading trust scores: {e}")
        return []
        
    return list(agg_scores.values())

def get_trust_prediction() -> List[Dict[str, Any]]:
    if not os.path.exists(PREDICTIONS_PATH):
        return []
        
    predictions = []
    try:
        with open(PREDICTIONS_PATH, mode='r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                predictions.append({
                    "time": float(row['time']),
                    "node": int(row['node']),
                    "prediction": "Malicious",
                    "action": "Blacklisted"
                })
    except Exception as e:
        print(f"Error reading predictions: {e}")
        return []
        
    return predictions

def get_ml_metrics() -> Dict[str, Any]:
    if not os.path.exists(METRICS_PATH):
        return {}
        
    try:
        with open(METRICS_PATH, mode='r', encoding='utf-8') as f:
            data = json.load(f)
            
        return {
            "model_type": "LSTM",
            "framework": "PyTorch",
            "sequence_length": 5,
            "test_accuracy": data.get("test_accuracy", 0.0),
            "test_sample_count": data.get("samples", 0),
            "train_test_split": "80/20",
            "epochs": 20,
            "batch_size": 32,
            "optimizer": "Adam",
            "learning_rate": 0.01,
            "loss_function": "BCELoss",
            "input_features": ["rx_rate", "fw_rate", "drop_rate", "fw_ratio"]
        }
    except Exception as e:
        print(f"Error reading metrics: {e}")
        return {}


def get_dynamic_trust_analysis(
    nNodes: int,
    attackEnabled: bool,
    maliciousNodes: Optional[List[int]],
    trace_csv_path: Optional[str],
    persist: bool = False
) -> Dict[str, Any]:
    """
    Build a dynamic trust analysis result for the current simulation run.

    - Derives per-node trust scores from the trace CSV (if available).
    - Runs LSTM inference on the trace CSV (if trace CSV exists and LSTM model exists).
    - Returns structured data suitable for the Trust Analysis API.
    - Does NOT fabricate scores or predictions; clearly marks when LSTM inference
      is unavailable.
    """
    # Build the base node list from the simulation configuration
    nodes = []
    for i in range(nNodes):
        role = "Source" if i == 0 else "Destination" if i == nNodes - 1 else "Relay"
        # A node is considered malicious only when attackEnabled AND it IS one of the attackers
        is_attacker = attackEnabled and (maliciousNodes is not None and i in maliciousNodes)
        nodes.append({
            "node": i,
            "role": role,
            "trust_score": None,   # will be filled from trace if available
            "malicious": is_attacker,
            "rx": None,
            "fw": None,
            "drop": None,
            "predicted_trust_score": None,
            "minimum_trust_score": None,
            "latest_trust_score": None,
            "active_average_trust_score": None,
            "predicted_malicious": None,
            "trust_threshold": 0.5,
            "ground_truth_malicious": is_attacker,
        })

    # Parse trace CSV if NS-3 produced one
    trace_available = trace_csv_path and os.path.exists(trace_csv_path)
    if trace_available:
        latest_by_node: Dict[int, dict] = {}
        try:
            with open(trace_csv_path, mode='r', encoding='utf-8') as f:
                reader = csv.DictReader(f)
                for row in reader:
                    nid = int(row['node'])
                    latest_by_node[nid] = {
                        "time":  float(row['time']),
                        "rx":    int(float(row['rx'])),
                        "fw":    int(float(row['fw'])),
                        "drop":  int(float(row['drop'])),
                        "label": int(row['label'])
                    }
        except Exception as e:
            print(f"[trust_service] Failed to parse trace CSV: {e}")
            trace_available = False

        if trace_available:
            for n in nodes:
                nid = n["node"]
                if nid in latest_by_node:
                    d = latest_by_node[nid]
                    n["rx"]   = d["rx"]
                    n["fw"]   = d["fw"]
                    n["drop"] = d["drop"]
                    # Derive trust score from actual trace label
                    label_malicious = d["label"] == 1
                    n["malicious"] = n.get("malicious", False) or label_malicious
                    # n["trust_score"] will be overridden by LSTM if available, else we could keep trace label.
                    if n["trust_score"] is None or (label_malicious and n["trust_score"] > 0.0):
                        n["trust_score"] = 0.0 if label_malicious else 1.0

    # Run LSTM inference on the trace if available
    lstm_predictions: List[Dict] = []
    lstm_status = "unavailable"
    lstm_reason = "No per-node trace was produced by this simulation run."

    if trace_available and os.path.exists(LSTM_MODEL_PATH) and os.path.exists(PREDICT_SCRIPT):
        # Use a temp output path so we don't collide
        pred_output = trace_csv_path.replace("_trace.csv", "_lstm_pred.csv")
        active_model = os.getenv("ACTIVE_TRUST_MODEL", "centralized").strip().lower()
        if active_model not in ("centralized", "federated"):
            active_model = "centralized"
        try:
            result = subprocess.run(
                [sys.executable, PREDICT_SCRIPT, trace_csv_path, pred_output, "--model", active_model],
                capture_output=True, text=True, timeout=60,
                cwd=BASE_DIR  # model loaded relative to BASE_DIR
            )
            if result.returncode == 0 and os.path.exists(pred_output):
                with open(pred_output, mode='r', encoding='utf-8') as f:
                    reader = csv.DictReader(f)
                    for row in reader:
                        is_mal = int(row.get('is_malicious', 1)) if 'is_malicious' in row else 1
                        score = float(row.get('score', 0.0 if is_mal else 1.0))
                        node_id = int(row['node'])
                        ground_truth = 1 if (attackEnabled and maliciousNodes and node_id in maliciousNodes) else 0
                        lstm_predictions.append({
                            "time":       float(row['time']),
                            "node":       node_id,
                            "predicted_trust_score": score,
                            "predicted_malicious": is_mal,
                            "ground_truth_malicious": ground_truth,
                            "trust_threshold": 0.5,
                            "prediction": "Malicious" if is_mal == 1 else "Trusted",
                            "action":     "Blacklisted" if is_mal == 1 else "None"
                        })
                lstm_status = "completed"
                lstm_reason = None

                # Verify whether independent shadow inference artifact was produced
                if active_model == "federated":
                    shadow_name = os.path.basename(trace_csv_path).replace("_trace.csv", "_op_shadow_pred.csv")
                    shadow_path = os.path.join(BASE_DIR, "simulation", "results", "dynamic", "op_shadow", shadow_name)
                    if os.path.exists(shadow_path):
                        print(f"[trust_service] Confirmed operational shadow inference artifact at {shadow_path}")
                else:
                    shadow_name = os.path.basename(trace_csv_path).replace("_trace.csv", "_fl_shadow_pred.csv")
                    shadow_path = os.path.join(BASE_DIR, "simulation", "results", "dynamic", "fl_shadow", shadow_name)
                    if os.path.exists(shadow_path):
                        print(f"[trust_service] Confirmed FL shadow inference artifact at {shadow_path}")
            else:
                lstm_status = "failed"
                lstm_reason = (result.stderr or result.stdout or "Unknown error")[:300]
        except Exception as e:
            lstm_status = "failed"
            lstm_reason = str(e)[:300]
    elif not os.path.exists(LSTM_MODEL_PATH):
        lstm_reason = "LSTM model file not found."
    elif not trace_available:
        pass  # reason already set

    # Update node malicious status based on aggregated actual LSTM predictions
    if lstm_status == "completed" and lstm_predictions:
        # Determine active windows from the NS-3 trace if available.
        # A window (length 5) is active when at least one feature across the window
        # has rx_rate > 0, fw_rate > 0, or drop_rate > 0.
        active_windows = set()
        if trace_available and os.path.exists(trace_csv_path):
            try:
                from collections import defaultdict
                nodes_trace = defaultdict(list)
                with open(trace_csv_path, mode='r', encoding='utf-8') as f:
                    t_reader = csv.DictReader(f)
                    for r in t_reader:
                        nodes_trace[int(r['node'])].append({
                            'time': float(r['time']),
                            'rx': float(r['rx']),
                            'fw': float(r['fw']),
                            'drop': float(r['drop'])
                        })
                for nid, records in nodes_trace.items():
                    records.sort(key=lambda x: x['time'])
                    rates = []
                    prev = None
                    for r in records:
                        if prev is None:
                            rx_r = 0.0
                            fw_r = 0.0
                            drop_r = 0.0
                        else:
                            rx_r = max(0.0, r['rx'] - prev['rx'])
                            fw_r = max(0.0, r['fw'] - prev['fw'])
                            drop_r = max(0.0, r['drop'] - prev['drop'])
                        rates.append((rx_r, fw_r, drop_r))
                        prev = r

                    # 5-step sequence alignment matching predict_trust.py
                    for i in range(len(records) - 5 + 1):
                        t_out = round(records[i + 4]['time'] + 0.1, 4)
                        is_active = any((rate[0] > 0 or rate[1] > 0 or rate[2] > 0) for rate in rates[i : i+5])
                        if is_active:
                            active_windows.add((nid, t_out))
            except Exception as e:
                print(f"[trust_service] Warning: Failed to parse trace for active window calculation: {e}")

        # Group sequence predictions chronologically by node
        node_predictions_map = {}
        for p in lstm_predictions:
            node_id = p["node"]
            if node_id not in node_predictions_map:
                node_predictions_map[node_id] = []
            node_predictions_map[node_id].append(p)

        agg_preds = {}
        for node_id, preds in node_predictions_map.items():
            # Ensure predictions are sorted chronologically by time
            preds.sort(key=lambda x: x["time"])

            # 1. Latest Window Trust (chronologically last prediction)
            latest_trust = preds[-1]["predicted_trust_score"] if preds else None

            # 2. Minimum Trust (worst-case indicator across all windows)
            min_trust = min(p["predicted_trust_score"] for p in preds) if preds else None

            # 3. Active Window Average Trust (arithmetic mean of active windows)
            active_scores = [
                p["predicted_trust_score"] for p in preds
                if (node_id, round(p["time"], 4)) in active_windows
            ]
            active_avg_trust = round(sum(active_scores) / len(active_scores), 4) if active_scores else None

            # Classification: preserve existing minimum-trust behavior for backward compatibility
            is_malicious = 1 if any(p["predicted_malicious"] == 1 for p in preds) else 0

            agg_preds[node_id] = {
                "score": min_trust,                          # Backward compatible minimum trust score
                "minimum_trust_score": min_trust,             # Metric C: Minimum Trust
                "latest_trust_score": latest_trust,           # Metric A: Latest Window Trust
                "active_average_trust_score": active_avg_trust, # Metric B: Active Window Average Trust
                "is_malicious": is_malicious
            }

        for n in nodes:
            nid = n["node"]
            if nid in agg_preds:
                p = agg_preds[nid]
                n["predicted_trust_score"] = p["score"]
                n["minimum_trust_score"] = p["minimum_trust_score"]
                n["latest_trust_score"] = p["latest_trust_score"]
                n["active_average_trust_score"] = p["active_average_trust_score"]
                n["predicted_malicious"] = (p["is_malicious"] == 1)
                n["trust_threshold"] = 0.5
                n["ground_truth_malicious"] = (attackEnabled and maliciousNodes and nid in maliciousNodes)
            else:
                n["predicted_trust_score"] = None
                n["minimum_trust_score"] = None
                n["latest_trust_score"] = None
                n["active_average_trust_score"] = None
                n["predicted_malicious"] = None
                n["trust_threshold"] = 0.5
                n["ground_truth_malicious"] = (attackEnabled and maliciousNodes and nid in maliciousNodes)

        # Supabase Centralized Database Persistence Hook (Only when explicitly requested with persist=True)
        if persist and lstm_predictions and trace_csv_path:
            try:
                from app.services.database_service import db_service
                if db_service.is_configured():
                    t_base = os.path.basename(trace_csv_path)
                    run_id_val = t_base.replace("_trace.csv", "").replace("run_", "").replace(".csv", "")
                    m_name = "Model B (Federated)" if active_model == "federated" else "Model A (Centralized)"
                    p_records = []
                    for p in lstm_predictions:
                        p_records.append({
                            "node_id": p["node"],
                            "time_sec": p["time"],
                            "model_name": m_name,
                            "is_authoritative": True,
                            "trust_score": p["predicted_trust_score"],
                            "attack_probability": 1.0 - p["predicted_trust_score"],
                            "predicted_malicious": p["predicted_malicious"]
                        })
                    db_service.save_trust_predictions(run_id_val, p_records)
                    
                    d_records = []
                    for n in nodes:
                        if n.get("predicted_trust_score") is not None:
                            is_mal = n.get("predicted_malicious", False)
                            d_records.append({
                                "node_id": n["node"],
                                "model_name": m_name,
                                "is_authoritative": True,
                                "detection_time": None,
                                "minimum_trust_score": n.get("minimum_trust_score"),
                                "active_average_trust_score": n.get("active_average_trust_score"),
                                "latest_trust_score": n.get("latest_trust_score"),
                                "is_blacklisted": is_mal,
                                "ground_truth_malicious": n.get("ground_truth_malicious", False),
                                "detection_result": "Confirmed Attack Event" if is_mal else "Benign"
                            })
                    db_service.save_malicious_detections(run_id_val, d_records)
            except Exception as db_e:
                print(f"[trust_service] Database persistence notice: {db_e}")

    return {
        "run_config": {
            "nNodes":        nNodes,
            "attackEnabled": attackEnabled,
            "maliciousNodes":  maliciousNodes if maliciousNodes is not None else [],
        },
        "nodes":            nodes,
        "lstm_predictions": lstm_predictions,
        "lstm_status":      lstm_status,
        "lstm_reason":      lstm_reason,
        "trace_available":  trace_available,
    }
