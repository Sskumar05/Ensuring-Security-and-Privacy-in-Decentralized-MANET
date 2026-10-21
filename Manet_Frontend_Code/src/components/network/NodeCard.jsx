import React from 'react';

const NodeCard = ({ node }) => {
  return (
    <div className="absolute top-12 bg-white px-3 py-2 rounded shadow border text-xs opacity-0 group-hover:opacity-100 transition-opacity z-20 whitespace-nowrap">
      <p className="font-semibold text-gray-800">Node {node.id}</p>
      <p className="text-gray-600">Energy: {node.energy}%</p>
      <p className={`font-medium ${node.status === 'malicious' ? 'text-red-600' : 'text-green-600'}`}>
        Trust: {node.trustScore}
      </p>
    </div>
  );
};

export default NodeCard;
