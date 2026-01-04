export function Hero({ onRefresh, loading }) {
  return (
    <div className="bg-blue-600 text-white py-16">
      <div className="max-w-6xl mx-auto px-4">
        <h1 className="text-5xl font-bold mb-4 !text-white">
          Welcome to TripMate
        </h1>
        <p className="text-xl mb-6 !text-white">
          Book flights, hotels, cars and packages all in one place.
        </p>
        <button
          onClick={onRefresh}
          disabled={loading}
          className="px-6 py-3 bg-white text-blue-600 rounded font-bold hover:bg-gray-100"
        >
          {loading ? "Loading..." : "Refresh Data"}
        </button>
      </div>
    </div>
  );
}
