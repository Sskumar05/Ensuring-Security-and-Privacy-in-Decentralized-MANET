import { AlertCircle } from "lucide-react";

const EmptyState = ({ message = "No data available." }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[300px] w-full bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
      <div className="h-12 w-12 bg-gray-100 rounded-full flex items-center justify-center mb-4">
        <AlertCircle className="h-6 w-6 text-gray-400" />
      </div>
      <p className="text-gray-500 font-medium text-center max-w-sm">{message}</p>
    </div>
  );
};

export default EmptyState;
