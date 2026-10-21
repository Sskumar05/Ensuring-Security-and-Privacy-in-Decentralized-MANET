import React from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import PageWrapper from './components/layout/PageWrapper';
import AppRoutes from './router/AppRoutes';
import { SimulationProvider } from './context/SimulationContext';

function App() {
  return (
    <Router>
      <SimulationProvider>
        <PageWrapper>
          <AppRoutes />
        </PageWrapper>
      </SimulationProvider>
    </Router>
  );
}

export default App;
