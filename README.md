# Ensuring Security and Privacy in Decentralized Mobile Ad-Hoc Networks (MANETs)

[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-19.2-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.2-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-4.3-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![NS-3](https://img.shields.io/badge/NS--3-3.41-orange?style=for-the-badge&logo=cplusplus&logoColor=white)](https://www.nsnam.org/)
[![PyTorch](https://img.shields.io/badge/PyTorch-EE4C2C?style=for-the-badge&logo=pytorch&logoColor=white)](https://pytorch.org/)

---

## 1. Project Title & Academic Information

* **Project Title:** Ensuring Security and Privacy in Decentralized Mobile Ad-Hoc Networks (MANETs)
* **Academic Year:** 2025 – 2026 (Final Year Project)
* **Batch Identifier:** Batch 27CS39 / Vijay Batch
* **Institution:** Department of Computer Science and Engineering, E.G.S. Pillay Engineering College (Autonomous), Nagapattinam, Tamil Nadu, India
* **Project Team:**
  * **M. Sathish Kumar**
  * **M. Vijay**
  * **V. Yokesh**
* **Project Supervisor / Guide:** **Dr. V. R. Sugumaran**, Department of CSE

---

## 2. Project Overview

Mobile Ad-Hoc Networks (MANETs) are self-configuring, infrastructure-less networks of mobile wireless nodes connected without fixed access points or centralized administrators. Nodes collaborate by routing packets on behalf of their peers. However, this dynamic, open wireless medium makes MANETs highly susceptible to routing disruptions—especially **Black Hole attacks** in protocols such as Ad hoc On-Demand Distance Vector (AODV). In a Black Hole attack, a malicious node falsely advertises fresh, optimal routes by spoofing high sequence numbers in Route Reply (RREP) packets, attracting unicast traffic only to drop it entirely.

This project delivers an end-to-end simulation, machine learning detection, federated learning privacy preservation, and dynamic route recovery platform:

1. **Discrete-Event Simulation (NS-3.41 in WSL):** Executes realistic MANET scenarios using IEEE 802.11b ad-hoc Wi-Fi, Random Waypoint mobility, energy consumption models, and Black Hole routing disruption.
2. **Deep Learning Trust Engine (PyTorch LSTM):** Uses a Long Short-Term Memory network trained on per-node temporal traffic patterns (packet reception, forwarding, and drop rates) to predict trust scores and accurately identify malicious nodes.
3. **Privacy-Preserving Federated Learning (FL):** Employs Federated Averaging (FedAvg) across decentralized client nodes to collaboratively train the global trust model without transferring raw network traces from individual nodes.
4. **Trust-Aware Dynamic Route Recovery:** Combines LSTM-derived trust blacklisting with a Geographic Request Zone filter (inspired by Location-Aided Routing / LAR) in AODV, isolating malicious nodes and discovering safe alternative forwarding paths.
5. **Interactive Full-Stack Web Dashboard:** A responsive React 19 + TypeScript frontend paired with a FastAPI backend providing real-time simulation management, dynamic network topology rendering, node-by-node trust scoring, hop-by-hop route visualization, and Quality-of-Service (QoS) metric comparisons.

---

## 3. Problem Statement and Objectives

### Problem Statement
* **Infrastructure-less Vulnerability:** Traditional networks rely on centralized firewalls and certificate authorities. MANETs have no central authority, requiring distributed routing cooperation.
* **Severe Routing Attacks:** In standard AODV, intermediate nodes can forge high sequence numbers (`65535`) and minimal hop counts (`1`), causing source nodes to divert critical traffic into a "black hole".
* **Privacy Concerns of Centralized Detection:** Typical Intrusion Detection Systems (IDS) require nodes to forward raw packet logs to a central server, violating node data privacy and introducing high communication overhead.
* **Energy and Mobility Constraints:** Real mobile nodes operate on limited battery reserves; naive route discovery flooding rapidly depletes node energy.

### Objectives
1. **Realistic Testbed Simulation:** Implement and compile an NS-3 (v3.41) C++ simulation modeling mobile nodes, dynamic RF transmission ranges, energy dissipation, and AODV routing attacks.
2. **Behavioral Trust Metric Collection:** Instrument the NS-3 network stack to output granular per-second node metrics (`time`, `node`, `rx`, `fw`, `drop`, `label`).
3. **Time-Series Trust Prediction:** Train a PyTorch LSTM model using temporal sliding windows to classify benign vs. malicious behavior with >90% accuracy.
4. **Federated Learning Proof-of-Concept:** Implement an FL orchestrator that trains local client models on node subsets and averages model weights using FedAvg, preventing raw trace leakage.
5. **Trust-Aware AODV Route Recovery:** Ingest trust prediction outputs into NS-3 to blacklist compromised nodes, lower node wireless interfaces, apply a geographic bounding box, and discover clean routing paths.
6. **Full-Stack Visibility:** Provide an intuitive dashboard displaying live simulation status, interactive topology graphs, flow metrics, and route comparisons.

---

## 4. Key Features

* **Multi-Pass Simulation Pipeline:**
  * **Pass 0 (Baseline):** Executes clean AODV routing without attacks to establish baseline QoS metrics (PDR, throughput, delay, energy).
  * **Pass 1 (Attack):** Injects designated Black Hole attacker nodes, generating packet drop patterns, NS-3 FlowMonitor XML results, and node behavioral trace CSVs.
  * **Pass 2 (Trust-Aware Route Recovery):** Evaluates `trace.csv` via PyTorch LSTM, outputs continuous trust scores (`lstm_pred.csv`), feeds the blacklist into NS-3 C++, and discovers a safe route bypassing malicious nodes.
* **Deep Learning Trust Scoring:**
  * Sliding window sequences of length 5 over 4 engineered features: `rx_rate`, `fw_rate`, `drop_rate`, and `fw_ratio`.
  * Continuous trust score output between `0.0` (compromised) and `1.0` (trusted), evaluated against a `0.50` decision threshold.
* **Decentralized Federated Learning:**
  * Server-client orchestrator (`fl_server.py`) running multi-round Federated Averaging (FedAvg).
  * Strict data locality: raw traffic logs remain local to each client partition; only PyTorch `state_dict` parameters are exchanged.
* **True Hop-by-Hop Physical Route Extraction:**
  * Directly parses NS-3 ASCII IPv4 trace files (`.tr`) using physical interface `Tx(1)` and `Rx(1)` events.
  * Strict verification invariants: ensures the source and destination are connected, route contains $\ge 2$ nodes, and $\text{Route} \cap \text{MaliciousNodes} = \emptyset$.
* **Energy Consumption Tracking:**
  * NS-3 `BasicEnergySource` (100 J initial energy) and `WifiRadioEnergyModel` measuring Tx/Rx power dissipation.
  * Per-node and network-wide residual energy percentage tracked across baseline and dynamic runs.
* **Geographic Request Zone Filtering (LAR Mechanism):**
  * Bounding box filter applied between source and destination with a margin to limit route request (RREQ) broadcast storms.
* **Production-Grade Web UI:**
  * Dark-mode sidebar layout with real-time status polling, interactive topology mapping, SVG-based minimaps, Recharts comparison charts, and tabular inspection.

---

## 5. Technology Stack

### Simulation & Network Layer
* **Network Simulator 3 (NS-3.41):** C++ discrete-event network simulator executed within WSL 2 (Ubuntu).
* **Modules Utilized:**
  * `ns3-core`, `ns3-network`, `ns3-wifi` (802.11b Ad-hoc Wi-Fi, `YansWifiPhy`, `YansWifiChannel`)
  * `ns3-mobility` (`RandomWaypointMobilityModel`, `ConstantPositionMobilityModel`)
  * `ns3-internet`, `ns3-aodv` (Ad hoc On-Demand Distance Vector routing protocol)
  * `ns3-flow-monitor` (End-to-end packet delivery ratio, throughput, and delay extraction)
  * `ns3-energy` (`BasicEnergySource`, `WifiRadioEnergyModel`)

### Machine Learning & Federated Learning
* **Framework:** PyTorch (`torch`, `torch.nn`)
* **Model Architecture:** `TrustLSTM` (LSTM layer + Linear ReLU + Dropout + Sigmoid classification)
* **Data Processing:** NumPy, Pandas, Scikit-learn (`StandardScaler`, `train_test_split`)
* **Federated Protocol:** Federated Averaging (`FedAvg`) over 3 clients across 5 aggregation rounds

### Backend API
* **Language & Framework:** Python 3.10+, FastAPI
* **ASGI Server:** Uvicorn (`uvicorn[standard]`)
* **Data Validation:** Pydantic (v2) models
* **IPC / Orchestration:** Python `subprocess` invoking NS-3 in WSL (`wsl -d Ubuntu -u kumar -- /bin/bash -lc ...`)
* **CORS Support:** `fastapi.middleware.cors.CORSMiddleware`

### Frontend Application
* **Framework:** React 19 (`react`, `react-dom`)
* **Language:** TypeScript 5+
* **Build Tool:** Vite 8
* **Routing:** React Router DOM (v7)
* **Styling:** Tailwind CSS 4 with `@tailwindcss/postcss`
* **Icons:** Lucide React
* **Charts:** Recharts (Bar, Line, and Area visualization)
* **Linter:** Oxlint

---

## 6. System Architecture and End-to-End Workflow

```
                                  +-----------------------------+
                                  |     React 19 Dashboard      |
                                  |  (Vite + TypeScript + CSS)  |
                                  +--------------+--------------+
                                                 |
                               HTTP Requests     | HTTP Responses (JSON)
                             (Port 5173 -> 8000) |
                                                 v
                                  +-----------------------------+
                                  |    FastAPI Backend Server   |
                                  |  (Endpoints, Runner, CORS)  |
                                  +--------------+--------------+
                                                 |
                                 Subprocess Call | Return Outputs
                                (wsl -d Ubuntu)  | (XML, TR, CSV)
                                                 v
                       +---------------------------------------------------+
                       |        WSL 2 Ubuntu / NS-3.41 Simulation         |
                       +---------------------------------------------------+
                                                 |
               +---------------------------------+---------------------------------+
               |                                 |                                 |
               v                                 v                                 v
        [ Pass 0: Baseline ]              [ Pass 1: Attack ]             [ Pass 2: Trust-Aware ]
     - Clean AODV routing              - Black Hole active (drops pkts)  - Ingests lstm_pred.csv
     - No malicious nodes              - Forges seqNo 65535 in RREPs     - Blacklists low-trust nodes
     - FlowMonitor baseline.xml        - Outputs XML + trace.csv         - Restricts LAR zone
     - Outputs energy.csv              - Outputs topology.json           - Generates route_p2.tr
               |                                 |                                 |
               +---------------------------------+---------------------------------+
                                                 |
                                                 v
                                  +-----------------------------+
                                  |  PyTorch LSTM Trust Engine  |
                                  |  - Evaluates trace.csv      |
                                  |  - Predicts trust scores    |
                                  |  - Classifies compromised   |
                                  +--------------+--------------+
                                                 |
                                                 v
                                  +-----------------------------+
                                  | Federated Learning (FedAvg) |
                                  |  - Multi-client local train |
                                  |  - Global model aggregation |
                                  +--------------+--------------+
                                                 |
                                                 v
                                  +-----------------------------+
                                  |   Parsers & Metric Engine   |
                                  |  - parse_results.py (XML)   |
                                  |  - parse_route.py (TR -> JSON)
                                  +--------------+--------------+
                                                 |
                                                 v
                                  +-----------------------------+
                                  | State Cache (current_run)   |
                                  | -> Delivered to React UI    |
                                  +-----------------------------+
```

### End-to-End Execution Flow
1. **User Input:** The operator selects the number of nodes (e.g. 8), source node (e.g. 0), destination node (e.g. 7), toggles attacks, and enters malicious node IDs (e.g. `2,3`) on the `/simulation` page.
2. **API Dispatch:** The browser sends a `POST /api/simulation/run` request to FastAPI.
3. **Pass 0 (Baseline Simulation):** The backend acquires a concurrency lock (`_sim_lock`) and runs NS-3 via WSL without attackers to record ideal QoS metrics (`run_baseline.xml`).
4. **Pass 1 (Attack Simulation):** NS-3 runs with designated Black Hole attackers active. Attacking nodes advertise sequence numbers of `65535` and silently discard forwarded packets. NS-3 outputs `xml`, `topology.json`, and per-node behavioral logs in `trace.csv`.
5. **LSTM Trust Prediction:** Python runs `predict_trust.py` on `trace.csv`. The model computes rolling feature vectors (`rx_rate`, `fw_rate`, `drop_rate`, `fw_ratio`) and produces trust scores in `lstm_pred.csv`.
6. **Pass 2 (Trust-Aware Routing):** NS-3 re-executes with `--trustFile=lstm_pred.csv`. Nodes reading the trust file blacklist any node with score $< 0.50$, bring down physical interfaces on compromised nodes, and route around attackers.
7. **Trace Parsing:**
   * `parse_results.py` translates FlowMonitor XML into tabular CSV rows for PDR, throughput, and delay.
   * `parse_route.py` parses ASCII `.tr` traces to construct the verified hop-by-hop forwarding path.
   * `fl_server.py` simulates 3 local clients executing 5 rounds of Federated Averaging.
8. **Frontend Visualization:** The frontend polls `/api/simulation/status`. Upon completion, React components dynamically query comparison metrics, node coordinates, trust scores, and routing hops.

---

## 7. Project Folder Structure

```text
MANET/
├── FRONTEND_STRUCTURE.md                # Initial UI planning and architecture notes
├── MANET_END_TO_END_WORKING_DOCUMENTATION.md # Detailed technical flow and system walkthrough
├── README.md                            # Comprehensive project documentation
├── build.sh                             # WSL NS-3 build shell script
├── build_ns3.bat                        # Windows batch script triggering NS-3 compilation in WSL
├── find_attack_seed.sh                  # Shell script finding deterministic attacker RNG seeds
├── run_attacks.sh                       # Batch script executing attacks across nodes 1-6
├── run_full_experiment.sh               # Full-cycle experimental evaluation script
├── run_trust_experiment.sh              # Trust-aware experiment automation script
├── run_final_experiment.sh              # Final evaluation runner
│
├── Manet_Backend_Code/                  # FastAPI Backend & Orchestration Service
│   ├── requirements.txt                 # Backend Python package dependencies
│   ├── lstm_trust_model.pth             # Trained PyTorch LSTM trust model weights
│   ├── lstm_scaler.pkl                  # Feature scaling model for LSTM inputs
│   ├── lstm_metrics.json                # Pre-evaluated LSTM accuracy and loss benchmarks
│   ├── trust_dataset.csv                # Baseline node behavior dataset for model training
│   ├── run_tests.py                     # API test runner for multiple node scenarios
│   ├── test_frontend_routes.py          # API route verification test script
│   ├── test_phase3.py                   # Automated server launch and endpoint test suite
│   ├── test_phase4.py                   # Phase 4 verification test suite
│   │
│   ├── app/
│   │   ├── main.py                      # FastAPI application, CORS, and REST endpoint routes
│   │   ├── models/                      # Pydantic schemas and data transfer objects
│   │   ├── services/
│   │   │   ├── simulation_runner.py     # WSL NS-3 multi-pass execution and process control
│   │   │   ├── trust_service.py         # Dynamic trust analysis and LSTM inference integration
│   │   │   ├── routing_service.py       # Hop-by-hop route validation and enrichment
│   │   │   └── results_service.py       # FlowMonitor and energy CSV parsing service
│   │   └── utils/                       # Backend helper utilities
│   │
│   ├── simulation/
│   │   ├── basic_manet_simulation.cc    # Primary NS-3 C++ simulation source code
│   │   ├── parse_results.py             # Converts NS-3 FlowMonitor XML into structured CSV
│   │   ├── parse_route.py               # Extracts real hop-by-hop paths from NS-3 ASCII traces
│   │   ├── find_seed.py                 # Utility identifying reliable random seeds
│   │   └── results/
│   │       ├── results.csv              # Baseline FlowMonitor metrics
│   │       └── dynamic/                 # Unique per-run outputs (XML, CSV, TR, topology JSON)
│   │
│   └── federated_learning/
│       ├── fl_server.py                 # Multi-client Federated Averaging (FedAvg) orchestrator
│       ├── fl_metrics.json              # Recorded round-by-round FL loss and accuracy metrics
│       └── federated_global_model.pth   # Global aggregated model weights from FL rounds
│
└── Manet_Frontend_Code/                 # React 19 + TypeScript Web Application
    ├── package.json                     # Frontend scripts and dependencies
    ├── vite.config.js                   # Vite configuration
    ├── tsconfig.json                    # TypeScript compiler configuration
    ├── tailwind.config.js               # Tailwind CSS design system configuration
    ├── index.html                       # HTML entry point
    │
    └── src/
        ├── main.tsx                     # React application entry point
        ├── App.tsx                      # Root layout, router, and context wrapper
        ├── index.css                    # Tailwind CSS imports and root styles
        │
        ├── context/
        │   └── SimulationContext.tsx    # Global simulation state management & polling
        │
        ├── router/
        │   └── AppRoutes.tsx            # Route declarations for dashboard pages
        │
        ├── services/
        │   └── apiService.ts            # Type-safe Fetch API client for FastAPI endpoints
        │
        ├── types/
        │   └── api.ts                   # TypeScript interfaces matching backend response schemas
        │
        ├── components/
        │   ├── layout/                  # Sidebar, Navbar, and PageWrapper components
        │   ├── common/                  # Reusable KPI and status display components
        │   ├── network/                 # Network topology graph and node cards
        │   ├── trust/                   # Trust score tables and indicator badges
        │   ├── routing/                 # Hop-by-hop route visualization components
        │   ├── metrics/                 # Recharts QoS comparison charts
        │   └── federated/               # FL round progress and client accuracy charts
        │
        └── pages/
            ├── Dashboard.tsx            # Network summary and primary KPI cards
            ├── Simulation.tsx           # Parameter configuration and simulation launch form
            ├── NetworkTopology.tsx      # Interactive node topology and link visualizer
            ├── TrustAnalysis.tsx        # LSTM trust score tables and prediction inspector
            ├── RouteRecovery.tsx        # Path recovery minimap and hop-by-hop comparison
            ├── PerformanceMetrics.tsx   # Detailed PDR, delay, throughput, and energy tables
            └── FederatedLearning.tsx    # Privacy-preserving federated learning dashboard
```

---

## 8. Prerequisites

To run the complete system (frontend, backend, and NS-3 simulation), ensure your machine meets the following requirements:

### Operating System
* **Windows 10 / 11 (64-bit)** with **Windows Subsystem for Linux (WSL 2)** installed.
* **WSL Distribution:** Ubuntu (configured with user account, e.g. `kumar` as referenced in default WSL commands).

### Software Requirements
* **Python:** Version `3.10` or higher installed on Windows and inside WSL.
* **Node.js & npm:** Node.js version `18.0.0` or higher (Node 20+ LTS recommended) and `npm` version `9.0.0+`.
* **Network Simulator 3 (NS-3):** Version `ns-3.41` installed and compiled in WSL under `/home/kumar/MANET/ns-3/ns-allinone-3.41/ns-3.41`.
* **C++ Compiler (inside WSL):** `g++` / `clang++` supporting C++17, `cmake`, and `ninja` or `make`.
* **Git:** For version control tracking.

---

## 9. Installation and Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd MANET
```

### 2. Backend Setup (FastAPI & Python Environment)
Navigate into the backend directory and configure a Python virtual environment:

```powershell
# Navigate to the backend directory
cd Manet_Backend_Code

# Create a virtual environment
python -m venv .venv

# Activate the virtual environment (Windows PowerShell)
.\.venv\Scripts\Activate.ps1
# Or in Command Prompt:
# .\.venv\Scripts\activate.bat

# Upgrade pip and install dependencies
pip install --upgrade pip
pip install -r requirements.txt
```

Verify that the core machine learning libraries (`torch`, `pandas`, `numpy`, `scikit-learn`) and API libraries (`fastapi`, `uvicorn`, `pydantic`) are present.

### 3. Frontend Setup (React & Vite Environment)
Open a separate terminal, navigate into the frontend directory, and install dependencies:

```bash
# Navigate to the frontend directory
cd Manet_Frontend_Code

# Install Node modules
npm install
```

### 4. NS-3 Verification (Inside WSL Ubuntu)
Ensure NS-3.41 is compiled and accessible inside WSL:

```bash
# Launch WSL
wsl -d Ubuntu

# Navigate to the NS-3 directory
cd /home/kumar/MANET/ns-3/ns-allinone-3.41/ns-3.41

# Verify or rebuild NS-3
./ns3 build
exit
```

Alternatively, run the Windows build batch script from the project root:
```cmd
build_ns3.bat
```

---

## 10. Environment Variables Configuration

The project operates locally using standard development ports. By default:
* The **Backend** listens on `http://127.0.0.1:8000`.
* The **Frontend** communicates with `http://127.0.0.1:8000/api` (configured in [apiService.ts](file:///c:/Users/divya/OneDrive/Desktop/Final%20year_2026/Vijay_Batch/MANET/Manet_Frontend_Code/src/services/apiService.ts#L14)).
* The **Frontend Dev Server** runs on `http://localhost:5173`.
* CORS in FastAPI ([main.py](file:///c:/Users/divya/OneDrive/Desktop/Final%20year_2026/Vijay_Batch/MANET/Manet_Backend_Code/app/main.py#L16-L25)) permits requests originating from `http://localhost:5173` and `http://127.0.0.1:5173`.

If custom environment variables or deployment URLs are required in future setups:
* Optional backend configuration can be placed in a `.env` file in `Manet_Backend_Code/` (loaded via `python-dotenv`).
* Frontend overrides can be placed in a `.env.local` file in `Manet_Frontend_Code/` (e.g. `VITE_API_BASE_URL=http://127.0.0.1:8000/api`).

---

## 11. How to Run the Project Locally

Running the application requires starting both the backend service and the frontend dev server.

### Step 1: Start the Backend Server
In your first terminal (inside `Manet_Backend_Code` with virtual environment activated):

```powershell
cd Manet_Backend_Code
.\.venv\Scripts\Activate.ps1
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
* The backend API documentation (Swagger UI) will be accessible at: `http://127.0.0.1:8000/docs`
* The API root endpoint will respond at: `http://127.0.0.1:8000/`

### Step 2: Start the Frontend Application
In your second terminal (inside `Manet_Frontend_Code`):

```bash
cd Manet_Frontend_Code
npm run dev
```
* The Vite development server will start, typically at: `http://localhost:5173`
* Open your browser and navigate to `http://localhost:5173`.

### Step 3: Trigger a Simulation
1. Navigate to **Simulation** from the sidebar (`/simulation`).
2. Keep the default parameters or specify custom settings:
   * **Number of Nodes:** `8` (or `10`)
   * **Source Node:** `0`
   * **Attack Enabled:** Checked (`true`)
   * **Malicious Nodes:** `2,3` (or `4`)
3. Click **"Run Simulation"**.
4. The system will trigger the multi-pass simulation via WSL. Live status will transition from `running` to `completed`.
5. Browse the resulting views:
   * **Dashboard:** High-level summary of packet flow and network status.
   * **Network Topology:** Geographic coordinate layout of nodes, highlighted attacker nodes, and communication edges.
   * **Trust Analysis:** PyTorch LSTM predicted trust scores vs. ground truth.
   * **Route Recovery:** Step-by-step route comparison showing the attacker bypassed.
   * **Performance Metrics:** Side-by-side QoS comparison tables and charts (PDR, Delay, Throughput, Residual Energy).
   * **Federated Learning:** Progress metrics across simulated decentralized clients.

---

## 12. Frontend and Backend Setup Breakdown

### Frontend Pages & Routes
Configured in [AppRoutes.tsx](file:///c:/Users/divya/OneDrive/Desktop/Final%20year_2026/Vijay_Batch/MANET/Manet_Frontend_Code/src/router/AppRoutes.tsx):

| Route | Page Component | Purpose |
|---|---|---|
| `/` | `Dashboard.tsx` | Overview of current network state, KPI cards, and system status |
| `/simulation` | `Simulation.tsx` | Parameter configuration form to trigger multi-pass NS-3 runs |
| `/network` | `NetworkTopology.tsx` | Interactive graph mapping nodes, roles, coordinates, and links |
| `/ml-detection` | `TrustAnalysis.tsx` | Detailed LSTM inference scores, thresholds, and packet statistics |
| `/route-recovery` | `RouteRecovery.tsx` | Side-by-side original vs. recovered route comparison minimap |
| `/performance` | `PerformanceMetrics.tsx` | Tabular and graphical comparison of PDR, delay, throughput, and energy |
| `/federated-learning`| `FederatedLearning.tsx` | Multi-round FedAvg training loss, accuracy, and client metrics |

### Backend Service Modules
Located in `Manet_Backend_Code/app/services/`:

| Module | Core Responsibilities |
|---|---|
| `simulation_runner.py` | Manages concurrency locks, generates run IDs, builds WSL command strings, executes Passes 0, 1, and 2, and triggers result parsers |
| `trust_service.py` | Extracts time-series features from `trace.csv`, invokes `predict_trust.py`, and computes trust tables |
| `routing_service.py` | Ingests `routing_trace.json`, validates hop connectivity, and ensures zero malicious nodes exist on active routes |
| `results_service.py` | Parses NS-3 FlowMonitor XML files and energy CSV outputs into clean structured Python dictionaries |

---

## 13. Database Setup

> **Note on Data Storage:**
> This project is designed as an edge-oriented, file-based simulation and evaluation system. It does **not** require an external SQL or NoSQL database server (such as PostgreSQL, MySQL, or MongoDB).

* **State Persistence:** Simulation metadata and the latest execution state are cached in `simulation/results/dynamic/current_run.json`.
* **Execution Artifacts:** Each simulation run generates an isolated set of artifacts under `simulation/results/dynamic/` identified by a timestamped run ID (e.g., `run_20260930_124500_abcd1234_8nodes_attack2_3`):
  * `run_<id>.xml`: FlowMonitor raw XML metrics.
  * `run_<id>.csv`: Parsed flow statistics (PDR, throughput, delay).
  * `run_<id>_trace.csv`: Per-node behavioral packet logging.
  * `run_<id>_topology.json`: Node Cartesian positions and active communication edges.
  * `run_<id>_route.tr` / `run_<id>_route_p2.tr`: Raw ASCII IPv4 packet traces.
  * `run_<id>_routing.json`: Parsed hop-by-hop forwarding path.
  * `run_<id>_energy.csv`: Initial and residual energy readings per node.
  * `run_<id>_lstm_pred.csv`: PyTorch LSTM model predictions.

---

## 14. API Documentation

The FastAPI application provides 20 structured REST endpoints:

### General & Health
* `GET /`: Returns service readiness and status message.
* `GET /api/health`: Health check endpoint returning service operational status.

### Simulation Control & Status
* `POST /api/simulation/run`: Triggers a new multi-pass MANET simulation.
  * **Request Body:**
    ```json
    {
      "nNodes": 8,
      "sourceNode": 0,
      "destinationNode": 7,
      "attackEnabled": true,
      "maliciousNodes": [2, 3],
      "seed": 42,
      "simArea": 300.0,
      "demoTopology": false
    }
    ```
  * **Response:** Returns `run_id`, `nNodes`, `status`, and `duration_seconds`.
* `GET /api/simulation/status`: Returns current execution state (`idle`, `running`, `completed`, or `failed`), run ID, and node settings.
* `GET /api/simulation/summary`: Returns summary metadata (area, mobility model, routing protocol, and flow description).
* `GET /api/simulation/metrics`: Returns array of `FlowMetrics` for the current dynamic run.

### Network Topology & Routing
* `GET /api/network/nodes`: Returns list of nodes with IP, assigned roles (`Source`, `Destination`, `Relay`), status (`normal` vs `malicious`), edges, and coordinates.
* `GET /api/routing`: Returns configured routing protocol metadata (AODV parameters and attack descriptions).
* `GET /api/routing/path`: Returns the extracted hop-by-hop forwarding route for the current run, destination reachability, and hop count.
* `GET /api/security/malicious-nodes`: Returns threat model metadata regarding the active Black Hole attack mechanism.

### Metrics & QoS Evaluation
* `GET /api/metrics`: Returns baseline FlowMonitor metrics for the clean reference network.
* `GET /api/metrics/comparison`: Returns comparative analysis between the baseline run and current run (PDR drop, throughput, mean delay, and residual energy).

### Trust & Machine Learning
* `GET /api/trust/scores`: Returns historical aggregated trust metrics from `trust_dataset.csv`.
* `GET /api/trust/prediction`: Returns offline reference predictions.
* `GET /api/trust/dynamic`: Returns dynamic trust analysis scoped to the latest simulation run, including per-node LSTM inference scores and threshold evaluations.
* `GET /api/ml/metrics`: Returns LSTM model architectural metadata (accuracy, sample count, sequence length, optimizer, loss function).
* `GET /api/prevention/summary`: Returns a summary comparing original intended route vs. recovered route, hop counts, and blocked nodes.

### Federated Learning
* `GET /api/fl/status`: Returns FL training status, number of participating clients, and completed rounds.
* `GET /api/fl/rounds`: Returns round-by-round global loss and accuracy history.
* `GET /api/fl/clients`: Returns per-client local loss and sample statistics for the latest training round.

---

## 15. Authentication and User Roles

* **Authentication:** The project is designed for academic research, lab demonstrations, and simulation analysis. It currently uses an open, single-tenant access model without user login restrictions.
* **Access Control:** All endpoints are open for local development. In production or multi-user deployment scenarios, standard JWT (OAuth2 Bearer tokens) or API key middleware can be added to the FastAPI router.

---

## 16. Build and Testing Instructions

### Frontend Build & Linting
Validate the frontend codebase using the configured scripts in `Manet_Frontend_Code/package.json`:

```bash
cd Manet_Frontend_Code

# Run Oxlint for fast code linting
npm run lint

# Build production bundle with Vite
npm run build

# Preview production build locally
npm run preview
```

### Backend Automated Test Scripts
The repository includes dedicated test scripts to validate API endpoints and simulation execution:

```powershell
cd Manet_Backend_Code
.\.venv\Scripts\Activate.ps1

# Test all standard API endpoints against a live or auto-spawned server
python test_phase3.py

# Test multi-scenario simulation runs (different node counts and attacker IDs)
python test_frontend_routes.py

# Test custom route extraction and error boundaries
python run_tests.py
```

### NS-3 Experiment Scripts
To execute batch simulations directly inside WSL:

```bash
# Full comparison experiment across attacker nodes 1 through 6
bash run_full_experiment.sh

# Attack-specific seed search
bash find_attack_seed.sh
```

---

## 17. Deployment Instructions

### Local Multi-Process Deployment
For demonstrations or local presentations, start the backend and frontend in separate background terminals or using a process supervisor such as `concurrently` or PM2.

### Production Build Deployment (Reference)
1. **Frontend:**
   ```bash
   cd Manet_Frontend_Code
   npm run build
   ```
   The generated static bundle in `dist/` can be served via Nginx, Caddy, or any static hosting service.
2. **Backend:**
   Run Uvicorn with production worker configuration:
   ```bash
   uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 2
   ```
   *Note: Because NS-3 is invoked via WSL on Windows, production deployment requiring live simulation execution must be hosted on an environment with WSL 2 or native Linux with NS-3.41 compiled.*

---

## 18. Troubleshooting and Common Errors

### 1. `NS-3 simulation timed out after 300 seconds`
* **Cause:** Large node counts ($> 20$) or complex topologies taking longer than the 5-minute timeout.
* **Fix:** Verify WSL performance. Test with 8 or 10 nodes first. Ensure WSL has sufficient CPU/RAM allocated in `.wslconfig`.

### 2. `NS-3 binary not found or WSL user error`
* **Cause:** The default execution path in `simulation_runner.py` is configured for user `kumar` at `/home/kumar/MANET/ns-3/ns-allinone-3.41/ns-3.41`.
* **Fix:** If your WSL username or path differs, update `NS3_DIR_WSL` in [simulation_runner.py](file:///c:/Users/divya/OneDrive/Desktop/Final%20year_2026/Vijay_Batch/MANET/Manet_Backend_Code/app/services/simulation_runner.py#L16).

### 3. `CORS Policy Error in Browser Console`
* **Cause:** Frontend port does not match FastAPI CORS whitelist.
* **Fix:** Ensure the frontend is running on `http://localhost:5173` or add your custom origin to `allow_origins` in [main.py](file:///c:/Users/divya/OneDrive/Desktop/Final%20year_2026/Vijay_Batch/MANET/Manet_Backend_Code/app/main.py#L18-L21).

### 4. `Another simulation is already running`
* **Cause:** A previous simulation is currently in progress or did not release `_sim_lock`.
* **Fix:** Wait for the current run to finish, or restart the FastAPI server to reset the in-memory lock.

### 5. `Route unavailable: No safe route found`
* **Cause:** Selected malicious nodes completely partition the network between source and destination.
* **Fix:** Choose intermediate relay nodes that leave at least one non-malicious path between source and destination, or increase transmission range (`simArea`).

---

## 19. Future Enhancements

* **Expanded Threat Models:** Extend simulation capabilities to model Gray Hole (selective forwarding), Sybil, Wormhole, and Flooding attacks.
* **Dynamic On-the-Fly FL:** Tightly integrate Federated Learning updates during runtime simulation epochs rather than post-run batch traces.
* **Physical Edge Testbed:** Port client agents to real embedded single-board computers (e.g. Raspberry Pi / ESP32 mesh nodes) running lightweight PyTorch Mobile or TinyML.
* **Secure Aggregation Protocols:** Implement cryptographic Secure Multiparty Computation (SMPC) or Differential Privacy (DP) on top of FedAvg to prevent model reconstruction attacks.

---

## 20. Authors, Supervision and Acknowledgments

### Project Team (Final Year B.E. Computer Science and Engineering)
* **M. Sathish Kumar** — Core Architecture, Simulation & Routing Implementation
* **M. Vijay** — Deep Learning (LSTM), Federated Learning & Analytics Pipeline
* **V. Yokesh** — Full-Stack Dashboard, Topology Visualizations & API Integration

### Project Supervisor & Guide
* **Dr. V. R. Sugumaran**, Department of Computer Science and Engineering, E.G.S. Pillay Engineering College (Autonomous), Nagapattinam.

### Institutional Affiliation
* **Department of Computer Science and Engineering**
* **E.G.S. Pillay Engineering College (Autonomous)**
* Approved by AICTE, New Delhi & Affiliated to Anna University, Chennai
* Accredited by NAAC with 'A++' Grade | NBA Accredited Programmes
* Nagapattinam, Tamil Nadu – 611 002, India

---
*Developed as part of the 2025–2026 Academic Engineering Capstone Project.*
