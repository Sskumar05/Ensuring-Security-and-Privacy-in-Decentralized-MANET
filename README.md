# Ensuring Security and Privacy in Decentralized Mobile Ad-Hoc Networks (MANETs)

[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-19.2-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.2-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-4.3-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![NS-3](https://img.shields.io/badge/NS--3-3.41-orange?style=for-the-badge&logo=cplusplus&logoColor=white)](https://www.nsnam.org/)
[![PyTorch](https://img.shields.io/badge/PyTorch-EE4C2C?style=for-the-badge&logo=pytorch&logoColor=white)](https://pytorch.org/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)

---

## Academic Information

* **Project Title:** Ensuring Security and Privacy in Decentralized Mobile Ad-Hoc Networks (MANETs)
* **Academic Year:** 2025 – 2026 (Final Year Engineering Project)
* **Batch Identifier:** Batch 27CS39 / Vijay Batch
* **Institution:** Department of Computer Science and Engineering, E.G.S. Pillay Engineering College (Autonomous), Nagapattinam, Tamil Nadu, India (Affiliated to Anna University, Chennai; Accredited by NAAC with 'A++' Grade)
* **Project Team:**
  * **M. Sathish Kumar**
  * **M. Vijay**
  * **V. Yokesh**
* **Project Supervisor / Guide:** **Dr. V. R. Sugumaran**, Department of Computer Science and Engineering

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Project Objectives](#2-project-objectives)
3. [Problem Statement](#3-problem-statement)
4. [Proposed System](#4-proposed-system)
5. [System Architecture](#5-system-architecture)
6. [Technology Stack](#6-technology-stack)
7. [Frontend Architecture and Features](#7-frontend-architecture-and-features)
8. [Backend Architecture and Features](#8-backend-architecture-and-features)
9. [NS-3 MANET Simulation Workflow](#9-ns-3-manet-simulation-workflow)
10. [LSTM-Based Trust Prediction (Model A — Authoritative)](#10-lstm-based-trust-prediction-model-a--authoritative)
11. [Federated Learning Workflow (Model B — Shadow Evaluation)](#11-federated-learning-workflow-model-b--shadow-evaluation)
12. [Malicious Node Detection](#12-malicious-node-detection)
13. [AODV Routing and Route Recovery](#13-aodv-routing-and-route-recovery)
14. [Supabase Database Architecture](#14-supabase-database-architecture)
15. [Database Tables and Responsibilities](#15-database-tables-and-responsibilities)
16. [Frontend-to-Backend-to-Database Data Flow](#16-frontend-to-backend-to-database-data-flow)
17. [API Endpoints and Descriptions](#17-api-endpoints-and-descriptions)
18. [Project Directory Structure](#18-project-directory-structure)
19. [Installation and Environment Setup](#19-installation-and-environment-setup)
20. [Backend Execution Instructions](#20-backend-execution-instructions)
21. [Frontend Execution Instructions](#21-frontend-execution-instructions)
22. [NS-3 / WSL Configuration](#22-ns-3--wsl-configuration)
23. [Database Configuration](#23-database-configuration)
24. [Simulation Execution Guide](#24-simulation-execution-guide)
25. [Testing and Validation](#25-testing-and-validation)
26. [Troubleshooting](#26-troubleshooting)
27. [Current Implementation Status](#27-current-implementation-status)
28. [Future Enhancements](#28-future-enhancements)
29. [Authors and Supervision](#29-authors-and-supervision)

---

## 1. Project Overview

Mobile Ad-Hoc Networks (MANETs) are self-configuring, infrastructure-less wireless networks where autonomous mobile nodes route packets collaboratively without fixed basestations or central coordinators. Because wireless transmissions are broadcast openly and topology changes dynamically, MANETs are inherently vulnerable to routing attacks—most prominently **Black Hole attacks** targeting the Ad hoc On-Demand Distance Vector (AODV) routing protocol. In an AODV Black Hole attack, a compromised node intercepts Route Request (RREQ) broadcasts and immediately sends a forged Route Reply (RREP) containing a fictitious maximum destination sequence number (`65535`) and minimum hop count (`1`). The source node routes traffic through the malicious node, which drops all incoming data packets instead of forwarding them.

This project delivers a complete, verified end-to-end framework integrating:
1. **Discrete-Event Simulation (NS-3.41 in WSL):** Multi-pass discrete-event network simulation modeling 802.11b ad-hoc Wi-Fi, Random Waypoint mobility, energy depletion, and Black Hole attacks.
2. **Centralized Time-Series Deep Learning (Model A — Authoritative):** PyTorch LSTM network evaluating rolling temporal packet metrics (`rx_rate`, `fw_rate`, `drop_rate`, `fw_ratio`) to generate dynamic trust scores ($[0.0, 1.0]$) and isolate attackers.
3. **Decentralized Privacy-Preserving Federated Learning (Model B — Shadow Mode):** Multi-client Federated Averaging (FedAvg) pipeline running in shadow mode to evaluate collaborative model convergence without transferring raw traffic logs.
4. **Trust-Aware AODV Route Recovery:** Real-time feedback loop feeding Model A trust predictions back into NS-3 to disable compromised physical interfaces, apply a Location-Aided Routing (LAR) request zone bounding box, and discover clean detour routes.
5. **Production Supabase PostgreSQL Persistence:** Relational database persistence across eight audited tables with Row-Level Security (RLS), tracking simulation metadata, topology coordinates, QoS metrics, trust predictions, and recovery attempts.
6. **Full-Stack Monitoring Dashboard:** Modern React 19 + TypeScript web application paired with a FastAPI backend providing real-time simulation management, node topology inspection, trust score visualization, hop-by-hop route verification, QoS metric comparison charts, and a database-backed simulation history interface.

---

## 2. Project Objectives

1. **Realistic Ad-Hoc Testbed:** Build an NS-3 (v3.41) C++ simulation environment modeling dynamic radio propagation, ad-hoc Wi-Fi (802.11b), battery dissipation, and AODV protocol manipulation under Black Hole attacks.
2. **Behavioral Trust Metric Instrumentation:** Instrument the NS-3 network layer to record per-node, per-second traffic observations (`time`, `node`, `rx`, `fw`, `drop`, `label`) without synthetic approximations.
3. **Authoritative LSTM Trust Classification (Model A):** Develop a PyTorch LSTM model trained on temporal sliding sequences to continuously predict trust scores and accurately classify malicious nodes with high detection confidence.
4. **Privacy-Preserving Federated Learning (Model B):** Build a multi-client Federated Averaging orchestrator ensuring node data locality by transmitting model parameter weights (`state_dict`) rather than raw network traces, logged in shadow mode for comparative research.
5. **Closed-Loop Route Recovery:** Integrate LSTM trust outputs into NS-3 Pass 2 execution to blacklist malicious nodes, down compromised interfaces, bound route discovery within a geographic request zone, and construct verified clean forwarding paths.
6. **Dual Persistence & Auditable History:** Persist complete simulation runs synchronously into Supabase PostgreSQL across eight relational tables while maintaining isolated dynamic file caches, surfaced in a paginated frontend history viewer.
7. **Production-Ready Dashboard:** Deliver an intuitive, responsive React 19 web dashboard enabling operators to launch simulations, inspect topology graphs, compare QoS metrics, and review historical runs.

---

## 3. Problem Statement

* **Absence of Central Authority:** Unlike wired or infrastructure-based cellular networks, MANETs lack fixed access points, firewalls, and centralized certificate authorities. Distributed routing relies on mutual node trust.
* **AODV Route Spoofing Vulnerability:** Standard AODV blindly trusts intermediate RREP packets. A malicious node can forge a sequence number of `65535`, causing source nodes to divert critical traffic into a "black hole".
* **Centralized IDS Privacy Leakage:** Conventional centralized Intrusion Detection Systems require all edge nodes to forward full packet traces to an external coordinator, exposing sensitive communication metadata and consuming substantial radio bandwidth.
* **Resource and Battery Constraints:** Mobile nodes operate on limited battery capacity. Unconstrained route discovery flooding accelerates energy exhaustion, causing network partitioning.
* **Disconnection Between ML Predictions and Simulation:** Machine learning detection is often demonstrated offline on static datasets without feeding predictions back into the routing protocol to evaluate actual path recovery.

---

## 4. Proposed System

The proposed system bridges machine learning intrusion detection and dynamic network routing through a closed-loop multi-pass architecture:

```
[ Operator Config ] -> [ FastAPI Backend ] -> [ NS-3 Pass 0: Baseline ]
                                           -> [ NS-3 Pass 1: Attack Execution ]
                                           -> [ PyTorch LSTM Model A (Authoritative) ]
                                           -> [ NS-3 Pass 2: Trust-Aware Detour ]
                                           -> [ FedAvg Model B (Shadow Mode) ]
                                           -> [ Dual Persistence (Supabase + Files) ]
                                           -> [ React 19 Web Dashboard ]
```

* **Authoritative Trust Engine (Model A):** The centralized LSTM model is authoritative for all operational decisions. Trust scores $< 0.50$ trigger node blacklisting and physical interface shutdown.
* **Shadow Federated Learning (Model B):** Operates alongside Model A in shadow mode. It evaluates privacy-preserving collaborative model convergence across decentralized partitions without altering live routing decisions.
* **AODV-LAR Route Detour:** Pass 2 applies a geographic bounding box between source and destination, suppressing broadcast storms while routing around blacklisted nodes.
* **Synchronous Supabase Persistence:** Writes simulation results directly to Supabase PostgreSQL with error-handling fallbacks (`failed_db_writes.jsonl`).

---

## 5. System Architecture

```mermaid
flowchart TD
    subgraph Frontend ["Frontend Layer (React 19 + TypeScript + Vite)"]
        UI_Dash["Dashboard / KPI Cards"]
        UI_Sim["Simulation Runner Form"]
        UI_Top["Network Topology (Interactive Graph)"]
        UI_Trust["Trust Analysis Page"]
        UI_Route["Route Recovery Minimap"]
        UI_Perf["Performance Metrics Charts"]
        UI_FL["Federated Learning Viewer"]
        UI_Hist["Simulation History (Supabase Table)"]
    end

    subgraph Backend ["Backend Layer (FastAPI REST API)"]
        API_Router["FastAPI App Router (23 REST Endpoints)"]
        SimRunner["Simulation Runner Service"]
        TrustService["Trust Service (Model A Inference)"]
        RoutingService["Routing Service (Hop Parser)"]
        ResultsService["Results Service (XML / Energy Parser)"]
        DBService["Database Service (Supabase Client)"]
    end

    subgraph SimulationEngine ["Simulation Engine (NS-3.41 in WSL 2 Ubuntu)"]
        Pass0["Pass 0: Clean Baseline Simulation (No Attack)"]
        Pass1["Pass 1: Black Hole Attack Simulation"]
        Pass2["Pass 2: Trust-Aware AODV-LAR Route Recovery"]
    end

    subgraph MLEngine ["Machine Learning Layer (PyTorch)"]
        ModelA["Model A: Centralized LSTM (AUTHORITATIVE)\n- Rolling Window Feature Extraction\n- Continuous Trust Scoring [0.0 - 1.0]\n- Feeds NS-3 Pass 2 Blacklist"]
        ModelB["Model B: Federated Learning FedAvg (SHADOW-ONLY)\n- 3 Decentralized Clients x 5 Rounds\n- Weights Averaged via FedAvg\n- Logged for Research Comparison"]
    end

    subgraph DataLayer ["Data & Storage Layer"]
        SupabaseDB[("Supabase PostgreSQL Cloud DB\n- 8 Relational Tables\n- Row-Level Security Enabled")]
        FileCache["Local Dynamic File Cache\n- current_run.json\n- XML / CSV / TR Artifacts"]
    end

    UI_Sim -->|POST /api/simulation/run| API_Router
    API_Router --> SimRunner
    SimRunner -->|wsl bash| Pass0
    Pass0 -->|baseline.xml, energy.csv| ResultsService
    SimRunner -->|wsl bash| Pass1
    Pass1 -->|trace.csv, topology.json| TrustService
    TrustService --> ModelA
    ModelA -->|lstm_pred.csv| SimRunner
    SimRunner -->|--trustFile=lstm_pred.csv| Pass2
    Pass2 -->|route_p2.tr, p2 XML| RoutingService
    SimRunner --> ModelB
    SimRunner --> DBService
    DBService -->|REST HTTPS| SupabaseDB
    ResultsService --> FileCache
    RoutingService --> FileCache

    UI_Dash & UI_Top & UI_Trust & UI_Route & UI_Perf & UI_FL & UI_Hist -->|GET /api/*| API_Router
    API_Router --> DBService
    API_Router --> FileCache
```

---

## 6. Technology Stack

### Network Simulation & System Layer
* **Network Simulator 3 (NS-3.41):** C++ discrete-event simulator running inside Windows Subsystem for Linux (WSL 2 Ubuntu).
* **Modules:** `ns3-wifi` (802.11b Ad-hoc), `ns3-mobility` (Random Waypoint), `ns3-aodv` (AODV Routing), `ns3-energy` (`BasicEnergySource`, `WifiRadioEnergyModel`), `ns3-flow-monitor`.
* **Platform:** Windows 10/11 Host with WSL 2 Ubuntu 22.04 LTS.

### Machine Learning & Artificial Intelligence
* **Framework:** PyTorch (`torch`, `torch.nn`).
* **Model A (Centralized Trust):** `CentralizedTrustLSTM` / `TrustLSTM` with sliding window length 5, 4 input features, ReLU + Dropout (0.2), Sigmoid trust output.
* **Model B (Federated Learning):** Multi-client Federated Averaging (`FedAvg`) across 3 partitions, 5 aggregation rounds.
* **Pre-processing:** Scikit-learn (`StandardScaler`), Pandas, NumPy.

### Backend Infrastructure
* **Language & Framework:** Python 3.10+, FastAPI.
* **Web Server:** Uvicorn ASGI server with hot reload.
* **Validation:** Pydantic v2 schemas and models.
* **Subprocess Management:** Inter-process WSL invocation with concurrency locking (`_sim_lock`).

### Database & Persistence
* **Platform:** Supabase Cloud PostgreSQL (Project Ref: `thasamhcmtmurzumyail`).
* **Protocol:** PostgREST direct REST API client with retry and queue fallback.
* **Security:** Row-Level Security (RLS) policies restricted to the backend service role.

### Frontend Application
* **Framework:** React 19 (`react`, `react-dom`).
* **Language:** TypeScript 5.0+.
* **Build System:** Vite 8.2 with Rolldown bundler.
* **Routing:** React Router DOM v7.
* **Styling:** Tailwind CSS 4 with custom dark navy branding (`#171B38`).
* **Data Visualization:** Recharts (Area, Bar, and Line charts), Lucide React icons.

---

## 7. Frontend Architecture and Features

The frontend is a single-page application built with React 19, TypeScript, and Vite, featuring a responsive dark navy sidebar navigation layout (`#171B38`):

### Views and Navigation Routes

| Route | Component | Key Capabilities |
|---|---|---|
| `/` | `Dashboard.tsx` | High-level KPI cards, packet delivery ratios, network health score, quick action cards. |
| `/simulation` | `Simulation.tsx` | Simulation parameter configuration form (node counts, attackers, source/destination, area, seed) with live progress polling. |
| `/network` | `NetworkTopology.tsx` | Interactive 2D coordinate network topology mapping nodes, communication links, node roles, and attacker indicators. |
| `/trust-analysis` | `TrustAnalysis.tsx` | Per-node LSTM predicted trust scores, threshold classifications, feature inspection (`rx`, `fw`, `drop`, `ratio`), and ground-truth validation. |
| `/route-recovery` | `RouteRecovery.tsx` | Hop-by-hop route visualization comparing the compromised attack path against the verified recovered detour path. |
| `/performance` | `PerformanceMetrics.tsx` | Side-by-side QoS metrics tables and charts comparing Baseline, Attack, and Recovered states (PDR, Throughput, Delay, Energy). |
| `/federated-learning`| `FederatedLearning.tsx` | Multi-round Federated Learning convergence viewer showing global/client loss, accuracy trends, and sample distributions. |
| `/history` | `SimulationHistory.tsx` | Database-backed history viewer querying Supabase `simulation_runs`, with search, status filters, pagination, and run inspection modal. |

---

## 8. Backend Architecture and Features

Located in `Manet_Backend_Code/`, the FastAPI backend acts as the central coordinator between the browser, WSL NS-3 simulation, PyTorch ML models, and Supabase:

### Core Backend Service Modules

* **`simulation_runner.py`:** Controls multi-pass execution (Pass 0 $\to$ Pass 1 $\to$ LSTM Inference $\to$ Pass 2 $\to$ FL FedAvg), acquires in-memory concurrency locks (`_sim_lock`), monitors timeouts, and invokes parsers.
* **`trust_service.py`:** Reads `trace.csv`, prepares sliding-window feature matrices, triggers `predict_trust.py`, and returns per-node trust analyses and classifications.
* **`routing_service.py`:** Parses raw ASCII IPv4 traces (`.tr`), reconstructs hop-by-hop forwarding paths, and asserts safety invariants.
* **`results_service.py`:** Translates FlowMonitor XML metrics and energy consumption readings into structured Python dictionaries.
* **`database_service.py`:** Synchronous PostgREST client for Supabase PostgreSQL. Implements automatic schema mapping, batch insertion, conflict resolution, retry with backoff, and local error queuing (`failed_db_writes.jsonl`).

---

## 9. NS-3 MANET Simulation Workflow

```mermaid
flowchart LR
    Start([Launch Simulation]) --> P0[Pass 0: Baseline]
    P0 -->|Clean AODV| P0_Out[baseline.xml\nenergy.csv]
    P0_Out --> P1[Pass 1: Attack]
    P1 -->|Black Hole Active| P1_Out[attack.xml\ntrace.csv\ntopology.json]
    P1_Out --> ML[PyTorch Model A]
    ML -->|lstm_pred.csv| P2[Pass 2: Recovery]
    P2 -->|AODV-LAR Detour| P2_Out[route_p2.tr\nrecovered.xml]
    P2_Out --> Done([Results Parsed & Persisted])
```

### Multi-Pass Execution Details
1. **Pass 0 (Baseline Reference):** NS-3 executes clean AODV routing without malicious nodes. Generates reference QoS flow statistics (`baseline.xml`) and initial/residual energy logs (`energy.csv`).
2. **Pass 1 (Black Hole Attack):** Designated attacker nodes forge RREP packets with sequence number `65535` and drop all incoming data packets. Generates `trace.csv` (per-node packet activity) and `topology.json`.
3. **Model A Evaluation:** Python invokes `predict_trust.py` over `trace.csv`, computing rolling features and outputting continuous trust scores into `lstm_pred.csv`.
4. **Pass 2 (Trust-Aware Route Recovery):** NS-3 re-executes with `--trustFile=lstm_pred.csv`. Nodes with trust $< 0.50$ have physical wireless interfaces disabled. LAR bounding box request filtering discovers clean alternative paths, producing `route_p2.tr`.

---

## 10. LSTM-Based Trust Prediction (Model A — Authoritative)

Model A is the **authoritative** trust decision engine. It evaluates temporal traffic patterns using sliding windows:

* **Architecture:** `CentralizedTrustLSTM` (Input Layer: 4 features $\to$ LSTM Hidden Layer: 32 units $\to$ Dropout: 0.2 $\to$ Fully Connected Layer $\to$ Sigmoid Activation).
* **Input Features:**
  1. `rx_rate`: Packets received per second.
  2. `fw_rate`: Packets forwarded per second.
  3. `drop_rate`: Packets dropped per second.
  4. `fw_ratio`: Forwarding ratio $\frac{\text{fw}}{\text{rx} + \epsilon}$.
* **Sequence Length:** 5-second historical sliding window.
* **Decision Threshold:** Continuous trust score $\in [0.0, 1.0]$. Nodes scoring $< 0.50$ are classified as malicious and blacklisted.

```
Feature Sequence [t-4 ... t] -> LSTM (32 units) -> Linear -> Sigmoid -> Trust Score (0.0 - 1.0)
```

---

## 11. Federated Learning Workflow (Model B — Shadow Evaluation)

Model B implements privacy-preserving **Federated Averaging (FedAvg)** operating in **shadow mode**:

```mermaid
flowchart TD
    Coordinator[FL Server Orchestrator] -->|Dispatch Global Weights| C1[Client 1 Partition]
    Coordinator -->|Dispatch Global Weights| C2[Client 2 Partition]
    Coordinator -->|Dispatch Global Weights| C3[Client 3 Partition]
    C1 -->|Local Training on trace.csv| W1[Model Weights 1]
    C2 -->|Local Training on trace.csv| W2[Model Weights 2]
    C3 -->|Local Training on trace.csv| W3[Model Weights 3]
    W1 & W2 & W3 -->|state_dict Upload| FedAvg[Federated Averaging Aggregator]
    FedAvg -->|Updated Global Model| Global[federated_global_model.pth]
    Global -->|Round Metrics| Supabase[Supabase DB / fl_metrics.json]
```

* **Strict Shadow Mode:** Model B does **not** make authoritative routing or blacklisting decisions; Model A remains solely authoritative. Model B provides research validation for decentralized training.
* **Decentralized Partitions:** 3 virtual clients receive local subsets of node traffic logs.
* **Aggregation:** Runs for 5 rounds using FedAvg:
  $$w_{t+1} = \sum_{k=1}^{K} \frac{n_k}{n} w_{t+1}^k$$
* **Zero Trace Leakage:** Only PyTorch model parameter weights (`state_dict`) are exchanged; raw packet logs remain local.

---

## 12. Malicious Node Detection

```mermaid
flowchart TD
    Trace[NS-3 trace.csv] --> Window[Sliding Window Engine]
    Window --> ModelA[PyTorch Model A Inference]
    ModelA --> Score[Predicted Trust Score]
    Score --> Decision{Trust Score < 0.50?}
    Decision -->|Yes| Malicious[Classified Malicious\n- Added to Blacklist\n- Interface Set Down in NS-3]
    Decision -->|No| Normal[Classified Normal\n- Eligible for Routing]
    Malicious & Normal --> DB[(Logged to malicious_detections Table)]
```

* **Evaluation Metrics:** Evaluated against ground-truth attacker IDs injected in Pass 1.
* **Recorded Columns:** `detection_result` (`TRUE_POSITIVE`, `TRUE_NEGATIVE`, `FALSE_POSITIVE`, `FALSE_NEGATIVE`), `detection_confidence`, `avg_trust_score`, and `min_trust_score`.

---

## 13. AODV Routing and Route Recovery

### Hop-by-Hop Physical Route Extraction
Rather than estimating theoretical routes from routing tables, the system extracts the true physical packet path directly from NS-3 ASCII trace files (`.tr`) by parsing transmission `Tx(1)` and reception `Rx(1)` events on wireless device interfaces.

### Safety and Recovery Invariants
Every recovered route is validated against strict invariants:
1. **Source/Destination Continuity:** First hop must equal `sourceNode`; last hop must equal `destinationNode`.
2. **Path Length:** Route must contain $\ge 2$ nodes.
3. **Attacker Isolation:** $\text{RecoveredRoute} \cap \text{MaliciousNodes} = \emptyset$.
4. **Geographic Request Zone (LAR Filter):** RREQ broadcasts are restricted within a rectangular bounding box around source and destination coordinates to prevent broadcast flooding.

---

## 14. Supabase Database Architecture

The persistence architecture connects the FastAPI backend to a managed **Supabase PostgreSQL** cloud instance (`thasamhcmtmurzumyail`):

* **Direct PostgREST REST Client:** Communicates over HTTPS without requiring persistent direct TCP pool connections.
* **Row-Level Security (RLS):** All 8 tables have RLS enabled, restricted to the backend `service_role` key.
* **Queue Fallback Mechanism:** If the database is unreachable or a write fails, records are serialized into `failed_db_writes.jsonl` for replay.
* **Strict Cascade Deletes:** Child tables define `ON DELETE CASCADE` referencing `simulation_runs(run_id)`.

---

## 15. Database Tables and Responsibilities

The production schema defines eight relational tables in `public`:

| # | Table Name | Primary Key | Foreign Keys / Constraints | Responsibilities |
|---|---|---|---|---|
| 1 | `simulation_runs` | `run_id` (VARCHAR) | `status`, `num_nodes`, `attack_enabled`, `attacker_nodes` | Master run record storing parameters, area, mobility, and duration. |
| 2 | `network_nodes` | `id` (BIGSERIAL) | `run_id` $\to$ `simulation_runs`, `UNIQUE(run_id, node_id)` | Node coordinates ($x, y$), IP, role, initial/residual energy, and packet stats. |
| 3 | `trust_predictions` | `id` (BIGSERIAL) | `run_id` $\to$ `simulation_runs`, `UNIQUE(run_id, node_id, time_sec, model_name, is_authoritative)` | Time-step trust score predictions, attack probability, and features. |
| 4 | `malicious_detections` | `id` (BIGSERIAL) | `run_id` $\to$ `simulation_runs`, `UNIQUE(run_id, node_id, model_name, is_authoritative)` | Classification outcomes (`TRUE_POSITIVE`), confidence, and blacklist status. |
| 5 | `simulation_metrics` | `id` (BIGSERIAL) | `run_id` $\to$ `simulation_runs`, `UNIQUE(run_id, scenario_type, flow_id)` | Flow-level QoS: PDR (%), throughput (kbps), mean delay (ms), packet counts. |
| 6 | `route_recovery` | `id` (BIGSERIAL) | `run_id` $\to$ `simulation_runs`, `UNIQUE(run_id, recovery_attempt, recovery_phase, model_name)` | Hop-by-hop JSON paths: original vs. recovered route, hop counts, avoided attackers. |
| 7 | `federated_learning_metrics` | `id` (BIGSERIAL) | `run_id` $\to$ `simulation_runs`, `UNIQUE(run_id, round_number, client_id)` | FL round loss, accuracy, precision, recall, F1, client ID (-1 = Global). |
| 8 | `model_performance` | `id` (BIGSERIAL) | `run_id` $\to$ `simulation_runs`, `UNIQUE(run_id, model_name, evaluation_dataset_id, is_authoritative)` | Offline benchmark evaluation comparisons (reserved for benchmark datasets). |

---

## 16. Frontend-to-Backend-to-Database Data Flow

```mermaid
sequenceDiagram
    autonumber
    actor Operator
    participant UI as React 19 Frontend
    participant API as FastAPI Backend
    participant Sim as NS-3 (WSL 2)
    participant ML as PyTorch Model A
    participant DB as Supabase PostgreSQL

    Operator->>UI: Configure parameters & click "Run Simulation"
    UI->>API: POST /api/simulation/run {nNodes, maliciousNodes, ...}
    API-->>UI: 200 OK {status: "running", run_id: "..."}

    rect rgb(23, 27, 56)
        Note over API,Sim: Multi-Pass Simulation Execution
        API->>Sim: Pass 0 (Baseline clean AODV)
        Sim-->>API: baseline.xml, energy.csv
        API->>Sim: Pass 1 (Black Hole attack injected)
        Sim-->>API: attack.xml, trace.csv, topology.json
        API->>ML: Evaluate trace.csv with Model A LSTM
        ML-->>API: Generate lstm_pred.csv (trust scores)
        API->>Sim: Pass 2 (--trustFile=lstm_pred.csv)
        Sim-->>API: route_p2.tr, recovered.xml
    end

    rect rgb(15, 23, 42)
        Note over API,DB: Synchronous Database Persistence
        API->>DB: INSERT simulation_runs (Master run record)
        API->>DB: INSERT network_nodes (Node coords, energy)
        API->>DB: INSERT simulation_metrics (Flow QoS metrics)
        API->>DB: INSERT trust_predictions (LSTM predictions)
        API->>DB: INSERT malicious_detections (Classifications)
        API->>DB: INSERT route_recovery (Hop-by-hop paths)
        API->>DB: INSERT federated_learning_metrics (FL rounds)
        DB-->>API: Records persisted successfully
    end

    loop Status Polling
        UI->>API: GET /api/simulation/status
        API-->>UI: {status: "completed", run_id: "..."}
    end

    Operator->>UI: Inspect Dashboard / History
    UI->>API: GET /api/history (Query past runs from DB)
    API->>DB: SELECT * FROM simulation_runs ORDER BY created_at DESC
    DB-->>API: Return runs array
    API-->>UI: Render paginated simulation history
```

---

## 17. API Endpoints and Descriptions

The FastAPI application provides 23 structured REST endpoints:

### System & Health
* `GET /`: Returns service name, running state, and status.
* `GET /api/health`: Health-check endpoint verifying backend uptime.

### Simulation Control & Status
* `POST /api/simulation/run`: Triggers a new multi-pass simulation run.
  * **Request Body:** `{ nNodes: int, sourceNode: int, destinationNode: int, attackEnabled: bool, maliciousNodes: int[], simArea: float, seed: int }`
  * **Response:** `{ run_id: str, status: "running" | "completed", duration_seconds: float }`
* `GET /api/simulation/status`: Returns current runner status (`idle`, `running`, `completed`, `failed`), active run ID, and node settings.
* `GET /api/simulation/summary`: Returns simulation area, mobility model, routing protocol, and traffic description.
* `GET /api/simulation/metrics`: Returns array of `FlowMetrics` for the current dynamic run.

### Network Topology & Routing
* `GET /api/network/nodes`: Returns array of nodes with IPs, roles (`Source`, `Destination`, `Relay`), coordinates ($x, y$), energy, and link edges.
* `GET /api/security/malicious-nodes`: Returns threat model metadata regarding the active Black Hole attack mechanism.
* `GET /api/routing`: Returns configured routing protocol metadata (AODV parameters and attack descriptions).
* `GET /api/routing/path`: Returns extracted hop-by-hop forwarding route, destination reachability, and hop count.
* `GET /api/prevention/summary`: Returns side-by-side comparison of original intended route vs. recovered detour route.

### Metrics & QoS Evaluation
* `GET /api/metrics`: Returns baseline FlowMonitor metrics for the clean reference network.
* `GET /api/metrics/comparison`: Returns comparative analysis between baseline and current run (PDR drop, throughput, mean delay, and residual energy).

### Trust & Machine Learning (Model A)
* `GET /api/trust/scores`: Returns historical aggregated trust metrics from `trust_dataset.csv`.
* `GET /api/trust/prediction`: Returns reference offline predictions.
* `GET /api/trust/dynamic`: Returns dynamic trust analysis scoped to the latest simulation run, including per-node LSTM inference scores and threshold classifications.
* `GET /api/ml/metrics`: Returns LSTM model architectural metadata (accuracy, sample count, sequence length, optimizer, loss function).

### Federated Learning (Model B)
* `GET /api/fl/status`: Returns FL training status, participating client count, and completed rounds.
* `GET /api/fl/rounds`: Returns round-by-round global loss and accuracy progression.
* `GET /api/fl/clients`: Returns per-client local loss, sample counts, and weights for the latest training round.

### Simulation History (Database Visibility)
* `GET /api/history`: Returns paginated, searchable simulation runs directly from Supabase `simulation_runs` (`limit`, `offset`, `search`, `status`, `nodes`).
* `GET /api/history/{run_id}`: Returns complete multi-table record bundle for a specific `run_id` from Supabase (nodes, flows, trust, malicious detections, route recovery, FL).
* `GET /api/history/{run_id}/trust`: Returns paginated trust prediction records for a specific historical simulation run (`limit`, `offset`, `node_id`).

---

## 18. Project Directory Structure

```text
MANET/
├── .gitignore                           # Git ignore rules (protects .env, node_modules, trace files)
├── README.md                            # Authoritative comprehensive technical documentation
├── MANET_END_TO_END_WORKING_DOCUMENTATION.md # In-depth technical architecture and audit logs
├── build.sh                             # WSL NS-3 build shell script
├── build_ns3.bat                        # Windows batch script compiling NS-3 in WSL
├── find_attack_seed.sh                  # Shell script finding deterministic attacker RNG seeds
├── run_attacks.sh                       # Batch script executing attacks across nodes 1-6
├── run_full_experiment.sh               # Full-cycle experimental evaluation runner
├── run_trust_experiment.sh              # Trust-aware experiment automation script
├── run_final_experiment.sh              # Final evaluation runner
│
├── Manet_Backend_Code/                  # FastAPI Backend & Orchestration Service
│   ├── .env.example                     # Sanitized environment configuration template
│   ├── requirements.txt                 # Backend Python package dependencies
│   ├── lstm_trust_model.pth             # Trained PyTorch LSTM trust model weights
│   ├── lstm_scaler.pkl                  # Feature scaling pickle for LSTM inputs
│   ├── lstm_metrics.json                # Pre-evaluated LSTM accuracy and loss benchmarks
│   ├── trust_dataset.csv                # Baseline node behavior dataset for model training
│   │
│   ├── app/
│   │   ├── main.py                      # FastAPI REST application routes and CORS configuration
│   │   ├── models/                      # Pydantic schemas and data transfer objects
│   │   └── services/
│   │       ├── simulation_runner.py     # Multi-pass WSL execution and concurrency locks
│   │       ├── trust_service.py         # Dynamic trust analysis and LSTM inference integration
│   │       ├── routing_service.py       # Hop-by-hop route validation and enrichment
│   │       ├── results_service.py       # FlowMonitor XML and energy CSV parsing
│   │       ├── database_service.py      # Supabase PostgreSQL PostgREST client & persistence
│   │       └── artifact_readiness.py    # Readiness verification for simulation artifacts
│   │
│   ├── database/
│   │   ├── supabase_schema.sql          # Audited PostgreSQL schema with RLS and constraints
│   │   └── migrate_historical_data.py   # Historical simulation artifact migration script
│   │
│   ├── simulation/
│   │   ├── basic_manet_simulation.cc    # Primary NS-3 C++ simulation source code
│   │   ├── parse_results.py             # Converts NS-3 FlowMonitor XML into structured CSV
│   │   ├── parse_route.py               # Extracts real hop-by-hop paths from NS-3 ASCII traces
│   │   ├── find_seed.py                 # Utility identifying reliable random seeds
│   │   └── results/
│   │       ├── results.csv              # Baseline FlowMonitor metrics
│   │       └── dynamic/                 # Per-run outputs (current_run.json, XML, CSV, TR)
│   │
│   ├── federated_learning/
│   │   ├── fl_server.py                 # Multi-client Federated Averaging (FedAvg) orchestrator
│   │   ├── fl_metrics.json              # Recorded round-by-round FL loss and accuracy metrics
│   │   └── federated_global_model.pth   # Global aggregated model weights from FL rounds
│   │
│   └── tests/
│       └── test_e2e_write_correction.py # End-to-end database persistence verification suite
│
└── Manet_Frontend_Code/                 # React 19 + TypeScript Web Application
    ├── package.json                     # Frontend scripts and dependencies
    ├── vite.config.js                   # Vite configuration
    ├── tsconfig.json                    # TypeScript compiler configuration
    ├── index.html                       # HTML entry point
    │
    ├── public/
    │   └── assets/
    │       └── manet-logo.png           # Transparent MANET brand logo (Shield + White Typography)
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
            ├── FederatedLearning.tsx    # Privacy-preserving federated learning dashboard
            └── SimulationHistory.tsx    # Database-backed simulation history inspection page
```

---

## 19. Installation and Environment Setup

### Prerequisites
* **Operating System:** Windows 10/11 (64-bit) with **Windows Subsystem for Linux (WSL 2)** enabled.
* **WSL Distribution:** Ubuntu 22.04 LTS.
* **Python:** Python 3.10+ installed on Windows.
* **Node.js & npm:** Node.js v18.0.0+ (Node 20+ LTS recommended) and npm v9.0.0+.
* **C++ Build Environment (WSL):** `g++`, `cmake`, `ninja-build` or `make`.
* **Network Simulator 3:** NS-3.41 built in WSL.

---

## 20. Backend Execution Instructions

1. Open PowerShell and navigate to the backend folder:
   ```powershell
   cd Manet_Backend_Code
   ```

2. Create and activate a Python virtual environment:
   ```powershell
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   ```

3. Upgrade pip and install package dependencies:
   ```powershell
   pip install --upgrade pip
   pip install -r requirements.txt
   ```

4. Configure environment variables in `Manet_Backend_Code/.env`:
   ```bash
   SUPABASE_URL="https://your-project-ref.supabase.co"
   SUPABASE_KEY="your-anon-key"
   SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
   ACTIVE_TRUST_MODEL="centralized"
   ```

5. Launch the FastAPI server:
   ```powershell
   python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
   ```
   * Interactive API Documentation (Swagger UI): `http://127.0.0.1:8000/docs`
   * API Root: `http://127.0.0.1:8000/`

---

## 21. Frontend Execution Instructions

1. Open a second terminal and navigate to the frontend folder:
   ```bash
   cd Manet_Frontend_Code
   ```

2. Install Node dependencies:
   ```bash
   npm install
   ```

3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   * Web Application: `http://localhost:5173`

4. Production Build Verification:
   ```bash
   npm run build
   ```

---

## 22. NS-3 / WSL Configuration

1. Launch WSL Ubuntu:
   ```bash
   wsl -d Ubuntu
   ```

2. Verify or navigate to the NS-3 directory:
   ```bash
   cd /home/kumar/MANET/ns-3/ns-allinone-3.41/ns-3.41
   ```

3. Compile NS-3:
   ```bash
   ./ns3 build
   exit
   ```

4. **WSL Path Mapping:**
   If your WSL username or NS-3 directory differs from `/home/kumar/...`, update the `NS3_DIR_WSL` variable in [`Manet_Backend_Code/app/services/simulation_runner.py`](file:///c:/Users/divya/OneDrive/Desktop/Final%20year_2026/Vijay_Batch/MANET/Manet_Backend_Code/app/services/simulation_runner.py#L16).

---

## 23. Database Configuration

1. **Schema Initialization:**
   Execute [`Manet_Backend_Code/database/supabase_schema.sql`](file:///c:/Users/divya/OneDrive/Desktop/Final%20year_2026/Vijay_Batch/MANET/Manet_Backend_Code/database/supabase_schema.sql) in the Supabase SQL Editor to create all 8 tables, indexes, unique constraints, and Row-Level Security policies.

2. **Backend Authentication:**
   Ensure `SUPABASE_SERVICE_ROLE_KEY` is specified in `Manet_Backend_Code/.env`. The service-role key is required to bypass RLS policies during automated persistence.

---

## 24. Simulation Execution Guide

1. Open your browser to `http://localhost:5173`.
2. Click **Simulation** in the sidebar.
3. Configure your experimental parameters:
   * **Node Count:** `8` or `10`
   * **Source Node:** `0`
   * **Destination Node:** `7` (for 8 nodes) or `9` (for 10 nodes)
   * **Attack Enabled:** Checked (`true`)
   * **Malicious Nodes:** `2,3` or `1,3`
   * **Area:** `300` meters
4. Click **Run Simulation**.
5. The frontend polls `/api/simulation/status`. On completion, navigate through:
   * **Dashboard:** Review overall PDR, throughput, and system status.
   * **Network Topology:** Visualize node coordinates, wireless links, and attacker nodes.
   * **Trust Analysis:** Inspect per-node LSTM trust scores and classifications.
   * **Route Recovery:** Compare compromised original vs. recovered detour hops.
   * **Performance Metrics:** Review PDR, latency, throughput, and residual energy.
   * **Federated Learning:** Inspect shadow FL rounds and client convergence curves.
   * **Simulation History:** Confirm that the run has persisted to the database.

---

## 25. Testing and Validation

### Frontend Verification
```bash
cd Manet_Frontend_Code
npm run build
```

### Backend Automated Test Suites
```powershell
cd Manet_Backend_Code
.\.venv\Scripts\Activate.ps1

.\.venv\Scripts\python.exe -m pip install pandas

# Test API endpoints against live/mock simulation state
python -m unittest tests/test_e2e_write_correction.py
```

### NS-3 Attacker Seed Verification
```bash
wsl -d Ubuntu -u kumar -- bash /mnt/c/Users/divya/OneDrive/Desktop/Final\ year_2026/Vijay_Batch/MANET/find_attack_seed.sh
```

---

## 26. Troubleshooting

1. **`NS-3 simulation timed out after 300 seconds`**
   * *Cause:* High node counts ($> 20$) or complex topologies exceeding 5 minutes.
   * *Fix:* Test with 8 or 10 nodes first. Allocate additional memory/CPU in `.wslconfig`.

2. **`NS-3 binary not found or WSL user error`**
   * *Cause:* WSL user path mismatch.
   * *Fix:* Update `NS3_DIR_WSL` in `simulation_runner.py` to point to your Ubuntu user directory.

3. **`CORS Policy Error in Browser Console`**
   * *Cause:* Frontend origin port mismatch.
   * *Fix:* Ensure the frontend runs on port `5173` or add custom origins to `CORSMiddleware` in `main.py`.

4. **`Another simulation is already running`**
   * *Cause:* An existing simulation holds the `_sim_lock`.
   * *Fix:* Wait for completion or restart the FastAPI server process to reset in-memory locks.

5. **`Route unavailable: No safe route found`**
   * *Cause:* Injected malicious nodes completely disconnect source and destination.
   * *Fix:* Choose intermediate nodes that leave at least one non-malicious path, or increase `simArea`.

6. **`Database write failed / queued`**
   * *Cause:* Network disconnection to Supabase.
   * *Fix:* Check internet connection. Failed writes are safely serialized to `failed_db_writes.jsonl` without halting simulation execution.

---

## 27. Current Implementation Status

| Feature / Component | Status | Operational Role | Notes |
|---|---|---|---|
| **NS-3 Multi-Pass Simulation** | **Implemented & Operational** | Core Network Testbed | Runs Passes 0, 1, and 2 in WSL Ubuntu 22.04 |
| **Model A (Centralized LSTM)** | **Implemented & Operational** | **AUTHORITATIVE** | Sliding window length 5; feeds blacklist to NS-3 Pass 2 |
| **Model B (Federated Learning)**| **Implemented & Operational** | **SHADOW-ONLY** | 3 clients x 5 rounds FedAvg; logged for comparison |
| **AODV Route Recovery** | **Implemented & Operational** | Active Mitigation | LAR request zone filter; physical hop parsing from `.tr` |
| **Supabase PostgreSQL DB** | **Implemented & Operational** | Cloud Data Persistence | 8 tables with RLS and cascade constraints |
| **FastAPI REST Service** | **Implemented & Operational** | Application Coordinator| 23 REST endpoints with CORS and concurrency control |
| **React 19 Web Dashboard** | **Implemented & Operational** | Operator Interface | 8 views with dark navy styling (`#171B38`) |
| **Simulation History Page** | **Implemented & Operational** | Database Inspection | Live queries to Supabase `simulation_runs` with filters |
| **Model Performance Table** | **Implemented (Offline-Only)** | Research Benchmarking | Reserved for offline benchmark dataset evaluations |

---

## 28. Future Enhancements

* **Expanded Attack Vectors:** Implement Gray Hole (selective forwarding), Sybil, Wormhole, and RREQ Flooding attacks in NS-3 C++.
* **Dynamic Runtime FL Epochs:** Interleave Federated Learning weight updates dynamically between NS-3 mobility epochs.
* **Physical Hardware Mesh Testbed:** Port client agents to real single-board computers (Raspberry Pi / ESP32 mesh nodes) using TinyML or PyTorch Mobile.
* **Cryptographic Privacy Guarantees:** Implement Differential Privacy (DP) noise injection or Secure Multiparty Computation (SMPC) over FedAvg parameter aggregation.

---

## 29. Authors and Supervision

### Project Team (Final Year B.E. Computer Science and Engineering)
* **M. Sathish Kumar** — Network Architecture, NS-3 C++ Simulation & AODV Routing Implementation
* **M. Vijay** — Deep Learning (Model A LSTM), Federated Learning Pipeline (Model B) & Analytics Engine
* **V. Yokesh** — Full-Stack Dashboard, Topology Visualizations, Supabase Integration & REST APIs

### Project Supervisor & Guide
* **Dr. V. R. Sugumaran**, Department of Computer Science and Engineering, E.G.S. Pillay Engineering College (Autonomous), Nagapattinam.

### Institutional Affiliation
* **Department of Computer Science and Engineering**
* **E.G.S. Pillay Engineering College (Autonomous)**
* Approved by AICTE, New Delhi & Affiliated to Anna University, Chennai
* Accredited by NAAC with 'A++' Grade | NBA Accredited Programmes
* Nagapattinam, Tamil Nadu – 611 002, India
