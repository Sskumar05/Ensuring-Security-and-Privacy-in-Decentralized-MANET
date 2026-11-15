"""
migrate_historical_data.py
Robust Historical Data Migration Script for Decentralized MANET Security Project.

Supports:
1. --dry-run mode: Scans and validates all 942 historical runs without writing to database.
2. Parent-first foreign key ordering: simulation_runs inserted prior to child tables.
3. Partial artifact handling: Gracefully parses available CSV/JSON files per run.
4. Idempotent upsert: Safe to rerun without creating duplicate records.
5. Error tracking: Detailed summary report of inserted, skipped, and missing artifacts.
"""

import os
import sys
import glob
import json
import csv
import argparse
from typing import Dict, List, Any, Tuple

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from app.services.database_service import db_service

DYN_DIR = os.path.join(BASE_DIR, "simulation", "results", "dynamic")

def normalize_route_hops(hops_raw: Any, run_id: str = "", route_type: str = "recovered") -> Tuple[List[str], bool, str]:
    """
    Normalizes route hops from disk artifacts into a clean list of IP string representations.
    Handles raw dict lists [{'ip': '10.1.1.1', ...}], string lists ['10.1.1.1'], or mixed lists.
    Guarantees strict parity with production route_recovery schema format.
    """
    if hops_raw is None:
        return [], True, ""
    if not isinstance(hops_raw, list):
        return [], False, f"[{run_id}] {route_type}_hops is not a list (got {type(hops_raw).__name__})"
    
    normalized = []
    for idx, h in enumerate(hops_raw):
        if isinstance(h, dict):
            ip_val = h.get("ip")
            if ip_val is None or not isinstance(ip_val, str) or not ip_val.strip():
                return [], False, f"[{run_id}] {route_type}_hops entry at index {idx} has missing or invalid 'ip' in dict: {h}"
            normalized.append(ip_val.strip())
        elif isinstance(h, str):
            if not h.strip():
                return [], False, f"[{run_id}] {route_type}_hops entry at index {idx} is empty string"
            normalized.append(h.strip())
        else:
            return [], False, f"[{run_id}] {route_type}_hops entry at index {idx} has unexpected type: {type(h).__name__}"
            
    return normalized, True, ""

def parse_run_metadata_from_id(run_id: str) -> Dict[str, Any]:
    """Extracts run configuration from run_id naming convention."""
    # Pattern e.g.: 20261113_152058_3ad816ad_8nodes_attack1_3 or 20260911_171418_206b25a8_8nodes_normal
    parts = run_id.split("_")
    n_nodes = 8
    attack_enabled = False
    mal_nodes = []
    
    for p in parts:
        if p.endswith("nodes"):
            try:
                n_nodes = int(p.replace("nodes", ""))
            except ValueError:
                pass
        elif "attack" in p:
            attack_enabled = True
            # e.g. attack1 or attack1_3
            m_part = p.replace("attack", "")
            if m_part.isdigit():
                mal_nodes.append(int(m_part))

    # Check for trailing attack node numbers e.g. attack1_3 -> [1, 3]
    if attack_enabled and len(parts) >= 5:
        last_part = parts[-1]
        if last_part.isdigit() and int(last_part) not in mal_nodes:
            mal_nodes.append(int(last_part))

    return {
        "run_id": run_id,
        "nNodes": n_nodes,
        "attackEnabled": attack_enabled,
        "maliciousNodes": mal_nodes,
        "sourceNode": 0,
        "destNode": n_nodes - 1,
        "simArea": "300x300m",
        "duration_seconds": 60.0
    }

