import { CloudSun } from 'lucide-react';

function EmptyState() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-gray-300 bg-white/60 px-6 py-16 text-center">
      <CloudSun className="h-12 w-12 text-sky-400" aria-hidden="true" />
      <h2 className="text-lg font-semibold text-gray-800">No cities yet</h2>
      <p className="max-w-sm text-sm text-gray-600">
        Search for a city above to see its current weather and 3-day forecast. You can add as many cities as you like.
      </p>
    </div>
  );
}

export default EmptyState;
