import PrivateNav from '../components/PrivateNav';

/**
 * Shopping page component
 * Placeholder for shopping list functionality
 */
export default function Shopping() {
  return (
    <div className="min-h-screen bg-gray-50">
      <PrivateNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Shopping List</h1>
        <p className="text-gray-600">
          Generate smart shopping lists from your meal plans. Track purchases and update inventory automatically.
        </p>
        <div className="mt-8 bg-white rounded-lg shadow-md p-6">
          <p className="text-gray-500 text-center">Shopping list functionality coming soon...</p>
        </div>
      </div>
    </div>
  );
}

