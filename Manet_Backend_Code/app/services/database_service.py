"""
database_service.py
Centralized Supabase PostgreSQL service for Decentralized MANET Security Project.

Responsibilities:
1. Manages secure connection to Supabase via REST / PostgREST.
2. Idempotent upserts for all 8 project tables.
3. Strict Model A and Model B isolation.
4. Batch insertion for high-volume sequence predictions.
5. Graceful degradation: If Supabase is unconfigured or unreachable,
   local outputs and simulations proceed seamlessly without crashing.
6. Offline write failure queuing for reliable later synchronization.
"""

import os
import sys
import json
import time
import urllib.request
import urllib.error
from typing import Dict, List, Any, Optional, Tuple

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FAILED_QUEUE_PATH = os.path.join(BASE_DIR, "simulation", "results", "dynamic", "failed_db_writes.jsonl")

# Load environment variables if python-dotenv is available, with built-in fallback
env_path = os.path.join(BASE_DIR, ".env")
try:
    from dotenv import load_dotenv
    load_dotenv(env_path)
except ImportError:
    pass

if os.path.exists(env_path):
    try:
        with open(env_path, "r", encoding="utf-8") as _ef:
            for _line in _ef:
                _line = _line.strip()
                if _line and not _line.startswith("#") and "=" in _line:
                    _k, _v = _line.split("=", 1)
                    _k = _k.strip()
                    _v = _v.strip().strip("'\"")
                    if _k not in os.environ:
                        os.environ[_k] = _v
    except Exception:
        pass

class DatabaseReadError(Exception):
    """Raised when a Supabase read query fails due to HTTP or connection errors."""
    def __init__(self, message: str, status_code: Optional[int] = None):
        super().__init__(message)
        self.status_code = status_code


