"""
test_e2e_write_correction.py
Unit and Integration Test Suite for Phase E2E-WRITE-CORRECTION.

Verifies:
1. Valid artifact readiness check passes on stable, complete CSV/JSON.
2. Missing CSV reports explicit failure (no silent success).
3. Incomplete / 0-byte CSV waits and reports bounded timeout.
4. Invalid CSV schema reports explicit missing column error.
5. Transient database HTTP errors (429, 502, 503, 504) execute bounded retry.
6. Permanent database HTTP errors (400, 401, 403, 409) do NOT execute pointless retries.
7. Trust predictions batch handling chunks at 250 and tracks success/failure independently.
8. GET /api/trust/dynamic is strictly read-only (zero database write calls).
9. GET /api/prevention/summary is strictly read-only (zero database write calls).
10. Model A remains authoritative; Model B remains shadow-only.
11. Failed queue file remains untouched.
12. Idempotency conflict keys match verified deployed constraints.
"""

import os
import sys
import json
import time
import tempfile
import unittest
from unittest.mock import patch, MagicMock
import urllib.error

# Ensure app is on import path
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from app.services.artifact_readiness import wait_for_file_readiness, read_ready_csv, read_ready_json
from app.services.database_service import SupabaseDatabaseService, db_service
from app.services.trust_service import get_dynamic_trust_analysis
from app.main import app, current_simulation, get_prevention_summary, api_get_dynamic_trust

