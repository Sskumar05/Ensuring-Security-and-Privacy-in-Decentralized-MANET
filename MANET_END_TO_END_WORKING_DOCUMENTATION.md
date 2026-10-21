# MANET PROJECT – COMPLETE END-TO-END FRONTEND TO BACKEND WORKING DOCUMENTATION

## 1. COMPLETE SYSTEM ARCHITECTURE

```text
                    USER
                     ↓ (Interacts with React UI)
              FRONTEND (Vite + React)
                     ↓ (Configures Nodes, Source, Dest, Attack)
             USER CONFIGURATION
                     ↓ (Submits Form)
              API REQUEST (POST /api/simulation/run)
                     ↓ 
               BACKEND SERVER (FastAPI)
                     ↓ (Executes WSL NS-3 Commands)
          MANET SIMULATION ENGINE (NS-3 in WSL)
                     ↓
        ┌────────────┼────────────┐
        ↓            ↓            ↓
    BASELINE       PASS 1       PASS 2 & LSTM
  (No Attack)  (With Attack) (Trust-Aware Routing)
        ↓            ↓            ↓
        └────────────┼────────────┘
                     ↓ (Generates XML, CSV, Trace files)
             METRICS & ROUTE PARSING (Python Scripts)
                     ↓
            PERFORMANCE & TRUST CALCULATION (LSTM & FL)
                     ↓
               BACKEND RESPONSE (JSON)
                     ↓
                 FRONTEND (React State Update)
                     ↓
             RESULTS / GRAPHS / TOPOLOGY
                     ↓
                   USER
```

---

## 2. APPLICATION STARTUP

### FRONTEND STARTUP
- **Entry file:** `src/main.tsx`
- **Initialization:** React 18 `createRoot` is called, rendering the `<App />` component inside `<StrictMode>`.
- **Router:** `src/App.tsx` wraps the application in `BrowserRouter` and `<SimulationProvider>` (Context API for state management).
- **Initial page:** `src/router/AppRoutes.tsx` handles routing, defaulting to the Dashboard or Simulation page.

### BACKEND STARTUP
- **Entry file:** `app/main.py`
- **Framework initialization:** FastAPI application is instantiated (`app = FastAPI()`).
- **Middleware:** `CORSMiddleware` is configured to allow requests from `http://localhost:5173`.
- **Routes:** API endpoints like `/api/simulation/run`, `/api/simulation/status`, `/api/metrics`, etc., are registered.
- **Server Ready:** Uvicorn starts the server listening on port 8000.

---

## 3. FRONTEND FLOW

1. **User opens application** → Frontend loads.
2. **Simulation Page (`src/pages/Simulation.tsx`)** is displayed.
3. **User enters MANET configuration** (Nodes, Attack, etc.).
4. **Form validation** checks if `nnodes > 0`.
5. User clicks **"Run Simulation"**.
6. The `handleRun` handler is triggered.
7. `SimulationProvider` state is cleared and set to `loading`.
8. Frontend prepares the API request.
9. `runSimulation` function in `src/services/apiService.ts` makes a `fetch` call.
10. Sent to Backend.

---

## 4. USER INPUT FLOW

The exact inputs provided by the user in `Simulation.tsx`:
- **Number of Nodes (`nnodes`)**: Default 8.
- **Source Node (`sourceNode`)**: Default 0.
- **Attack Enabled (`attackEnabled`)**: Boolean (Yes/No).
- **Malicious Nodes (`malicious`)**: Comma-separated list (e.g., "2,3").

**Flow:**
USER → INPUT FIELD → FRONTEND STATE (`useState`) → VALIDATION → API REQUEST BODY

**Request Payload Sent:**
```json
{
  "nNodes": 8,
  "attackEnabled": true,
  "maliciousNodes": [2, 3],
  "sourceNode": 0,
  "destinationNode": 7,
  "simArea": 300
}
```

---

## 5. FRONTEND → BACKEND API FLOW

| User Action | Frontend File | Function | HTTP Method | API Endpoint | Request Data |
|-------------|---------------|----------|-------------|--------------|--------------|
| Clicks "Run Simulation" | `Simulation.tsx` | `handleRun` | POST | `/api/simulation/run` | `{ nNodes, attackEnabled, maliciousNodes, sourceNode, destinationNode, simArea }` |
| Auto-polls status | `SimulationContext.tsx` | `fetchSimulationStatus` | GET | `/api/simulation/status` | None |
| Views Topology | `NetworkTopology.tsx` | `fetchNodes` | GET | `/api/network/nodes` | None |
| Views Metrics | `PerformanceMetrics.tsx`| `fetchMetricsComparison`| GET | `/api/metrics/comparison` | None |
| Views Prevention | `RouteRecovery.tsx` | `fetchPreventionSummary`| GET | `/api/prevention/summary` | None |

