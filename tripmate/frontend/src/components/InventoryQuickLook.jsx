export function InventoryQuickLook({ flights = [], hotels = [], cars = [] }) {
  const items = [
    { label: "Flights", count: flights.length },
    { label: "Hotels", count: hotels.length },
    { label: "Cars", count: cars.length },
  ];

  return (
    <div className="bg-white rounded-lg shadow-md p-5">
      <h3 className="text-lg font-bold text-gray-900 mb-4">Live Inventory</h3>
      <div className="grid sm:grid-cols-3 gap-4">
        {items.map((item) => (
          <div key={item.label} className="bg-gray-50 rounded-lg p-4 border">
            <p className="text-sm text-gray-600">{item.label}</p>
            <p className="text-2xl font-bold text-gray-900">{item.count}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