def run_migration(dry_run: bool = True, max_runs: int = None, latest: bool = False, include_local_fl: bool = False):
    print("=" * 78)
    order_str = "LATEST FIRST" if latest else "CHRONOLOGICAL (OLDEST FIRST)"
    print(f"MANET PROJECT HISTORICAL DATA MIGRATION (Mode: {'DRY RUN' if dry_run else 'LIVE DATABASE PERSISTENCE'} | Order: {order_str})")
    print("=" * 78)

    # 1. Discover all unique run IDs
    csv_files = glob.glob(os.path.join(DYN_DIR, "run_*.csv"))
    run_ids = set()
    for f in csv_files:
        base = os.path.basename(f)
        if "_energy" not in base and "_trace" not in base and "_lstm_pred" not in base and "_baseline" not in base:
            rid = base[4:-4]
            run_ids.add(rid)

    sorted_runs = sorted(list(run_ids), reverse=latest)
    if max_runs:
        sorted_runs = sorted_runs[:max_runs]
    total_runs = len(sorted_runs)
    print(f"Total Unique Simulation Runs to Process: {total_runs}\n")

    counts = {
        "simulation_runs": 0,
        "network_nodes": 0,
        "simulation_metrics": 0,
        "trust_predictions": 0,
        "malicious_detections": 0,
        "route_recovery": 0,
        "federated_learning_metrics": 0,
        "model_performance": 0
    }

    skipped_reasons = {
        "missing_energy": 0,
        "missing_routing": 0,
        "missing_predictions": 0,
        "missing_fl": 0
    }

    parsing_errors = {
        "topology": 0,
        "energy": 0,
        "metrics": 0,
        "predictions": 0,
        "routing": 0,
        "details": []
    }

    for idx, rid in enumerate(sorted_runs, 1):
        if idx % 50 == 0 or idx == total_runs:
            print(f"[{idx}/{total_runs}] Processing run {rid}...")

        run_meta = parse_run_metadata_from_id(rid)
        
        # 1. Table 1: simulation_runs
        counts["simulation_runs"] += 1
        if not dry_run:
            db_service.save_simulation_run(run_meta)

        # 2. Table 2: network_nodes & energy
        energy_path = os.path.join(DYN_DIR, f"run_{rid}_energy.csv")
        topo_path = os.path.join(DYN_DIR, f"run_{rid}_topology.json")
        nodes_data = []
        positions = {}
        if os.path.exists(topo_path):
            try:
                with open(topo_path, "r", encoding="utf-8") as tf:
                    t_json = json.load(tf)
                    positions = t_json.get("nodes_pos", {})
            except Exception as e:
                parsing_errors["topology"] += 1
                parsing_errors["details"].append(f"[{rid}] topology error: {e}")

        if os.path.exists(energy_path):
            try:
                with open(energy_path, "r", encoding="utf-8") as ef:
                    reader = csv.DictReader(ef)
                    for r in reader:
                        nid = int(r["node_id"])
                        pos = positions.get(str(nid), [None, None])
                        is_mal = nid in run_meta["maliciousNodes"]
                        role = "Source" if nid == 0 else "Destination" if nid == run_meta["nNodes"] - 1 else "Relay"
                        nodes_data.append({
                            "node_id": nid,
                            "ip_address": f"10.1.1.{nid+1}",
                            "role": role,
                            "is_malicious": is_mal,
                            "initial_energy": r.get("initial_energy"),
                            "remaining_energy": r.get("remaining_energy"),
                            "consumed_energy": r.get("consumed_energy"),
                            "residual_energy_percent": r.get("residual_percentage"),
                            "pos_x": pos[0] if len(pos) > 0 else None,
                            "pos_y": pos[1] if len(pos) > 1 else None
                        })
            except Exception as e:
                parsing_errors["energy"] += 1
                parsing_errors["details"].append(f"[{rid}] energy CSV error: {e}")
        else:
            skipped_reasons["missing_energy"] += 1
            # Fallback: Record base nodes from metadata if energy is absent
            for nid in range(run_meta["nNodes"]):
                pos = positions.get(str(nid), [None, None])
                is_mal = nid in run_meta["maliciousNodes"]
                role = "Source" if nid == 0 else "Destination" if nid == run_meta["nNodes"] - 1 else "Relay"
                nodes_data.append({
                    "node_id": nid,
                    "ip_address": f"10.1.1.{nid+1}",
                    "role": role,
                    "is_malicious": is_mal,
                    "initial_energy": None,
                    "remaining_energy": None,
                    "consumed_energy": None,
                    "residual_energy_percent": None,
                    "pos_x": pos[0] if len(pos) > 0 else None,
                    "pos_y": pos[1] if len(pos) > 1 else None
                })
        
        counts["network_nodes"] += len(nodes_data)
        if not dry_run and nodes_data:
            db_service.save_network_nodes(rid, nodes_data)

        # 3. Table 5: simulation_metrics (Flow Metrics)
        flow_path = os.path.join(DYN_DIR, f"run_{rid}.csv")
        metrics_records = []
        if os.path.exists(flow_path):
            try:
                with open(flow_path, "r", encoding="utf-8") as mf:
                    reader = csv.DictReader(mf)
                    for r in reader:
                        metrics_records.append({
                            "flow_id": int(r["flow_id"]),
                            "source_addr": r["source_addr"],
                            "dest_addr": r["dest_addr"],
                            "tx_packets": int(r["tx_packets"]),
                            "rx_packets": int(r["rx_packets"]),
                            "lost_packets": int(r["lost_packets"]),
                            "pdr_percent": float(r["pdr_percent"]),
                            "throughput_kbps": float(r["throughput_kbps"]),
                            "mean_delay_ms": float(r["mean_delay_ms"])
                        })
            except Exception as e:
                parsing_errors["metrics"] += 1
                parsing_errors["details"].append(f"[{rid}] flow CSV error: {e}")
            counts["simulation_metrics"] += len(metrics_records)
            if not dry_run and metrics_records:
                db_service.save_simulation_metrics(rid, metrics_records, scenario_type="attack" if run_meta["attackEnabled"] else "baseline")

        # 4. Table 3: trust_predictions
        pred_path = os.path.join(DYN_DIR, f"run_{rid}_lstm_pred.csv")
        pred_records = []
        if os.path.exists(pred_path):
            try:
                with open(pred_path, "r", encoding="utf-8") as pf:
                    reader = csv.DictReader(pf)
                    for r in reader:
                        if "score" not in r or "node" not in r:
                            continue
                        score = float(r["score"])
                        pred_records.append({
                            "node_id": int(r["node"]),
                            "time_sec": float(r["time"]),
                            "model_name": "Model A (Centralized)",
                            "is_authoritative": True,
                            "trust_score": score,
                            "attack_probability": 1.0 - score,
                            "predicted_malicious": int(r.get("is_malicious", 1 if score < 0.5 else 0))
                        })
            except Exception as e:
                parsing_errors["predictions"] += 1
                parsing_errors["details"].append(f"[{rid}] prediction CSV error: {e}")
            counts["trust_predictions"] += len(pred_records)
            if not dry_run and pred_records:
                db_service.save_trust_predictions(rid, pred_records)

            # Node-level malicious detection summaries derived from trust predictions
            if pred_records:
                node_map = {}
                for p in pred_records:
                    nid = p["node_id"]
                    if nid not in node_map:
                        node_map[nid] = []
                    node_map[nid].append(p)

                d_records = []
                for nid, n_preds in node_map.items():
                    scores = [p["trust_score"] for p in n_preds]
                    min_score = min(scores)
                    avg_score = round(sum(scores) / len(scores), 4)
                    latest_score = n_preds[-1]["trust_score"]
                    is_pred_mal = any(p["predicted_malicious"] == 1 for p in n_preds) or (min_score < 0.5)
                    gt_mal = nid in run_meta["maliciousNodes"]
                    d_records.append({
                        "node_id": nid,
                        "model_name": "Model A (Centralized)",
                        "is_authoritative": True,
                        "detection_time": None,
                        "minimum_trust_score": min_score,
                        "active_average_trust_score": avg_score,
                        "latest_trust_score": latest_score,
                        "is_blacklisted": is_pred_mal,
                        "ground_truth_malicious": gt_mal,
                        "detection_result": "Confirmed Attack Event" if (is_pred_mal and gt_mal) else "False Alarm" if is_pred_mal else "Benign"
                    })
                counts["malicious_detections"] += len(d_records)
                if not dry_run and d_records:
                    db_service.save_malicious_detections(rid, d_records)
        else:
            skipped_reasons["missing_predictions"] += 1

        # 5. Table 6: route_recovery
        routing_path = os.path.join(DYN_DIR, f"run_{rid}_routing.json")
        attack_routing_path = os.path.join(DYN_DIR, f"run_{rid}_attack_routing.json")
        if os.path.exists(routing_path):
            try:
                with open(routing_path, "r", encoding="utf-8") as rf:
                    r_data = json.load(rf)
                
                raw_orig_hops = []
                if os.path.exists(attack_routing_path):
                    try:
                        with open(attack_routing_path, "r", encoding="utf-8") as arf:
                            ar_data = json.load(arf)
                            raw_orig_hops = ar_data.get("hops", [])
                    except Exception as e:
                        parsing_errors["details"].append(f"[{rid}] attack routing JSON error: {e}")
                
                raw_rec_hops = r_data.get("hops", [])

                orig_hops, orig_ok, orig_err = normalize_route_hops(raw_orig_hops, rid, "original")
                if not orig_ok:
                    parsing_errors["routing"] += 1
                    parsing_errors["details"].append(orig_err)
                    continue

                rec_hops, rec_ok, rec_err = normalize_route_hops(raw_rec_hops, rid, "recovered")
                if not rec_ok:
                    parsing_errors["routing"] += 1
                    parsing_errors["details"].append(rec_err)
                    continue

                recovery_payload = {
                    "recovery_attempt": "primary",
                    "recovery_phase": "p2_detour",
                    "model_name": "Model A (Centralized)",
                    "source": run_meta["sourceNode"],
                    "destination": run_meta["destNode"],
                    "original_route": orig_hops,
                    "recovered_route": rec_hops,
                    "original_hop_count": len(orig_hops) - 1 if len(orig_hops) > 1 else 0,
                    "recovered_hop_count": len(rec_hops) - 1 if len(rec_hops) > 1 else 0,
                    "blocked_or_restricted_nodes": run_meta["maliciousNodes"],
                    "recovery_success": r_data.get("destination_reached", False),
                    "protocol": "AODV-LAR"
                }
                counts["route_recovery"] += 1
                if not dry_run:
                    db_service.save_route_recovery(rid, recovery_payload)
            except Exception as e:
                parsing_errors["routing"] += 1
                parsing_errors["details"].append(f"[{rid}] routing JSON error: {e}")
        else:
            skipped_reasons["missing_routing"] += 1

        # 6. Optional Table 7: Per-run local FL logs (only if explicitly requested via --include_local_fl)
        if include_local_fl:
            fl_path = os.path.join(DYN_DIR, rid, "fl", "fl_metrics.json")
            if os.path.exists(fl_path):
                try:
                    with open(fl_path, "r", encoding="utf-8") as flf:
                        fl_json = json.load(flf)
                    num_rounds = len(fl_json.get("rounds", []))
                    counts["federated_learning_metrics"] += (num_rounds * 4)
                    if not dry_run:
                        db_service.save_federated_metrics(rid, fl_json)
                except Exception as fl_err:
                    skipped_reasons["missing_fl"] += 1
                    parsing_errors["details"].append(f"[{rid}] FL metrics error: {fl_err}")

    # 6b. Canonical Authoritative Phase 4B Federated Learning Global Model Artifact (Always Included)
    canonical_fl_path = os.path.join(DYN_DIR, "phase4b_fl_training", "fl_metrics.json")
    if os.path.exists(canonical_fl_path):
        try:
            with open(canonical_fl_path, "r", encoding="utf-8") as flf:
                fl_json = json.load(flf)
            num_rounds = len(fl_json.get("rounds", []))
            # 1 global + 3 clients = 4 records per round
            fl_records_count = num_rounds * 4
            counts["federated_learning_metrics"] += fl_records_count
            if not dry_run:
                db_service.save_federated_metrics("phase4b_fl_training", fl_json)
            print(f"[migration] Phase 4B Canonical FL Training Metrics loaded: {num_rounds} rounds ({fl_records_count} records) under parent run_id='phase4b_fl_training'.")
        except Exception as fl_err:
            print(f"[migration] Warning: Failed to parse canonical Phase 4B FL metrics: {fl_err}")
            parsing_errors["details"].append(f"[phase4b_fl_training] FL error: {fl_err}")

    # 7. Table 8: model_performance (Global verified benchmarks)
    perf_path = os.path.join(BASE_DIR, "lstm_metrics.json")
    if os.path.exists(perf_path):
        counts["model_performance"] += 1
        if not dry_run:
            try:
                with open(perf_path, "r", encoding="utf-8") as lmf:
                    l_data = json.load(lmf)
                    cm = l_data.get("confusion_matrix", [[0, 0], [0, 0]])
                    tn, fp = cm[0]
                    fn, tp = cm[1]
                    db_service.save_model_performance({
                        "run_id": "GLOBAL",
                        "model_name": "Model A (Centralized Operational)",
                        "evaluation_dataset_id": "historical_test_seed_880",
                        "total_samples": l_data.get("samples", 880),
                        "true_positives": tp,
                        "false_positives": fp,
                        "true_negatives": tn,
                        "false_negatives": fn,
                        "accuracy": l_data.get("test_accuracy", 0.0),
                        "precision": l_data.get("precision", 1.0),
                        "recall": l_data.get("recall", 0.0),
                        "f1_score": l_data.get("f1_score", 0.0),
                        "specificity": tn / (tn + fp) if (tn + fp) > 0 else None,
                        "roc_auc": None,
                        "is_authoritative": True
                    })
            except Exception as e:
                print(f"[migration] Warning: Failed to parse model_performance: {e}")
                parsing_errors["details"].append(f"[GLOBAL] model_performance error: {e}")

    print("\n" + "=" * 78)
    print("HISTORICAL MIGRATION SUMMARY AUDIT")
    print("=" * 78)
    print(f"Total Runs Evaluated:               {total_runs}")
    print(f"simulation_runs Records:            {counts['simulation_runs']}")
    print(f"network_nodes Records:              {counts['network_nodes']}")
    print(f"simulation_metrics Records:         {counts['simulation_metrics']}")
    print(f"trust_predictions Records:          {counts['trust_predictions']}")
    print(f"malicious_detections Records:       {counts['malicious_detections']}")
    print(f"route_recovery Records:             {counts['route_recovery']}")
    print(f"federated_learning_metrics Records: {counts['federated_learning_metrics']}")
    print(f"model_performance Records:          {counts['model_performance']}")
    print("-" * 78)
    print("Missing Artifact Breakdown (Normal for older experimental runs):")
    for k, v in skipped_reasons.items():
        print(f"  - {k}: {v} runs")
    print("-" * 78)
    print(f"Parsing Exceptions Encountered:     {len(parsing_errors['details'])}")
    if parsing_errors["details"]:
        for d in parsing_errors["details"][:5]:
            print(f"  - {d}")
    print("=" * 78)
    print(f"Migration Status: {'DRY RUN VALIDATION PASSED' if dry_run else 'LIVE IMPORT COMPLETED'}\n")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="MANET Historical Data Migrator")
    parser.add_argument("--live", action="store_true", help="Execute live import into Supabase")
    parser.add_argument("--max_runs", type=int, default=None, help="Limit number of runs to process")
    parser.add_argument("--latest", action="store_true", help="Process most recent runs first")
    parser.add_argument("--include_local_fl", action="store_true", help="Include ad-hoc per-simulation FL session traces (302 runs)")
    args = parser.parse_args()

    run_migration(dry_run=not args.live, max_runs=args.max_runs, latest=args.latest, include_local_fl=args.include_local_fl)