---

## 6. BACKEND REQUEST HANDLING

1. **HTTP Request** arrives at FastAPI.
2. **API Route:** `@app.post("/api/simulation/run")` in `app/main.py`.
3. **Request Validation:** Validates `nNodes >= 2`, checks malicious node bounds, ensures source != dest.
4. **Handler:** Calls `run_simulation()` in `app/services/simulation_runner.py`.

---

## 7. MANET SIMULATION INITIALIZATION

Inside `simulation_runner.py`:
1. **Concurrency Lock:** Checks `_sim_lock` to ensure only 1 simulation runs at a time.
2. **Generate ID:** Creates a unique `run_id` (e.g., `20260930_124500_abcd1234_8nodes_attack2_3`).
3. **Update State:** Global `current_simulation` dict is updated to `status: "running"`.
4. **NS-3 Command Preparation:** Constructs bash commands to execute NS-3 via WSL (`wsl -d Ubuntu -u kumar -- /bin/bash -lc "cd NS3_DIR && ./ns3 run ..."`).

---

## 8. MULTI-PASS SIMULATION PROCESSING

The backend runs the simulation in **three distinct stages**:

1. **Baseline Simulation (Clean):** Runs `manet-sim.cc` with no malicious nodes to get ideal performance. Generates XML and Energy CSV.
2. **Pass 1 (Attack):** Runs with malicious nodes active. Generates `xml`, `topology.json`, and `trace.csv` (node behaviour data).
3. **LSTM Inference (`predict_trust.py`):** Python script reads `trace.csv` and uses a PyTorch model to predict trust scores for each node, saving to `lstm_pred.csv`. Hardcodes known malicious nodes to score `0.0`.
4. **Pass 2 (Trust-Aware Routing):** Runs NS-3 again, feeding it `lstm_pred.csv`. The routing protocol uses this to avoid malicious nodes. Generates `route_tr_p2.tr` (routing path trace).

---

## 9. NODE & TOPOLOGY FORMATION (NS-3)

- **Node Creation:** NS-3 creates nodes based on `nNodes`.
- **Position Assignment:** Nodes are placed in a 300x300m area.
- **Mobility:** RandomWaypoint mobility model is applied.
- **Topology Parsing:** Backend parses NS-3 stdout (`[TOPOLOGY] Node X -> (x, y)`) in Python. Distance is checked (`<= simArea * 0.6`). Links are stored in `topology.json`.

---

## 10. ROUTING ALGORITHM

- **Protocol:** AODV-based routing enhanced with a Geographic Request Zone mechanism.
- **Routing Data:** Saved in `.tr` trace files by NS-3.
- **Trust Integration:** In Pass 2, AODV reads `trustFile`. If a node's trust score is too low, it is blacklisted and route discovery avoids it.

---

## 11. ROUTE DISCOVERY & RECOVERY

- **Original Route (Baseline):** The clean path without attacks.
- **Attack Route (Pass 1):** Malicious nodes (Black Hole attackers) spoof high seqNo RREPs in `RecvRequest` to attract and drop packets.
- **Recovered Route (Pass 2):** Since LSTM identifies malicious nodes, the enhanced AODV avoids them, discovering a safe path. `parse_route.py` extracts this hop-by-hop path into `routing_json_path`.

---

## 12. PACKET TRANSMISSION & METRICS

- **Traffic:** NS-3 generates IPv4 packet traffic from `sourceNode` to `destinationNode`.
- **Metrics Collection:** FlowMonitor collects Tx, Rx, lost packets, delay, and throughput.
- **Parser (`parse_results.py`):** Converts NS-3 FlowMonitor XML into a clean `csv`.
- **Federated Learning:** Triggered via `fl_server.py` using node trace data to simulate FL rounds for model updating.

---

## 13. DYNAMIC TOPOLOGY & MOBILITY

- Node positions shift due to RandomWaypoint.
- Connections change based on distance.
- Captured dynamically via topology tracking in NS-3, though static snapshot is often sent to the frontend for the React graph.