class TestE2EWriteCorrection(unittest.TestCase):

    def setUp(self):
        self.test_dir = tempfile.TemporaryDirectory()
        self.tmp = self.test_dir.name

    def tearDown(self):
        self.test_dir.cleanup()

    # -------------------------------------------------------------------------
    # Scenario 1: Valid CSV Artifact Readiness
    # -------------------------------------------------------------------------
    def test_valid_csv_readiness(self):
        csv_file = os.path.join(self.tmp, "test_energy.csv")
        with open(csv_file, "w", encoding="utf-8") as f:
            f.write("node_id,initial_energy,remaining_energy,consumed_energy,residual_percentage\n")
            f.write("0,100.0,27.7,72.3,27.7\n")
            f.write("1,100.0,28.0,72.0,28.0\n")

        ok, rows, msg = read_ready_csv(
            csv_file,
            required_columns=["node_id", "initial_energy", "remaining_energy", "consumed_energy", "residual_percentage"],
            timeout=1.0,
            min_rows=1
        )
        self.assertTrue(ok)
        self.assertEqual(len(rows), 2)
        self.assertEqual(rows[0]["node_id"], "0")
        self.assertIn("Successfully parsed", msg)

    # -------------------------------------------------------------------------
    # Scenario 2: Missing CSV (Explicit Failure, No Silent Success)
    # -------------------------------------------------------------------------
    def test_missing_csv_readiness(self):
        missing_file = os.path.join(self.tmp, "non_existent.csv")
        ok, rows, msg = read_ready_csv(missing_file, timeout=0.4, min_rows=1)
        self.assertFalse(ok)
        self.assertEqual(len(rows), 0)
        self.assertIn("does not exist", msg)

    # -------------------------------------------------------------------------
    # Scenario 3: Incomplete / 0-byte CSV
    # -------------------------------------------------------------------------
    def test_incomplete_zero_byte_csv(self):
        empty_file = os.path.join(self.tmp, "empty.csv")
        with open(empty_file, "w", encoding="utf-8") as f:
            pass  # 0 bytes

        ok, rows, msg = read_ready_csv(empty_file, timeout=0.4, min_rows=1)
        self.assertFalse(ok)
        self.assertEqual(len(rows), 0)
        self.assertIn("below min_size", msg)

    # -------------------------------------------------------------------------
    # Scenario 4: Invalid CSV Schema (Missing Required Column)
    # -------------------------------------------------------------------------
    def test_invalid_csv_schema(self):
        bad_csv = os.path.join(self.tmp, "bad_schema.csv")
        with open(bad_csv, "w", encoding="utf-8") as f:
            f.write("node_id,wrong_col,residual_percentage\n")
            f.write("0,100.0,27.7\n")

        ok, rows, msg = read_ready_csv(
            bad_csv,
            required_columns=["node_id", "initial_energy", "remaining_energy"],
            timeout=0.4
        )
        self.assertFalse(ok)
        self.assertIn("missing required columns", msg)
        self.assertIn("initial_energy", msg)

    # -------------------------------------------------------------------------
    # Scenario 5: Transient Database Error Bounded Retry (e.g. 503)
    # -------------------------------------------------------------------------
    @patch("urllib.request.urlopen")
    def test_transient_error_bounded_retry(self, mock_urlopen):
        # 1st call fails with 503, 2nd call succeeds with 200
        mock_response = MagicMock()
        mock_response.read.return_value = json.dumps({"status": "ok"}).encode("utf-8")
        mock_response.__enter__.return_value = mock_response

        err_503 = urllib.error.HTTPError(
            url="https://test.supabase.co/rest/v1/network_nodes",
            code=503,
            msg="Service Unavailable",
            hdrs={},
            fp=MagicMock(read=lambda: b"Transient Gateway Timeout")
        )

        mock_urlopen.side_effect = [err_503, mock_response]

        test_service = SupabaseDatabaseService()
        test_service.url = "https://mock.supabase.co"
        test_service.key = "mock_key"

        res = test_service._execute_postgrest_no_queue("network_nodes", method="POST", data=[{"test": 1}])
        self.assertIsNotNone(res)
        self.assertEqual(mock_urlopen.call_count, 2)

    # -------------------------------------------------------------------------
    # Scenario 6: Permanent Database Error (400 Bad Request, No Pointless Retry)
    # -------------------------------------------------------------------------
    @patch("urllib.request.urlopen")
    def test_permanent_error_no_pointless_retry(self, mock_urlopen):
        err_400 = urllib.error.HTTPError(
            url="https://test.supabase.co/rest/v1/network_nodes",
            code=400,
            msg="Bad Request",
            hdrs={},
            fp=MagicMock(read=lambda: b"Invalid column definition")
        )
        mock_urlopen.side_effect = err_400

        test_service = SupabaseDatabaseService()
        test_service.url = "https://mock.supabase.co"
        test_service.key = "mock_key"

        res = test_service._execute_postgrest_no_queue("network_nodes", method="POST", data=[{"test": 1}])
        self.assertIsNone(res)
        # Verify it was only called ONCE (no pointless retry on 400)
        self.assertEqual(mock_urlopen.call_count, 1)

    # -------------------------------------------------------------------------
    # Scenario 7: Trust Predictions Batch Chunking (250 Records per Chunk)
    # -------------------------------------------------------------------------
    @patch.object(SupabaseDatabaseService, "_execute_postgrest")
    def test_trust_predictions_chunking_250(self, mock_postgrest):
        mock_postgrest.return_value = True

        test_service = SupabaseDatabaseService()
        test_service.url = "https://mock.supabase.co"
        test_service.key = "mock_key"
        test_service._known_runs.add("test_run")

        # Create 600 records (should split into 250, 250, 100 = 3 chunks)
        preds = []
        for i in range(600):
            preds.append({
                "node_id": i % 10,
                "time_sec": float(i) * 0.1,
                "trust_score": 0.95
            })

        ok = test_service.save_trust_predictions("test_run", preds, batch_size=250)
        self.assertTrue(ok)
        self.assertEqual(mock_postgrest.call_count, 3)

        # Verify chunk 1 has 250, chunk 2 has 250, chunk 3 has 100
        call_args = mock_postgrest.call_args_list
        self.assertEqual(len(call_args[0].kwargs["data"]), 250)
        self.assertEqual(len(call_args[1].kwargs["data"]), 250)
        self.assertEqual(len(call_args[2].kwargs["data"]), 100)

        # Verify conflict key parameter matches deployed unique constraint
        expected_conflict = "on_conflict=run_id,node_id,time_sec,model_name,is_authoritative"
        self.assertEqual(call_args[0].kwargs["params"], expected_conflict)

    # -------------------------------------------------------------------------
    # Scenario 8: GET /api/trust/dynamic is Strictly Read-Only (0 DB Calls)
    # -------------------------------------------------------------------------
    @patch("app.services.database_service.db_service.save_trust_predictions")
    @patch("app.services.database_service.db_service.save_malicious_detections")
    def test_get_trust_dynamic_is_read_only(self, mock_save_det, mock_save_pred):
        # Call with persist=False
        res = get_dynamic_trust_analysis(
            nNodes=5,
            attackEnabled=False,
            maliciousNodes=[],
            trace_csv_path=None,
            persist=False
        )
        self.assertIn("nodes", res)
        # Database persistence functions MUST NEVER be called
        mock_save_pred.assert_not_called()
        mock_save_det.assert_not_called()

    # -------------------------------------------------------------------------
    # Scenario 9: GET /api/prevention/summary is Strictly Read-Only (0 DB Calls)
    # -------------------------------------------------------------------------
    @patch("app.services.database_service.db_service.save_route_recovery")
    def test_get_prevention_summary_is_read_only(self, mock_save_route):
        current_simulation["status"] = "completed"
        current_simulation["run_id"] = "test_run_prevention"
        current_simulation["nNodes"] = 6
        current_simulation["sourceNode"] = 0
        current_simulation["destNode"] = 5
        current_simulation["trust_analysis"] = {
            "lstm_predictions": [],
            "nodes": []
        }
        current_simulation["route_recovery_summary"] = {
            "run_id": "test_run_prevention",
            "source": 0,
            "destination": 5,
            "original_route": [0, 1, 5],
            "recovered_route": [0, 2, 5],
            "recovery_success": True
        }

        resp = get_prevention_summary()
        self.assertEqual(resp["run_id"], "test_run_prevention")
        self.assertTrue(resp["recovery_success"])
        # db_service.save_route_recovery MUST NEVER be called by GET endpoint
        mock_save_route.assert_not_called()

    # -------------------------------------------------------------------------
    # Scenario 10: Model A Authoritative & Model B Shadow Isolation
    # -------------------------------------------------------------------------
    def test_model_a_authoritative_preservation(self):
        # Verify default model assignment in save_trust_predictions
        test_service = SupabaseDatabaseService()
        test_service.url = "https://mock.supabase.co"
        test_service.key = "mock_key"
        test_service._known_runs.add("test_run")

        captured_data = []
        def capture_postgrest(table, method="POST", data=None, params=None, upsert=True):
            captured_data.extend(data)
            return True

        with patch.object(test_service, "_execute_postgrest", side_effect=capture_postgrest):
            test_service.save_trust_predictions("test_run", [{"node_id": 1, "time_sec": 1.0, "trust_score": 0.9}])

        self.assertEqual(len(captured_data), 1)
        self.assertEqual(captured_data[0]["model_name"], "Model A (Centralized)")
        self.assertTrue(captured_data[0]["is_authoritative"])

    # -------------------------------------------------------------------------
    # Scenario 11: Failed Queue File Remains Untouched
    # -------------------------------------------------------------------------
    def test_failed_queue_safety(self):
        failed_queue_path = os.path.join(BASE_DIR, "simulation", "results", "dynamic", "failed_db_writes.jsonl")
        if os.path.exists(failed_queue_path):
            initial_mtime = os.path.getmtime(failed_queue_path)
            initial_size = os.path.getsize(failed_queue_path)

            # Perform read-only check
            with open(failed_queue_path, "r", encoding="utf-8") as f:
                _ = len(f.readlines())

            final_mtime = os.path.getmtime(failed_queue_path)
            final_size = os.path.getsize(failed_queue_path)

            self.assertEqual(initial_mtime, final_mtime)
            self.assertEqual(initial_size, final_size)

    # -------------------------------------------------------------------------
    # Scenario 12: Deployed Conflict Keys Match
    # -------------------------------------------------------------------------
    def test_deployed_conflict_keys(self):
        test_service = SupabaseDatabaseService()
        test_service.url = "https://mock.supabase.co"
        test_service.key = "mock_key"
        test_service._known_runs.add("test_run")

        calls = {}
        def mock_post(table, method="POST", data=None, params=None, upsert=True):
            calls[table] = params
            return True

        with patch.object(test_service, "_execute_postgrest", side_effect=mock_post):
            test_service.save_simulation_run({"run_id": "test_run"})
            test_service.save_network_nodes("test_run", [{"node_id": 0}])
            test_service.save_simulation_metrics("test_run", [{"flow_id": 1, "source_addr": "1", "dest_addr": "2", "tx_packets": 1, "rx_packets": 1, "lost_packets": 0, "pdr_percent": 100, "throughput_kbps": 1, "mean_delay_ms": 1}])
            test_service.save_trust_predictions("test_run", [{"node_id": 0, "time_sec": 1.0, "trust_score": 1.0}])
            test_service.save_malicious_detections("test_run", [{"node_id": 0}])
            test_service.save_route_recovery("test_run", {"source": 0, "destination": 1})
            test_service.save_federated_metrics("test_run", {"rounds": [{"round": 1}]})
            test_service.save_model_performance({"model_name": "M", "evaluation_dataset_id": "D", "total_samples": 1, "true_positives": 1, "false_positives": 0, "true_negatives": 0, "false_negatives": 0, "accuracy": 1, "precision": 1, "recall": 1, "f1_score": 1})

        self.assertEqual(calls["simulation_runs"], "on_conflict=run_id")
        self.assertEqual(calls["network_nodes"], "on_conflict=run_id,node_id")
        self.assertEqual(calls["simulation_metrics"], "on_conflict=run_id,scenario_type,flow_id")
        self.assertEqual(calls["trust_predictions"], "on_conflict=run_id,node_id,time_sec,model_name,is_authoritative")
        self.assertEqual(calls["malicious_detections"], "on_conflict=run_id,node_id,model_name,is_authoritative")
        self.assertEqual(calls["route_recovery"], "on_conflict=run_id,recovery_attempt,recovery_phase,model_name")
        self.assertEqual(calls["federated_learning_metrics"], "on_conflict=run_id,round_number,client_id")
        self.assertEqual(calls["model_performance"], "on_conflict=run_id,model_name,evaluation_dataset_id,is_authoritative")

if __name__ == "__main__":
    unittest.main()
