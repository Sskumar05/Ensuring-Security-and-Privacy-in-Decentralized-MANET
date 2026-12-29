import React from 'react';

const RoutePathViewer = ({ pathData, isTrustAware }) => {
  return (
    <div className="flex items-center flex-wrap gap-2 py-4">
      {pathData.map((node, i) => {
        const isMalicious = node === 'N3' || node === 'N7';
        const isTrustAwareButVulnerableNode = !isTrustAware && isMalicious;
        
        let circleClasses = 'bg-white text-gray-700 border-gray-200';
        if (isTrustAware) {
          circleClasses = 'bg-green-50 text-green-700 border-green-200';
        } else if (isTrustAwareButVulnerableNode) {
          circleClasses = 'bg-red-50 text-red-600 border-red-200';
        }

        let lineClasses = 'bg-gray-300';
        if (isTrustAware) {
          lineClasses = 'bg-green-300';
        } else if (i < pathData.length - 1 && (isMalicious || pathData[i+1] === 'N3')) {
          lineClasses = 'bg-red-300';
        }

        return (
          <React.Fragment key={i}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold shadow-sm border-2 ${circleClasses}`}>
              {node}
            </div>
            {i < pathData.length - 1 && (
              <div className={`h-0.5 w-8 ${lineClasses}`}></div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export default RoutePathViewer;
