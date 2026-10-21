import React from "react";

const StatCard = ({ title, value, icon: Icon, trend, trendValue, alert }) => {
  return (
    <div className={`bg-white rounded-xl shadow-sm border p-6 flex flex-col ${alert ? 'border-red-200' : 'border-gray-100'}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-gray-500 text-sm font-medium">{title}</h3>
        {Icon && (
          <div className={`p-2 rounded-lg ${alert ? 'bg-red-50 text-red-500' : 'bg-blue-50 text-blue-500'}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-bold text-gray-900">{value}</span>
        {trend && (
          <span className={`text-sm font-medium ${trend === 'up' ? 'text-green-500' : 'text-red-500'}`}>
            {trend === 'up' ? '↑' : '↓'} {trendValue}
          </span>
        )}
      </div>
    </div>
  );
};

export default StatCard;
