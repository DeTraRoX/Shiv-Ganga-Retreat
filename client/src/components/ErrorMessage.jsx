import { AlertCircle, XCircle, WifiOff } from 'lucide-react';

const icons = {
  error: XCircle,
  warning: AlertCircle,
  network: WifiOff,
};

const ErrorMessage = ({ message, type = 'error', onRetry, className = '' }) => {
  const Icon = icons[type] || XCircle;

  return (
    <div
      className={`flex flex-col items-center text-center p-8 bg-red-50 border border-red-100 rounded-2xl ${className}`}
      role="alert"
    >
      <Icon className="w-12 h-12 text-red-400 mb-4" />
      <p className="text-red-800 font-medium mb-2">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-secondary mt-4 text-sm py-2 px-4">
          Try Again
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;
