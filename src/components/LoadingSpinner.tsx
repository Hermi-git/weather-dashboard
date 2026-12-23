import { LoaderCircle } from 'lucide-react';

interface LoadingSpinnerProps {
  message?: string;
}

function LoadingSpinner({ message = 'Loading weather...' }: LoadingSpinnerProps) {
  return (
    <div role="status" className="flex flex-col items-center justify-center gap-3 py-10 text-gray-500">
      <LoaderCircle className="h-8 w-8 animate-spin text-sky-500" aria-hidden="true" />
      <p className="text-sm">{message}</p>
    </div>
  );
}

export default LoadingSpinner;
