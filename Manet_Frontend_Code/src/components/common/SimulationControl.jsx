import React, { useState } from 'react';
import { runSimulation } from '../../services/apiService';
import { Play, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

const SimulationControl = ({ onComplete, onStart, summary, hideSourceDest = false }) => {
  const [nNodes, setNNodes] = useState(8);
  const [sourceNode, setSourceNode] = useState(0);
  const [destNode, setDestNode] = useState(7);
  const [attackEnabled, setAttackEnabled] = useState(false);
  const [maliciousNodesInput, setMaliciousNodesInput] = useState('4');
  const [status, setStatus] = useState('idle'); // idle, running, completed, error
  const [errorMsg, setErrorMsg] = useState('');

  React.useEffect(() => {
    if (summary) {
      const nodes = summary.num_nodes || 8;
      setNNodes(nodes);
      setSourceNode(summary.sourceNode !== undefined ? summary.sourceNode : 0);
      setDestNode(summary.destinationNode !== undefined ? summary.destinationNode : nodes - 1);
      setAttackEnabled(summary.attackEnabled || false);
      if (summary.maliciousNodes != null && summary.maliciousNodes.length > 0) {
        setMaliciousNodesInput(summary.maliciousNodes.join(', '));
      } else {
        setMaliciousNodesInput('');
      }
    }
  }, [summary]);

  const handleRun = async () => {
    if (nNodes < 2) {
      setErrorMsg('Node count must be at least 2.');
      setStatus('error');
      return;
    }
    
    let parsedMaliciousNodes = [];
    if (attackEnabled) {
      if (!maliciousNodesInput.trim()) {
        setErrorMsg('Please provide at least one malicious node ID or disable the attack.');
        setStatus('error');
        return;
      }
      
      const parts = maliciousNodesInput.split(',').map(s => s.trim()).filter(s => s.length > 0);
      for (const p of parts) {
        if (!/^\d+$/.test(p)) {
            setErrorMsg(`Invalid node ID: "${p}". Valid node IDs are 0 to ${nNodes - 1}.`);
            setStatus('error');
            return;
        }
        const nodeId = parseInt(p, 10);
        if (nodeId < 0 || nodeId >= nNodes) {
          setErrorMsg(`Invalid node ID: ${nodeId}. Valid node IDs are 0 to ${nNodes - 1}.`);
          setStatus('error');
          return;
        }
        parsedMaliciousNodes.push(nodeId);
      }
      
      const uniqueNodes = [...new Set(parsedMaliciousNodes)];
      if (uniqueNodes.length !== parsedMaliciousNodes.length) {
          setErrorMsg('Duplicate malicious nodes are not allowed.');
          setStatus('error');
          return;
      }
      parsedMaliciousNodes = uniqueNodes;
    }

    const effectiveSource = hideSourceDest ? 0 : sourceNode;
    const effectiveDest = hideSourceDest ? nNodes - 1 : destNode;

    if (effectiveSource < 0 || effectiveSource >= nNodes) {
      setErrorMsg(`Invalid source node ID. Valid node IDs are 0 to ${nNodes - 1}.`);
      setStatus('error');
      return;
    }
    
    if (effectiveDest < 0 || effectiveDest >= nNodes) {
      setErrorMsg(`Invalid destination node ID. Valid node IDs are 0 to ${nNodes - 1}.`);
      setStatus('error');
      return;
    }

    if (effectiveSource === effectiveDest) {
      setErrorMsg('Source and destination cannot be the same node.');
      setStatus('error');
      return;
    }

    setStatus('running');
    setErrorMsg('');
    if (onStart) onStart();

    try {
      await runSimulation(nNodes, attackEnabled, attackEnabled ? parsedMaliciousNodes : [], effectiveSource, effectiveDest);
      setStatus('completed');
      if (onComplete) {
        onComplete();
      }
    } catch (error) {
      console.error(error);
      setErrorMsg(error.message || 'Simulation failed to run.');
      setStatus('error');
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Run Dynamic Simulation</h3>
      
      <div className="flex flex-col sm:flex-row items-start sm:items-end gap-6">
        <div className="flex-1 max-w-xs">
          <label htmlFor="nodeCount" className="block text-sm font-medium text-gray-700 mb-1">
            Number of Nodes
          </label>
          <input
            id="nodeCount"
            type="number"
            min="2"
            value={nNodes}
            onChange={(e) => {
              const val = parseInt(e.target.value, 10);
              setNNodes(val);
              if (destNode >= val) setDestNode(val - 1);
              if (sourceNode >= val) setSourceNode(0);
            }}
            disabled={status === 'running'}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50"
          />
        </div>

        {!hideSourceDest && (
          <>
            <div className="flex-1 max-w-[100px]">
              <label htmlFor="sourceNode" className="block text-sm font-medium text-gray-700 mb-1">
                Source
              </label>
              <input
                id="sourceNode"
                type="number"
                min="0"
                max={nNodes - 1}
                value={sourceNode}
                onChange={(e) => setSourceNode(parseInt(e.target.value, 10))}
                disabled={status === 'running'}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50"
              />
            </div>

            <div className="flex-1 max-w-[100px]">
              <label htmlFor="destNode" className="block text-sm font-medium text-gray-700 mb-1">
                Destination
              </label>
              <input
                id="destNode"
                type="number"
                min="0"
                max={nNodes - 1}
                value={destNode}
                onChange={(e) => setDestNode(parseInt(e.target.value, 10))}
                disabled={status === 'running'}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50"
              />
            </div>
          </>
        )}

        <div className="flex flex-col gap-2 flex-1 max-w-xs">
          <label className="flex items-center gap-2 cursor-pointer">
            <input 
              type="checkbox" 
              checked={attackEnabled}
              onChange={(e) => setAttackEnabled(e.target.checked)}
              disabled={status === 'running'}
              className="w-4 h-4 text-red-600 rounded focus:ring-red-500 cursor-pointer disabled:opacity-50"
            />
            <span className="text-sm font-medium text-gray-700">Enable Black-hole Attack</span>
          </label>
          
          <div className={`transition-opacity ${attackEnabled ? 'opacity-100' : 'opacity-50 pointer-events-none'}`}>
            <label htmlFor="maliciousNodes" className="block text-sm font-medium text-gray-700 mb-1">
              Malicious Nodes
            </label>
            <input
              id="maliciousNodes"
              type="text"
              placeholder="e.g. 2, 4, 7"
              value={maliciousNodesInput}
              onChange={(e) => setMaliciousNodesInput(e.target.value)}
              disabled={status === 'running' || !attackEnabled}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 disabled:bg-gray-50"
            />
            {/* <p className="text-xs text-gray-500 mt-1">Enter node IDs separated by commas.</p> */}
          </div>
        </div>
        
        <button
          onClick={handleRun}
          disabled={status === 'running'}
          className="flex items-center justify-center gap-2 px-6 py-2 bg-blue-600 text-white font-medium rounded-lg shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-blue-400 disabled:cursor-not-allowed transition-colors min-w-[160px] h-[42px]"
        >
          {status === 'running' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Running NS-3...
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              Run Simulation
            </>
          )}
        </button>
      </div>

      {status === 'running' && (
        <p className="mt-4 text-sm text-gray-500 flex items-center gap-1.5">
          <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500" />
          Actual NS-3 simulation takes ~60 seconds to complete. Please wait...
        </p>
      )}

      {status === 'completed' && (
        <p className="mt-4 text-sm text-green-600 flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4" />
          Simulation completed successfully. Dashboard updated.
        </p>
      )}

      {status === 'error' && (
        <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded-lg flex items-start gap-2">
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          <p className="text-sm text-red-700">{errorMsg}</p>
        </div>
      )}
    </div>
  );
};

export default SimulationControl;