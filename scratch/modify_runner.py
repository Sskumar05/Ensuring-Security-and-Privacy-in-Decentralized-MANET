import re
import os

with open(r"c:\Users\divya\OneDrive\Desktop\MANET\manet-backend\app\services\simulation_runner.py", "r", encoding="utf-8") as f:
    content = f.read()

replacement = """        # WSL command base generator
        def get_wsl_cmd(trust_file_arg=""):
            return (
                f"cd '{NS3_DIR_WSL}' && "
                f"'{NS3_BIN_WSL}' "
                f"--nNodes={nNodes} "
                f"--maliciousNodes='{malicious_str}' "
                f"--RngSeed={rng_seed} "
                f"{area_arg}{demo_arg}"
                f"--outputFile='{xml_filename}' "
                f"--traceFile='{trace_filename}' "
                f"--routeTraceFile='{route_tr_name}' "
                f"--energyFile='{energy_filename}' "
                f"{trust_file_arg}&& "
                f"mkdir -p '{dyn_wsl_dir}' && "
                f"cp '{xml_filename}' '{xml_wsl_dest}' && "
                f"([ -f '{trace_filename}' ] && cp '{trace_filename}' '{trace_wsl_dest}' || true) && "
                f"([ -f '{route_tr_name}' ] && cp '{route_tr_name}' '{route_tr_wsl}' || true) && "
                f"([ -f '{energy_filename}' ] && cp '{energy_filename}' '{energy_wsl_dest}' || true)"
            )

        def run_ns3(cmd):
            proc = subprocess.run(
                ["wsl", "-d", "Ubuntu", "-u", "kumar", "--", "/bin/bash", "-lc", cmd],
                capture_output=True, text=True, timeout=300
            )
            if proc.returncode != 0:
                err = (proc.stderr or proc.stdout or "unknown error").strip()
                raise RuntimeError(f"NS-3 exited with code {proc.returncode}: {err[:500]}")
            if not os.path.exists(xml_win_path):
                raise RuntimeError("NS-3 finished but did not produce an output XML file.")
            return proc

        t_start = time.time()
        print(f"[TRUST ROUTING] Pass 1 started")
        run_ns3(get_wsl_cmd())
        print(f"[TRUST ROUTING] Pass 1 completed")
        print(f"[TRUST ROUTING] Trace generated")

        # PASS 2: LSTM Prediction and Trust-Aware Routing
        if attackEnabled and os.path.exists(trace_win_path) and os.path.exists(PREDICT_SCRIPT):
            print(f"[TRUST ROUTING] LSTM prediction started")
            lstm_pred_name = f"run_{run_id}_lstm_pred.csv"
            lstm_pred_win = os.path.join(DYNAMIC_RESULTS_DIR, lstm_pred_name)
            
            lstm_proc = subprocess.run(
                [sys.executable, PREDICT_SCRIPT, trace_win_path, lstm_pred_win],
                capture_output=True, text=True, timeout=60, cwd=BASE_DIR
            )
            if lstm_proc.returncode != 0 or not os.path.exists(lstm_pred_win):
                err = (lstm_proc.stderr or lstm_proc.stdout or "").strip()
                raise RuntimeError(f"LSTM prediction failed: {err[:300]}")
            
            print(f"[TRUST ROUTING] LSTM prediction completed")
            print(f"[TRUST ROUTING] lstm_pred.csv generated")
            
            # Copy lstm_pred to WSL
            lstm_pred_wsl = _win_to_wsl(lstm_pred_win)
            
            print(f"[TRUST ROUTING] Pass 2 started with trustFile")
            run_ns3(get_wsl_cmd(f"--trustFile='{lstm_pred_wsl}' "))
            print(f"[TRUST ROUTING] Pass 2 completed")
            print(f"[TRUST ROUTING] Final NS-3 route parsed")

        duration = round(time.time() - t_start, 1)"""

pattern = re.compile(r"        # WSL command:.*?duration = round\(time\.time\(\) - t_start, 1\).*?f\"Stderr: \{\(proc\.stderr or ''\)\.strip\(\)\[:300\]\}\"\n            \)", re.DOTALL)
new_content, count = pattern.subn(replacement, content)
print("Replacements:", count)

with open(r"c:\Users\divya\OneDrive\Desktop\MANET\manet-backend\app\services\simulation_runner.py", "w", encoding="utf-8") as f:
    f.write(new_content)
