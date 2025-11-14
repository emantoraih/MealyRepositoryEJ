import { Link } from 'react-router-dom';
import PrivateNav from '../components/PrivateNav';
import { Coffee, Sun, Moon, Package } from 'lucide-react';

export default function Cooking() {
  return (
    <div className="min-h-screen bg-gray-50">
      <PrivateNav />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">What to Eat Today</h1>
          <p className="mt-2 text-gray-600">Personalized recipe suggestions based on your inventory</p>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-yellow-50 rounded-lg shadow-md p-8 mb-6 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Next Recipe Suggestion</h2>
          <div className="max-w-md mx-auto">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-md">
              <Package className="text-[var(--accent)]" size={40} />
            </div>
            <p className="text-gray-700 text-lg mb-6">
              Add items to your inventory to get personalized recipe suggestions based on what you have!
            </p>
            <Link
              to="/inventory"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--accent)] text-white rounded-lg hover:opacity-90 transition-all font-medium"
            >
              <Package size={20} />
              Go to Inventory
            </Link>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Today's Meals</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Coffee className="text-yellow-600" size={28} />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Breakfast</h3>
                <p className="text-sm text-gray-500">7:00 AM - 10:00 AM</p>
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4 text-center">
              <p className="text-gray-600 text-sm mb-3">
                No recipe suggested yet
              </p>
              <div className="text-gray-400 text-xs">
                Add ingredients to get suggestions
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-orange-100 rounded-lg">
                <Sun className="text-orange-600" size={28} />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Lunch</h3>
                <p className="text-sm text-gray-500">12:00 PM - 2:00 PM</p>
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4 text-center">
              <p className="text-gray-600 text-sm mb-3">
                No recipe suggested yet
              </p>
              <div className="text-gray-400 text-xs">
                Add ingredients to get suggestions
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Moon className="text-blue-600" size={28} />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Dinner</h3>
                <p className="text-sm text-gray-500">6:00 PM - 9:00 PM</p>
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4 text-center">
              <p className="text-gray-600 text-sm mb-3">
                No recipe suggested yet
              </p>
              <div className="text-gray-400 text-xs">
                Add ingredients to get suggestions
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">How Recipe Suggestions Work</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Based on Your Inventory</h3>
              <p className="text-sm text-gray-600">
                We'll suggest recipes that use the ingredients you already have, minimizing waste and maximizing convenience.
              </p>
            </div>
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Personalized to Your Taste</h3>
              <p className="text-sm text-gray-600">
                Recipes match your dietary preferences, favorite cuisines, and any allergies you've specified.
              </p>
            </div>
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Time-Appropriate</h3>
              <p className="text-sm text-gray-600">
                Breakfast, lunch, and dinner suggestions are tailored to the time of day and typical meal patterns.
              </p>
            </div>
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Expiry-Aware</h3>
              <p className="text-sm text-gray-600">
                We'll prioritize ingredients that are expiring soon to help you reduce food waste.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
