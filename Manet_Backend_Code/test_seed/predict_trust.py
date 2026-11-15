import os
import sys
import time
import argparse
import hashlib
import pandas as pd
import numpy as np
import torch
import torch.nn as nn
import joblib

SEQ_LENGTH = 5

EXPECTED_OP_HASH = "6dd1f6275c724a4ebe23e3d65d8be2b4722c193f2940132cde512304d8c4b3d9"
EXPECTED_FL_HASH = "734cf162124f1afc8fd93ba4b96308c24bcd28cad72dc71c00e499a8359cff57"
EXPECTED_SCALER_HASH = "5b9b5472ce00b28b9f1d16e10d73ece7936a44f9bb8d75c8a95513b703697667"

def compute_sha256(filepath):
    if not os.path.exists(filepath):
        return None
    h = hashlib.sha256()
    with open(filepath, 'rb') as f:
        while chunk := f.read(8192):
            h.update(chunk)
    return h.hexdigest()

class TrustLSTM(nn.Module):
    def __init__(self, input_size, hidden_size, num_layers):
        super(TrustLSTM, self).__init__()
        self.lstm = nn.LSTM(input_size, hidden_size, num_layers, batch_first=True, dropout=0.2)
        self.fc1 = nn.Linear(hidden_size, 16)
        self.relu = nn.ReLU()
        self.fc2 = nn.Linear(16, 1)
        
    def forward(self, x):
        out, _ = self.lstm(x)
        out = out[:, -1, :]
        out = self.fc1(out)
        out = self.relu(out)
        out = self.fc2(out)
        return out

def validate_and_load_model(model_path, expected_hash, input_size, model_name="Model"):
    if not os.path.exists(model_path):
        return None, f"{model_name} checkpoint file not found at {model_path}"
    
    actual_hash = compute_sha256(model_path)
    if actual_hash != expected_hash:
        return None, f"{model_name} SHA-256 hash mismatch: expected {expected_hash}, got {actual_hash}"
        
    try:
        model = TrustLSTM(input_size=input_size, hidden_size=32, num_layers=1)
        state_dict = torch.load(model_path, map_location='cpu', weights_only=True)
        model.load_state_dict(state_dict, strict=True)
        model.eval()
        return model, None
    except Exception as e:
        return None, f"Failed to load {model_name} state_dict with strict=True: {e}"

def run_model_inference(model, x_tensor):
    with torch.no_grad():
        logits = model(x_tensor)
        prob = torch.sigmoid(logits).item()
    if not np.isfinite(prob) or not (0.0 <= prob <= 1.0):
        raise ValueError(f"Inference generated non-finite or out-of-range probability: {prob}")
    return prob

