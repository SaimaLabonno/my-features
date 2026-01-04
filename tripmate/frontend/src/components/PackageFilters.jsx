export function PackageFilters({ filters, setFilters, onApply }) {
  return (
    <div className="bg-white rounded-lg p-6 shadow-md mb-6">
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Destination</label>
          <input
            type="text"
            placeholder="e.g. Bali"
            value={filters.destination}
            onChange={(e) => setFilters({ ...filters, destination: e.target.value })}
            className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Max Budget</label>
          <input
            type="number"
            placeholder="1200"
            value={filters.maxPrice}
            onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
            className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Min Days</label>
          <input
            type="number"
            placeholder="3"
            value={filters.minDuration}
            onChange={(e) => setFilters({ ...filters, minDuration: e.target.value })}
            className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Max Days</label>
          <input
            type="number"
            placeholder="10"
            value={filters.maxDuration}
            onChange={(e) => setFilters({ ...filters, maxDuration: e.target.value })}
            className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Bonus Deals</label>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={filters.isBonusDeal}
              onChange={(e) => setFilters({ ...filters, isBonusDeal: e.target.checked })}
              className="w-4 h-4"
            />
            <button
              onClick={onApply}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Apply
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