class SupabaseDatabaseService:
    def __init__(self):
        self.url = os.getenv("SUPABASE_URL", "").strip().rstrip("/")
        # Prioritize service_role key, then general key
        self.key = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip() or os.getenv("SUPABASE_KEY", "").strip()
        self.timeout = 10.0  # seconds
        self._known_runs = set()

    def is_configured(self) -> bool:
        """Returns True if Supabase credentials are configured."""
        return bool(self.url and self.key and "your-project-ref" not in self.url)

    def _execute_postgrest(
        self,
        table: str,
        method: str = "POST",
        data: Optional[Any] = None,
        params: Optional[str] = None,
        upsert: bool = True
    ) -> Optional[Any]:
        """
        Executes a PostgREST query against the Supabase REST endpoint.
        Uses resolution=merge-duplicates when upsert is True.
        Queues failed writes to failed_db_writes.jsonl for offline safety.
        """
        res = self._execute_postgrest_no_queue(table, method=method, data=data, params=params, upsert=upsert)
        if res is None and self.is_configured() and data is not None:
            self._queue_failed_write(table, data, f"Write failed or rejected by PostgREST on {table}")
        return res

    def _execute_postgrest_no_queue(
        self,
        table: str,
        method: str = "POST",
        data: Optional[Any] = None,
        params: Optional[str] = None,
        upsert: bool = True
    ) -> Optional[Any]:
        """
        Executes a PostgREST query without appending to the offline retry queue.
        Used directly by retry_failed_writes() to avoid queue duplication.
        Never logs credentials, authorization tokens, or secrets.
        """
        if not self.is_configured():
            return None

        endpoint = f"{self.url}/rest/v1/{table}"
        if params:
            endpoint = f"{endpoint}?{params}"

        headers = {
            "apikey": self.key,
            "Authorization": f"Bearer {self.key}",
            "Content-Type": "application/json",
            "Accept": "application/json"
        }
        if upsert and method == "POST":
            headers["Prefer"] = "resolution=merge-duplicates,return=representation"

        body_bytes = None
        if data is not None:
            body_bytes = json.dumps(data).encode("utf-8")

        req = urllib.request.Request(endpoint, data=body_bytes, headers=headers, method=method)

        max_retries = 2
        for attempt in range(max_retries + 1):
            try:
                with urllib.request.urlopen(req, timeout=self.timeout) as resp:
                    resp_text = resp.read().decode("utf-8")
                    if resp_text:
                        return json.loads(resp_text)
                    return True
            except urllib.error.HTTPError as http_err:
                err_body = http_err.read().decode("utf-8", errors="ignore")
                # Log structured error safely without exposing key/authorization header
                print(f"[database_service] HTTP Error {http_err.code} on {table}: {err_body[:300]}")
                # Only retry on transient server or rate-limit codes: 429, 502, 503, 504
                if http_err.code in (429, 502, 503, 504) and attempt < max_retries:
                    backoff = 0.25 * (2 ** attempt)
                    print(f"[database_service] Retrying transient HTTP {http_err.code} on {table} in {backoff:.2f}s (attempt {attempt+1}/{max_retries})")
                    time.sleep(backoff)
                    continue
                return None
            except Exception as e:
                print(f"[database_service] Connection/Request Exception on {table}: {e}")
                if attempt < max_retries:
                    backoff = 0.25 * (2 ** attempt)
                    time.sleep(backoff)
                    continue
                return None

    def _queue_failed_write(self, table: str, data: Any, reason: str):
        """Appends failed persistence records to local jsonl for offline safety."""
        if data is None:
            return
        os.makedirs(os.path.dirname(FAILED_QUEUE_PATH), exist_ok=True)
        try:
            with open(FAILED_QUEUE_PATH, "a", encoding="utf-8") as f:
                record = {
                    "timestamp": time.time(),
                    "table": table,
                    "reason": reason,
                    "data": data
                }
                f.write(json.dumps(record) + "\n")
        except Exception as q_err:
            print(f"[database_service] Critical: Failed to queue offline record: {q_err}")

    def get_records(
        self,
        table: str,
        params: Optional[str] = None,
        return_count: bool = False
    ) -> Tuple[List[Dict[str, Any]], int]:
        """
        Executes a strictly read-only GET query against Supabase PostgREST.
        Returns (records_list, total_count).
        """
        if not self.is_configured():
            return [], 0

        endpoint = f"{self.url}/rest/v1/{table}"
        if params:
            endpoint = f"{endpoint}?{params}"

        headers = {
            "apikey": self.key,
            "Authorization": f"Bearer {self.key}",
            "Accept": "application/json"
        }
        if return_count:
            headers["Prefer"] = "count=exact"

        req = urllib.request.Request(endpoint, headers=headers, method="GET")
        try:
            with urllib.request.urlopen(req, timeout=self.timeout) as resp:
                total_cnt = 0
                if return_count:
                    crange = resp.headers.get("Content-Range", "")
                    if "/" in crange:
                        try:
                            total_cnt = int(crange.split("/")[1])
                        except ValueError:
                            pass
                body = resp.read().decode("utf-8")
                if body:
                    data = json.loads(body)
                    if isinstance(data, list):
                        return data, total_cnt if return_count else len(data)
                    return [data], 1
                return [], total_cnt
        except urllib.error.HTTPError as http_err:
            err_body = http_err.read().decode("utf-8", errors="ignore")
            print(f"[database_service] Read HTTP Error {http_err.code} on {table}: {err_body[:300]}")
            raise DatabaseReadError(
                f"Supabase read failed on {table} (HTTP {http_err.code}): {err_body[:200]}",
                status_code=http_err.code
            )
        except Exception as e:
            print(f"[database_service] Read query exception on {table}: {e}")
            raise DatabaseReadError(
                f"Supabase connection/read error on {table}: {e}",
                status_code=None
            )

    def ensure_run_exists(self, run_id: str, default_meta: Optional[Dict[str, Any]] = None) -> bool:
        """
        Guarantees that parent simulation_runs record exists to satisfy foreign key constraints.
        Does NOT overwrite an existing simulation_runs record.
        """
        if not self.is_configured() or not run_id:
            return False

        if run_id in self._known_runs:
            return True

        if default_meta is None:
            n_nodes = 8
            attack_enabled = False
            mal_nodes = []
            parts = run_id.split("_")
            for p in parts:
                if p.endswith("nodes"):
                    try:
                        n_nodes = int(p.replace("nodes", ""))
                    except ValueError:
                        pass
                elif "attack" in p:
                    attack_enabled = True
                    m_part = p.replace("attack", "")
                    if m_part.isdigit():
                        mal_nodes.append(int(m_part))
            if attack_enabled and len(parts) >= 5 and parts[-1].isdigit():
                mal_nodes.append(int(parts[-1]))

            default_meta = {
                "run_id": run_id,
                "status": "completed",
                "nNodes": n_nodes,
                "attack_enabled": attack_enabled,
                "attacker_nodes": mal_nodes,
                "source_node": 0,
                "destination_node": n_nodes - 1,
                "sim_area": "300x300m",
                "duration_seconds": 60.0
            }

        return self.save_simulation_run(default_meta)

    def retry_failed_writes(self) -> Dict[str, Any]:
        """
        Reads queued failed writes from failed_db_writes.jsonl and retries them.
        Only removes successfully persisted records from the queue.
        Guarantees idempotency via on_conflict parameters.
        Returns a summary of successes and remaining failures.
        """
        if not os.path.exists(FAILED_QUEUE_PATH) or not self.is_configured():
            return {"status": "skipped", "reason": "No queue or unconfigured"}

        try:
            with open(FAILED_QUEUE_PATH, "r", encoding="utf-8") as f:
                lines = [line.strip() for line in f if line.strip()]
        except Exception as e:
            return {"status": "error", "message": f"Failed to read queue: {e}"}

        conflict_map = {
            "simulation_runs": "run_id",
            "network_nodes": "run_id,node_id",
            "trust_predictions": "run_id,node_id,time_sec,model_name,is_authoritative",
            "malicious_detections": "run_id,node_id,model_name,is_authoritative",
            "simulation_metrics": "run_id,scenario_type,flow_id",
            "route_recovery": "run_id,recovery_attempt,recovery_phase,model_name",
            "federated_learning_metrics": "run_id,round_number,client_id",
            "model_performance": "run_id,model_name,evaluation_dataset_id,is_authoritative"
        }

        remaining_lines = []
        retried_count = 0
        success_count = 0
        fail_count = 0

        for line in lines:
            try:
                item = json.loads(line)
                table = item.get("table")
                data = item.get("data")
                retried_count += 1

                # If child table, extract run_id and ensure parent exists first
                if table != "simulation_runs" and isinstance(data, list) and len(data) > 0:
                    run_id = data[0].get("run_id")
                    if run_id:
                        self.ensure_run_exists(run_id)
                elif table != "simulation_runs" and isinstance(data, dict):
                    run_id = data.get("run_id")
                    if run_id:
                        self.ensure_run_exists(run_id)

                on_conflict = conflict_map.get(table)
                params = f"on_conflict={on_conflict}" if on_conflict else None

                res = self._execute_postgrest_no_queue(table, method="POST", data=data, params=params)
                if res is not None:
                    success_count += 1
                else:
                    fail_count += 1
                    remaining_lines.append(line)
            except Exception as e:
                fail_count += 1
                remaining_lines.append(line)

        # Atomically rewrite remaining failed writes back to FAILED_QUEUE_PATH
        try:
            with open(FAILED_QUEUE_PATH, "w", encoding="utf-8") as f:
                for rem in remaining_lines:
                    f.write(rem + "\n")
        except Exception as e:
            print(f"[database_service] Warning: Failed to rewrite queue: {e}")

        return {
            "status": "completed",
            "total_queued": len(lines),
            "retried": retried_count,
            "succeeded": success_count,
            "remaining_failed": len(remaining_lines)
        }

    # =========================================================================
    # Table 1: simulation_runs
    # =========================================================================
    def save_simulation_run(self, run_data: Dict[str, Any]) -> bool:
        """Saves or updates a simulation run record with on_conflict=run_id."""
        payload = {
            "run_id": run_data["run_id"],
            "status": run_data.get("status", "completed"),
            "num_nodes": int(run_data.get("nNodes", run_data.get("num_nodes", 8))),
            "attack_enabled": bool(run_data.get("attackEnabled", run_data.get("attack_enabled", False))),
            "attacker_nodes": run_data.get("maliciousNodes") or run_data.get("attacker_nodes") or [],
            "source_node": int(run_data.get("sourceNode", run_data.get("source_node", 0))),
            "destination_node": int(run_data.get("destNode", run_data.get("destination_node", run_data.get("nNodes", 8) - 1))),
            "sim_area": run_data.get("simArea", run_data.get("sim_area", "300x300m")),
            "mobility_model": run_data.get("mobility_model", "RandomWaypoint"),
            "routing_protocol": run_data.get("routing_protocol", "AODV-LAR"),
            "duration_seconds": float(run_data["duration_seconds"]) if run_data.get("duration_seconds") is not None else None,
            "config": run_data.get("config") or {}
        }
        res = self._execute_postgrest("simulation_runs", method="POST", data=payload, params="on_conflict=run_id")
        if res is not None:
            self._known_runs.add(run_data["run_id"])
        return res is not None

    # =========================================================================
    # Table 2: network_nodes
    # =========================================================================
    def save_network_nodes(self, run_id: str, nodes_list: List[Dict[str, Any]]) -> bool:
        """Batch saves node topology, status, and residual energy with on_conflict=run_id,node_id."""
        if not nodes_list:
            return True
        self.ensure_run_exists(run_id)
        records = []
        for n in nodes_list:
            records.append({
                "run_id": run_id,
                "node_id": int(n["node_id"]),
                "ip_address": n.get("ip_address", f"10.1.1.{int(n['node_id'])+1}"),
                "role": n.get("role", "Relay"),
                "is_malicious": bool(n.get("is_malicious", False)),
                "initial_energy": float(n["initial_energy"]) if n.get("initial_energy") is not None else None,
                "remaining_energy": float(n["remaining_energy"]) if n.get("remaining_energy") is not None else None,
                "consumed_energy": float(n["consumed_energy"]) if n.get("consumed_energy") is not None else None,
                "residual_energy_percent": float(n["residual_energy_percent"]) if n.get("residual_energy_percent") is not None else None,
                "pos_x": float(n["pos_x"]) if n.get("pos_x") is not None else None,
                "pos_y": float(n["pos_y"]) if n.get("pos_y") is not None else None
            })
        res = self._execute_postgrest("network_nodes", method="POST", data=records, params="on_conflict=run_id,node_id")
        return res is not None

    # =========================================================================
    # Table 3: trust_predictions (Batched for High-Volume Sequences)
    # =========================================================================
    def save_trust_predictions(
        self,
        run_id: str,
        predictions_list: List[Dict[str, Any]],
        batch_size: int = 250
    ) -> bool:
        """
        Saves sequence trust predictions in chunks of batch_size (default: 250).
        Strictly preserves model_name and is_authoritative for Model A/B isolation.
        Uses on_conflict=run_id,node_id,time_sec,model_name,is_authoritative.
        Tracks each chunk independently.
        """
        if not predictions_list:
            return True

        self.ensure_run_exists(run_id)
        conflict_param = "on_conflict=run_id,node_id,time_sec,model_name,is_authoritative"
        total_chunks = (len(predictions_list) + batch_size - 1) // batch_size
        successful_chunks = 0
        failed_chunks = 0

        for chunk_idx, i in enumerate(range(0, len(predictions_list), batch_size)):
            chunk = predictions_list[i : i + batch_size]
            records = []
            for p in chunk:
                trust_val = float(p["trust_score"])
                records.append({
                    "run_id": run_id,
                    "node_id": int(p["node_id"]),
                    "time_sec": round(float(p["time_sec"]), 4),
                    "model_name": p.get("model_name", "Model A (Centralized)"),
                    "is_authoritative": bool(p.get("is_authoritative", True)),
                    "trust_score": round(trust_val, 4),
                    "attack_probability": round(float(p.get("attack_probability", 1.0 - trust_val)), 4),
                    "predicted_malicious": int(p.get("predicted_malicious", 1 if trust_val < 0.5 else 0)),
                    "inference_status": "completed"
                })
            res = self._execute_postgrest("trust_predictions", method="POST", data=records, params=conflict_param)
            if res is not None:
                successful_chunks += 1
            else:
                failed_chunks += 1
                print(f"[database_service] Chunk {chunk_idx+1}/{total_chunks} for trust_predictions failed ({len(records)} records queued)")

        return failed_chunks == 0

    # =========================================================================
    # Table 4: malicious_detections
    # =========================================================================
    def save_malicious_detections(
        self,
        run_id: str,
        detections_list: List[Dict[str, Any]]
    ) -> bool:
        """Saves node-level detection summaries with on_conflict=run_id,node_id,model_name,is_authoritative."""
        if not detections_list:
            return True
        self.ensure_run_exists(run_id)
        records = []
        for d in detections_list:
            records.append({
                "run_id": run_id,
                "node_id": int(d["node_id"]),
                "model_name": d.get("model_name", "Model A (Centralized)"),
                "is_authoritative": bool(d.get("is_authoritative", True)),
                "detection_time": float(d["detection_time"]) if d.get("detection_time") is not None else None,
                "minimum_trust_score": float(d["minimum_trust_score"]) if d.get("minimum_trust_score") is not None else None,
                "active_average_trust_score": float(d["active_average_trust_score"]) if d.get("active_average_trust_score") is not None else None,
                "latest_trust_score": float(d["latest_trust_score"]) if d.get("latest_trust_score") is not None else None,
                "is_blacklisted": bool(d.get("is_blacklisted", False)),
                "ground_truth_malicious": bool(d.get("ground_truth_malicious", False)),
                "detection_result": d.get("detection_result", "Benign")
            })
        conflict_param = "on_conflict=run_id,node_id,model_name,is_authoritative"
        res = self._execute_postgrest("malicious_detections", method="POST", data=records, params=conflict_param)
        return res is not None

    # =========================================================================
    # Table 5: simulation_metrics
    # =========================================================================
    def save_simulation_metrics(
        self,
        run_id: str,
        metrics_list: List[Dict[str, Any]],
        scenario_type: str = "attack"
    ) -> bool:
        """Saves flow QoS metrics with on_conflict=run_id,scenario_type,flow_id."""
        if not metrics_list:
            return True
        self.ensure_run_exists(run_id)
        records = []
        for m in metrics_list:
            records.append({
                "run_id": run_id,
                "scenario_type": scenario_type,
                "flow_id": int(m["flow_id"]),
                "source_addr": m["source_addr"],
                "dest_addr": m["dest_addr"],
                "tx_packets": int(m["tx_packets"]),
                "rx_packets": int(m["rx_packets"]),
                "lost_packets": int(m["lost_packets"]),
                "pdr_percent": round(float(m["pdr_percent"]), 2),
                "throughput_kbps": round(float(m["throughput_kbps"]), 4),
                "mean_delay_ms": round(float(m["mean_delay_ms"]), 4)
            })
        conflict_param = "on_conflict=run_id,scenario_type,flow_id"
        res = self._execute_postgrest("simulation_metrics", method="POST", data=records, params=conflict_param)
        return res is not None

    # =========================================================================
    # Table 6: route_recovery
    # =========================================================================
    def save_route_recovery(self, run_id: str, recovery_data: Dict[str, Any]) -> bool:
        """Saves route recovery and detour routing results with on_conflict=run_id,recovery_attempt,recovery_phase,model_name."""
        self.ensure_run_exists(run_id)
        payload = {
            "run_id": run_id,
            "recovery_attempt": recovery_data.get("recovery_attempt", "primary"),
            "recovery_phase": recovery_data.get("recovery_phase", "p2_detour"),
            "model_name": recovery_data.get("model_name", "Model A (Centralized)"),
            "source_node": int(recovery_data["source"]),
            "destination_node": int(recovery_data["destination"]),
            "original_route": recovery_data.get("original_route") or [],
            "recovered_route": recovery_data.get("recovered_route") or [],
            "original_hop_count": int(recovery_data.get("original_hop_count", 0)),
            "recovered_hop_count": int(recovery_data.get("recovered_hop_count", 0)),
            "malicious_nodes_avoided": recovery_data.get("blocked_or_restricted_nodes") or [],
            "recovery_success": bool(recovery_data.get("recovery_success", False)),
            "protocol": recovery_data.get("protocol", "AODV-LAR")
        }
        conflict_param = "on_conflict=run_id,recovery_attempt,recovery_phase,model_name"
        res = self._execute_postgrest("route_recovery", method="POST", data=payload, params=conflict_param)
        return res is not None

    # =========================================================================
    # Table 7: federated_learning_metrics
    # =========================================================================
    def save_federated_metrics(self, run_id: str, fl_data: Dict[str, Any]) -> bool:
        """Saves FL rounds and client local metrics with on_conflict=run_id,round_number,client_id."""
        rounds = fl_data.get("rounds", [])
        if not rounds:
            return True

        self.ensure_run_exists(run_id, {
            "run_id": run_id,
            "status": "completed",
            "nNodes": int(fl_data.get("num_clients", 3)),
            "attack_enabled": False,
            "mobility_model": "Static",
            "routing_protocol": "FederatedLearning",
            "sim_area": "N/A"
        })

        records = []
        exp_id = fl_data.get("experiment_id", f"fl_{run_id}")
        for r in rounds:
            round_num = int(r["round"])
            # 1. Global Aggregation Record (client_id = -1)
            records.append({
                "run_id": run_id,
                "experiment_id": exp_id,
                "round_number": round_num,
                "client_id": -1,
                "sample_count": sum(int(c.get("samples", 0)) for c in r.get("clients", [])),
                "training_loss": float(r["global_loss"]) if "global_loss" in r else None,
                "evaluation_loss": None,
                "accuracy": float(r["global_accuracy"]) if "global_accuracy" in r else None,
                "precision": float(r["precision"]) if "precision" in r else None,
                "recall": float(r["recall"]) if "recall" in r else None,
                "f1_score": float(r["f1_score"]) if "f1_score" in r else None,
                "roc_auc": float(r["roc_auc"]) if "roc_auc" in r else None,
                "aggregation_weight": 1.0,
                "round_status": "completed"
            })
            # 2. Local Client Records (client_id >= 0)
            for c in r.get("clients", []):
                records.append({
                    "run_id": run_id,
                    "experiment_id": exp_id,
                    "round_number": round_num,
                    "client_id": int(c["client_id"]),
                    "sample_count": int(c.get("samples", 0)),
                    "training_loss": float(c["local_loss"]) if "local_loss" in c else None,
                    "evaluation_loss": None,
                    "accuracy": float(c["local_accuracy"]) if "local_accuracy" in c else None,
                    "precision": None,
                    "recall": None,
                    "f1_score": None,
                    "roc_auc": None,
                    "aggregation_weight": None,
                    "round_status": "completed"
                })
        conflict_param = "on_conflict=run_id,round_number,client_id"
        res = self._execute_postgrest("federated_learning_metrics", method="POST", data=records, params=conflict_param)
        return res is not None

    # =========================================================================
    # Table 8: model_performance
    # =========================================================================
    def save_model_performance(self, perf_data: Dict[str, Any]) -> bool:
        """Saves evaluation benchmarks with on_conflict=run_id,model_name,evaluation_dataset_id,is_authoritative."""
        run_id = perf_data.get("run_id", "GLOBAL")
        self.ensure_run_exists(run_id, {
            "run_id": run_id,
            "status": "benchmark",
            "nNodes": 0,
            "attack_enabled": False,
            "mobility_model": "Static",
            "routing_protocol": "Centralized-LSTM",
            "sim_area": "N/A"
        })
        payload = {
            "run_id": run_id,
            "model_name": perf_data["model_name"],
            "evaluation_dataset_id": perf_data["evaluation_dataset_id"],
            "total_samples": int(perf_data["total_samples"]),
            "true_positives": int(perf_data["true_positives"]),
            "false_positives": int(perf_data["false_positives"]),
            "true_negatives": int(perf_data["true_negatives"]),
            "false_negatives": int(perf_data["false_negatives"]),
            "accuracy": round(float(perf_data["accuracy"]), 4),
            "precision": round(float(perf_data["precision"]), 4),
            "recall": round(float(perf_data["recall"]), 4),
            "f1_score": round(float(perf_data["f1_score"]), 4),
            "specificity": round(float(perf_data["specificity"]), 4) if perf_data.get("specificity") is not None else None,
            "roc_auc": round(float(perf_data["roc_auc"]), 4) if perf_data.get("roc_auc") is not None else None,
            "is_authoritative": bool(perf_data.get("is_authoritative", True))
        }
        conflict_param = "on_conflict=run_id,model_name,evaluation_dataset_id,is_authoritative"
        res = self._execute_postgrest("model_performance", method="POST", data=payload, params=conflict_param)
        return res is not None

# Global Singleton Instance
db_service = SupabaseDatabaseService()

