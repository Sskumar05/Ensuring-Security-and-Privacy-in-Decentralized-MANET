# Ensuring Security and Privacy in Decentralized MANETs
### Frontend-Only Demo (Dummy Data) — Project Structure

**Batch No:** 27CS39 | EGS Pillay Engineering College, Dept. of CSE
**Team:** M.Sathish Kumar, M.Vijay, V.Yokesh | **Guide:** Dr. V.R. Sugumaran

---

## 1. Goal of This Phase

Backend (LSTM, Federated Learning, NS2/NS3 simulation) **illama**, ippo oru **frontend dashboard** mattum build pannurom — dummy/mock data vechi UI screens ready pannurathukku. Later backend ready aana, indha same UI-la real API call maathi connect pannalam.

**Tech stack (recommended):** React.js + Recharts/Chart.js + Tailwind CSS (dummy JSON data files, no backend server needed for now)

---

## 2. Folder Structure

```
manet-dashboard-frontend/
│
├── README.md
├── package.json
├── .gitignore
├── vite.config.js                     # or CRA config
│
├── public/
│   ├── index.html
│   └── assets/
│       └── network-icon.svg
│
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── index.css
│   │
│   ├── data/                          # 🔹 DUMMY DATA (JSON mock files)
│   │   ├── nodes.json                 # Sample MANET nodes (id, x, y, energy, status)
│   │   ├── trustScores.json           # Dummy trust scores per node over time
│   │   ├── maliciousNodes.json        # Which nodes are flagged black-hole/gray-hole
│   │   ├── routingPaths.json          # Sample selected routes between nodes
│   │   ├── performanceMetrics.json    # PDR, delay, throughput, energy (dummy series)
│   │   └── flTrainingRounds.json      # Dummy federated learning round logs
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── PageWrapper.jsx
│   │   │
│   │   ├── network/
│   │   │   ├── NetworkTopologyView.jsx   # Visual graph of nodes + links
│   │   │   ├── NodeCard.jsx              # Single node info card
│   │   │   └── MaliciousNodeBadge.jsx    # Red flag badge for malicious nodes
│   │   │
│   │   ├── trust/
│   │   │   ├── TrustScoreTable.jsx
│   │   │   └── TrustScoreChart.jsx       # Line chart: trust score over time
│   │   │
│   │   ├── routing/
│   │   │   ├── RoutePathViewer.jsx       # Shows selected trust-aware path
│   │   │   └── RouteComparisonTable.jsx  # Trust-aware vs traditional routing
│   │   │
│   │   ├── federated/
│   │   │   └── FLTrainingProgress.jsx    # Dummy progress bar per round
│   │   │
│   │   ├── metrics/
│   │   │   ├── PDRChart.jsx
│   │   │   ├── DelayChart.jsx
│   │   │   ├── ThroughputChart.jsx
│   │   │   └── EnergyChart.jsx
│   │   │
│   │   └── common/
│   │       ├── StatCard.jsx
│   │       ├── Loader.jsx
│   │       └── EmptyState.jsx
│   │
│   ├── pages/
│   │   ├── Dashboard.jsx              # Overview: stat cards + summary charts
│   │   ├── NetworkTopology.jsx        # Full network graph page
│   │   ├── TrustAnalysis.jsx          # Trust score table + chart page
│   │   ├── RoutingSimulation.jsx      # Route selection demo page
│   │   ├── FederatedLearning.jsx      # FL training rounds demo page
│   │   └── PerformanceMetrics.jsx     # PDR/delay/throughput/energy page
│   │
│   ├── services/
│   │   └── mockDataService.js         # Functions that "fetch" dummy JSON
│   │                                   # (later: swap with real axios API calls)
│   │
│   ├── hooks/
│   │   └── useMockData.js             # Custom hook to load dummy data with fake delay
│   │
│   ├── utils/
│   │   ├── constants.js
│   │   └── formatters.js
│   │
│   └── router/
│       └── AppRoutes.jsx
│
└── docs/
    └── FRONTEND_STRUCTURE.md
```

---

## 3. Pages / Screens Plan

| Page | What it Shows (dummy data) |
|---|---|
| **Dashboard** | Total nodes, active nodes, malicious nodes detected, avg trust score, quick PDR summary |
| **Network Topology** | Graph view of nodes + links, malicious nodes highlighted in red |
| **Trust Analysis** | Table + line chart of trust scores per node over simulated time steps |
| **Routing Simulation** | Source → destination path selection demo, trust-aware vs traditional comparison |
| **Federated Learning** | Dummy training rounds, accuracy/loss progress bars per round |
| **Performance Metrics** | Charts for PDR, delay, throughput, energy consumption (with/without attack toggle) |

---

## 4. Sample Dummy Data Shape

**`nodes.json`**
```json
[
  { "id": "N1", "x": 120, "y": 80, "energy": 78, "status": "active", "trustScore": 0.91 },
  { "id": "N2", "x": 240, "y": 150, "energy": 45, "status": "active", "trustScore": 0.32 },
  { "id": "N3", "x": 300, "y": 60, "energy": 88, "status": "malicious", "trustScore": 0.12 }
]
```

**`performanceMetrics.json`**
```json
{
  "withAttack": { "pdr": [92, 85, 74, 60, 55], "delay": [12, 18, 25, 31, 38] },
  "withTrustRouting": { "pdr": [95, 93, 91, 89, 90], "delay": [10, 11, 13, 14, 13] },
  "timeSteps": [0, 10, 20, 30, 40]
}
```

**`flTrainingRounds.json`**
```json
[
  { "round": 1, "accuracy": 0.61, "loss": 0.72 },
  { "round": 2, "accuracy": 0.74, "loss": 0.51 },
  { "round": 3, "accuracy": 0.86, "loss": 0.29 }
]
```

---

## 5. Development Flow (Frontend-First)

1. Scaffold project (`Vite + React + Tailwind`), set up routing (`react-router-dom`).
2. Create all dummy JSON files in `src/data/`.
3. Build `mockDataService.js` — simple functions returning the JSON (simulate `setTimeout` delay like a real API).
4. Build layout (`Sidebar`, `Navbar`) and page shells.
5. Build charts/tables one page at a time using dummy data (Dashboard → Network Topology → Trust Analysis → Routing → FL → Metrics).
6. Polish UI (loading states, empty states, malicious-node highlighting).
7. **Later:** replace `mockDataService.js` calls with real backend API endpoints once LSTM/FL/simulation backend is ready — no need to touch components.

---

## 6. package.json (suggested dependencies)

```
react
react-dom
react-router-dom
recharts
tailwindcss
lucide-react   (icons)
```

---

*This is the frontend-only, dummy-data phase of the MANET Trust-Aware Routing project — Batch 27CS39.*