def main():
    parser = argparse.ArgumentParser(description="MANET Trust Prediction Engine")
    parser.add_argument("trace_file", type=str, help="Input trace CSV file")
    parser.add_argument("out_file", type=str, help="Authoritative output prediction CSV file")
    parser.add_argument("shadow_file", type=str, nargs="?", default=None, help="Optional shadow output CSV file")
    parser.add_argument("--model", type=str, default="centralized", help="Authoritative model selection: centralized or federated")
    
    args = parser.parse_args()
    trace_file = args.trace_file
    out_file = args.out_file
    custom_shadow_file = args.shadow_file
    
    # 6B.1 Resolve model selection
    raw_model_choice = (args.model or "").strip().lower()
    if raw_model_choice in ["centralized", "federated"]:
        active_model = raw_model_choice
    else:
        print(f"[predict_trust] Warning: Unsupported or missing model '{args.model}'. Resolving to 'centralized' default.")
        active_model = "centralized"
        
    print(f"[predict_trust] Initializing trust inference with active_model='{active_model}'")
    
    if not os.path.exists(trace_file):
        print(f"[predict_trust] Error: Trace file not found at {trace_file}")
        sys.exit(1)
        
    # Extract run_id from trace filename
    trace_base = os.path.basename(trace_file)
    run_id = trace_base.replace("_trace.csv", "").replace(".csv", "")
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    
    # Preprocessing
    try:
        df = pd.read_csv(trace_file)
        df = df.sort_values(by=['node', 'time'])
        
        df['rx_rate'] = df.groupby(['node'])['rx'].diff().fillna(0).clip(lower=0)
        df['fw_rate'] = df.groupby(['node'])['fw'].diff().fillna(0).clip(lower=0)
        df['drop_rate'] = df.groupby(['node'])['drop'].diff().fillna(0).clip(lower=0)
        df['fw_ratio'] = df['fw_rate'] / df['rx_rate'].clip(lower=1.0)
        
        features = ['rx_rate', 'fw_rate', 'drop_rate', 'fw_ratio']
    except Exception as e:
        print(f"[predict_trust] Error during feature extraction: {e}")
        sys.exit(1)
        
    # Load and validate shared scaler
    scaler_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "lstm_scaler.pkl")
    if not os.path.exists(scaler_path):
        scaler_path = os.path.join(base_dir, "lstm_scaler.pkl")
    if not os.path.exists(scaler_path):
        print(f"[predict_trust] Error: Scaler file not found at {scaler_path}")
        sys.exit(1)
        
    scaler_hash = compute_sha256(scaler_path)
    if scaler_hash != EXPECTED_SCALER_HASH:
        print(f"[predict_trust] Error: Scaler hash mismatch. Got {scaler_hash}, expected {EXPECTED_SCALER_HASH}")
        sys.exit(1)
        
    try:
        scaler = joblib.load(scaler_path)
    except Exception as e:
        print(f"[predict_trust] Error loading scaler: {e}")
        sys.exit(1)
        
    # Resolve model checkpoint paths
    op_model_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "lstm_trust_model.pth")
    if not os.path.exists(op_model_path):
        op_model_path = os.path.join(base_dir, "lstm_trust_model.pth")
        
    fl_model_path = os.path.join(base_dir, "simulation", "results", "dynamic", "phase4b_fl_training", "federated_global_model.pth")
    if not os.path.exists(fl_model_path):
        alt_fl = os.path.join("simulation", "results", "dynamic", "phase4b_fl_training", "federated_global_model.pth")
        if os.path.exists(alt_fl):
            fl_model_path = alt_fl

    # Load Model A (Operational Centralized)
    model_a, err_a = validate_and_load_model(op_model_path, EXPECTED_OP_HASH, len(features), "Model A (Centralized)")
    if model_a is None:
        print(f"[predict_trust] Critical Error: {err_a}")
        sys.exit(1)

    # Load Model B (Federated Global)
    model_b, err_b = validate_and_load_model(fl_model_path, EXPECTED_FL_HASH, len(features), "Model B (Federated)")
    if model_b is None:
        print(f"[predict_trust] Warning: {err_b}")

    # Determine authority and fallback
    fallback_engaged = False
    if active_model == "federated":
        if model_b is None:
            print(f"[CRITICAL FALLBACK] Model B unavailable for run {run_id}. Reverting authority to Model A.")
            authoritative_model_name = "Model A (Centralized - Fallback)"
            primary_model = model_a
            shadow_model = None
            fallback_engaged = True
        else:
            authoritative_model_name = "Model B (Federated)"
            primary_model = model_b
            shadow_model = model_a
    else:
        authoritative_model_name = "Model A (Centralized)"
        primary_model = model_a
        shadow_model = model_b

    print(f"[predict_trust] Active Authoritative Authority: {authoritative_model_name}")

    primary_predictions = []
    shadow_predictions = []

    # Sequence extraction and dual inference
    try:
        for node in df['node'].unique():
            node_df = df[df['node'] == node].copy()
            if len(node_df) >= SEQ_LENGTH:
                for i in range(len(node_df) - SEQ_LENGTH + 1):
                    window = node_df.iloc[i : i+SEQ_LENGTH]
                    x_seq = window[features].values
                    x_scaled = scaler.transform(x_seq)
                    x_tensor = torch.FloatTensor(x_scaled).unsqueeze(0)
                    
                    t = window.iloc[-1]['time']
                    time_out = round(t + 0.1, 4)

                    # 1. Authoritative Primary Inference
                    try:
                        p_prob = run_model_inference(primary_model, x_tensor)
                    except Exception as inf_err:
                        # If primary was Model B and it failed, engage emergency fallback to Model A
                        if active_model == "federated" and not fallback_engaged:
                            print(f"[CRITICAL FALLBACK] Runtime inference failure in Model B: {inf_err}. Emergency revert to Model A.")
                            fallback_engaged = True
                            primary_model = model_a
                            shadow_model = None
                            # Re-run current window with Model A
                            p_prob = run_model_inference(primary_model, x_tensor)
                        else:
                            raise inf_err

                    p_trust_score = round(1.0 - p_prob, 4)
                    p_is_mal = 1 if p_prob > 0.5 else 0
                    primary_predictions.append(f"{time_out},{node},{p_trust_score:.4f},{p_is_mal}")

                    # 2. Shadow Inference (if available and not fallen back)
                    if shadow_model is not None:
                        try:
                            s_prob = run_model_inference(shadow_model, x_tensor)
                            s_trust_score = round(1.0 - s_prob, 4)
                            s_is_mal = 1 if s_prob > 0.5 else 0
                            shadow_predictions.append(f"{time_out},{node},{s_trust_score:.4f},{s_is_mal}")
                        except Exception as s_err:
                            # Shadow failure must never break primary inference
                            print(f"[predict_trust] Shadow inference exception: {s_err}. Disabling shadow output.")
                            shadow_model = None
                            shadow_predictions = []
    except Exception as exec_err:
        print(f"[predict_trust] Fatal inference pipeline error: {exec_err}")
        sys.exit(1)

    if len(primary_predictions) == 0:
        print(f"[predict_trust] Error: Zero predictions generated for trace {trace_file}")
        sys.exit(1)

    # 6B.5 Atomic write for primary output
    os.makedirs(os.path.dirname(os.path.abspath(out_file)), exist_ok=True)
    temp_out_file = out_file + f".tmp_{os.getpid()}_{int(time.time()*1000)}"
    try:
        with open(temp_out_file, 'w', encoding='utf-8') as f:
            f.write("time,node,score,is_malicious\n")
            for line in primary_predictions:
                f.write(line + "\n")
        
        # Atomic replacement guarantees no consumer reads a partial file
        os.replace(temp_out_file, out_file)
        print(f"[predict_trust] Authoritative predictions successfully written to {out_file} (Rows: {len(primary_predictions)})")
    except Exception as w_err:
        print(f"[predict_trust] Error writing primary predictions: {w_err}")
        if os.path.exists(temp_out_file):
            os.remove(temp_out_file)
        sys.exit(1)

    # 6B.4 Write shadow output if available
    if shadow_model is not None and len(shadow_predictions) == len(primary_predictions):
        try:
            if custom_shadow_file:
                target_shadow = custom_shadow_file
            else:
                if active_model == "federated" and not fallback_engaged:
                    shadow_subdir = "op_shadow"
                    shadow_suffix = "_op_shadow_pred.csv"
                    col_score = "op_score"
                    col_mal = "op_is_malicious"
                else:
                    shadow_subdir = "fl_shadow"
                    shadow_suffix = "_fl_shadow_pred.csv"
                    col_score = "fl_score"
                    col_mal = "fl_is_malicious"

                shadow_dir = os.path.join(base_dir, "simulation", "results", "dynamic", shadow_subdir)
                os.makedirs(shadow_dir, exist_ok=True)
                
                if "_trace.csv" in trace_base:
                    s_name = trace_base.replace("_trace.csv", shadow_suffix)
                else:
                    s_name = trace_base.replace(".csv", shadow_suffix)
                target_shadow = os.path.join(shadow_dir, s_name)

            # Preserve existing shadow output with versioning
            if os.path.exists(target_shadow):
                v = 2
                base_no_ext, ext = os.path.splitext(target_shadow)
                while os.path.exists(f"{base_no_ext}_v{v}{ext}"):
                    v += 1
                versioned_shadow = f"{base_no_ext}_v{v}{ext}"
                print(f"[predict_trust] Preserving existing shadow artifact. Writing to {versioned_shadow}")
                target_shadow = versioned_shadow

            with open(target_shadow, 'w', encoding='utf-8') as f:
                f.write(f"time,node,{col_score},{col_mal}\n")
                for line in shadow_predictions:
                    f.write(line + "\n")
            print(f"[predict_trust] Shadow predictions written to {target_shadow} (Rows: {len(shadow_predictions)})")
        except Exception as shadow_w_err:
            print(f"[predict_trust] Warning: Failed to write shadow output: {shadow_w_err}")

    if fallback_engaged:
        print(f"[predict_trust] Execution completed with FALLBACK status (Authority reverted to Model A).")
    else:
        print(f"[predict_trust] Execution completed successfully with authoritative {authoritative_model_name}.")

if __name__ == "__main__":
    main()
