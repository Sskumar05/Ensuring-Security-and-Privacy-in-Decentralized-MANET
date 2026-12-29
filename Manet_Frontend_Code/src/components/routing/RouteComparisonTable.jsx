import React from 'react';
import { ArrowRight, Route, ShieldAlert, CheckCircle2 } from 'lucide-react';
import RoutePathViewer from './RoutePathViewer';

const RouteComparisonTable = ({ path }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-4 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Route className="text-blue-500 h-5 w-5" />
          <h3 className="font-semibold text-gray-800">
            Route: Node {path.source} <ArrowRight className="inline h-4 w-4 text-gray-400" /> Node {path.destination}
          </h3>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${path.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-700'}`}>
          {path.status.toUpperCase()}
        </span>
      </div>
      
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Traditional Route */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-gray-700 font-medium border-b pb-2">
            <ShieldAlert className="h-5 w-5 text-amber-500" /> Traditional Routing (Vulnerable)
          </div>
          <RoutePathViewer pathData={path.traditionalPath} isTrustAware={false} />
          <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg border border-red-100">
            Path includes malicious node. Prone to Black-hole/Gray-hole attacks resulting in high packet drop.
          </p>
        </div>

        {/* Trust-Aware Route */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-gray-700 font-medium border-b pb-2">
            <CheckCircle2 className="h-5 w-5 text-green-500" /> Trust-Aware Routing (Secure)
          </div>
          <RoutePathViewer pathData={path.trustAwarePath} isTrustAware={true} />
          <p className="text-sm text-green-700 bg-green-50 p-3 rounded-lg border border-green-100">
            Secure path avoiding malicious nodes based on continuous trust evaluation. High reliability.
          </p>
        </div>
      </div>
    </div>
  );
};

export default RouteComparisonTable;
