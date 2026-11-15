import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Dashboard from '../pages/Dashboard';
import NetworkTopology from '../pages/NetworkTopology';
import TrustAnalysis from '../pages/TrustAnalysis';
import Simulation from '../pages/Simulation';
import RouteRecovery from '../pages/RouteRecovery';
import PerformanceMetrics from '../pages/PerformanceMetrics';
import FederatedLearning from '../pages/FederatedLearning';
import SimulationHistory from '../pages/SimulationHistory';

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/simulation" element={<Simulation />} />
      <Route path="/network" element={<NetworkTopology />} />
      <Route path="/trust-analysis" element={<TrustAnalysis />} />
      <Route path="/route-recovery" element={<RouteRecovery />} />
      <Route path="/performance" element={<PerformanceMetrics />} />
      <Route path="/federated-learning" element={<FederatedLearning />} />
      <Route path="/history" element={<SimulationHistory />} />
    </Routes>
  );
};

export default AppRoutes;