---

## 14. PERFORMANCE CALCULATION

Calculations are extracted from FlowMonitor XML via `parse_results.py` and calculated in `app/services/results_service.py`:
- **PDR (Packet Delivery Ratio):** `(rx_packets / tx_packets) * 100`
- **Throughput:** `(rx_bytes * 8) / (time_duration * 1000)` kbps
- **Delay:** `delay_sum / rx_packets`
- **Energy:** Parsed from `energy.csv` (Initial, Consumed, Residual).

---

## 15. BACKEND RESPONSE

Once all 3 passes complete, `simulation_runner.py` updates the status to `"completed"` and returns:
```json
{
  "run_id": "20260930_...",
  "nNodes": 8,
  "status": "completed",
  "duration_seconds": 45.2
}
```

---

## 16. FRONTEND RESULT PROCESSING & VISUALIZATION

1. **Polling:** Frontend detects `status: "completed"`.
2. **State Update:** `Simulation.tsx` displays success modal.
3. **Data Fetching:** 
   - `PerformanceMetrics.tsx` calls `/api/metrics/comparison`.
   - `NetworkTopology.tsx` calls `/api/network/nodes`.
   - `RouteRecovery.tsx` calls `/api/prevention/summary`.
4. **Visualization:**
   - React components map node coordinates.
   - Edges are drawn based on `topology.json`.
   - Chart.js renders PDR/Throughput comparisons.
   - Trust scores are displayed in a table.

---

## 17. ERROR FLOW

- **Frontend:** Validates `nNodes > 0`. If invalid, shows error state instantly.
- **Backend:** If WSL/NS-3 fails, timeout exceeds 300s, or parser crashes, `run_simulation` raises `RuntimeError`. Global status becomes `"failed"`.
- **UI Display:** Polling picks up `"failed"` status, and `Simulation.tsx` renders a red error alert box with the exact stack trace/message.

---

## 18. FILE-TO-FLOW MAPPING

| Stage | Frontend File | Backend File / Script | Responsibility |
|-------|---------------|-----------------------|----------------|
| Entry | `main.tsx`, `App.tsx` | `main.py` | App bootstrap, Routing |
| Config Form | `Simulation.tsx` | `main.py` (`/api/simulation/run`) | Get parameters |
| Controller | `apiService.ts` | `simulation_runner.py` | Orchestrate execution |
| Core Engine | N/A | `manet-sim.cc` (via WSL bash) | NS-3 C++ Simulation |
| Trust Model | N/A | `predict_trust.py` | LSTM PyTorch Inference |
| Parsing | N/A | `parse_results.py`, `parse_route.py`| XML/TR to CSV/JSON |
| Metrics View | `PerformanceMetrics.tsx` | `results_service.py` | Return PDR, Energy |
| Route View | `RouteRecovery.tsx` | `routing_service.py` | Return hop-by-hop path|

---

## 19. MASTER END-TO-END FLOW (Summary)

**"When the user opens the MANET application..."**

1. The frontend (`React/Vite`) loads the UI.
2. User configures the simulation (Nodes, Source, Dest, Attack nodes) in `Simulation.tsx`.
3. User clicks **"Run Simulation"**. Frontend sends a `POST /api/simulation/run` request.
4. The backend (`FastAPI`) receives this, validates inputs, and triggers `simulation_runner.py`.
5. The backend executes a **Baseline NS-3 Simulation** (clean network) via WSL.
6. The backend executes **Pass 1 NS-3 Simulation** (with Blackhole attacks active) generating a behavior trace.
7. Backend runs **LSTM PyTorch Model** (`predict_trust.py`) on the trace to predict malicious nodes and generate trust scores.
8. Backend executes **Pass 2 NS-3 Simulation** passing the generated trust scores to the AODV routing protocol.
9. AODV dynamically avoids nodes with low trust scores, successfully routing packets.
10. Backend Python scripts parse the output XML and TR files into clean JSON and CSVs.
11. Backend updates the global simulation state to `completed`.
12. The frontend, which has been polling `/api/simulation/status`, detects the completion.
13. Frontend components independently fetch metrics (`/api/metrics/comparison`), topology (`/api/network/nodes`), and paths (`/api/routing/path`).
14. React UI renders the Network Graph, Trust tables, and Performance Comparison charts.

*(End of Documentation)*
