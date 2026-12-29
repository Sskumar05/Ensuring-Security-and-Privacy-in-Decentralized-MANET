import nodesData from '../data/nodes.json';
import trustScoresData from '../data/trustScores.json';
import maliciousNodesData from '../data/maliciousNodes.json';
import routingPathsData from '../data/routingPaths.json';
import performanceMetricsData from '../data/performanceMetrics.json';
import flTrainingRoundsData from '../data/flTrainingRounds.json';

const DELAY = 500; // Simulate network latency

export const fetchNodes = () => {
  return new Promise((resolve) => setTimeout(() => resolve(nodesData), DELAY));
};

export const fetchTrustScores = () => {
  return new Promise((resolve) => setTimeout(() => resolve(trustScoresData), DELAY));
};

export const fetchMaliciousNodes = () => {
  return new Promise((resolve) => setTimeout(() => resolve(maliciousNodesData), DELAY));
};

export const fetchRoutingPaths = () => {
  return new Promise((resolve) => setTimeout(() => resolve(routingPathsData), DELAY));
};

export const fetchPerformanceMetrics = () => {
  return new Promise((resolve) => setTimeout(() => resolve(performanceMetricsData), DELAY));
};

export const fetchFLTrainingRounds = () => {
  return new Promise((resolve) => setTimeout(() => resolve(flTrainingRoundsData), DELAY));
};
