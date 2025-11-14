import { useState } from 'react';
import { Link } from 'react-router-dom';
import PrivateNav from '../components/PrivateNav';
import Toggle from '../components/Toggle';
import { Calendar, Coffee, Sun, Moon, Package, Settings } from 'lucide-react';

export default function MealPlanning() {
  const [isWeekly, setIsWeekly] = useState(false);

  const getDayName = (offset: number) => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const today = new Date();
    const targetDay = new Date(today);
    targetDay.setDate(today.getDate() + offset);
    return {
      name: days[targetDay.getDay()],
      date: targetDay.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    };
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <PrivateNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Meal Planning</h1>
          <p className="mt-2 text-gray-600">Plan your meals for the day or week ahead</p>
        </div>

        <div className="flex justify-center mb-8">
          <Toggle
            enabled={isWeekly}
            onChange={setIsWeekly}
            leftLabel="Daily View"
            rightLabel="Weekly View"
          />
        </div>

        {!isWeekly ? (
          <div>
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                {getDayName(0).name}, {getDayName(0).date}
              </h2>
              <p className="text-gray-600">Plan your meals for today</p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-yellow-100 rounded-lg">
                    <Coffee className="text-yellow-600" size={24} />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Breakfast</h3>
                    <p className="text-sm text-gray-500">Morning</p>
                  </div>
                </div>
                <div className="bg-gray-50 rounded-lg p-6 text-center min-h-[150px] flex flex-col items-center justify-center">
                  <Calendar className="text-gray-300 mb-3" size={32} />
                  <p className="text-gray-500 text-sm">No meal planned</p>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-orange-100 rounded-lg">
                    <Sun className="text-orange-600" size={24} />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Lunch</h3>
                    <p className="text-sm text-gray-500">Afternoon</p>
                  </div>
                </div>
                <div className="bg-gray-50 rounded-lg p-6 text-center min-h-[150px] flex flex-col items-center justify-center">
                  <Calendar className="text-gray-300 mb-3" size={32} />
                  <p className="text-gray-500 text-sm">No meal planned</p>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <Moon className="text-blue-600" size={24} />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Dinner</h3>
                    <p className="text-sm text-gray-500">Evening</p>
                  </div>
                </div>
                <div className="bg-gray-50 rounded-lg p-6 text-center min-h-[150px] flex flex-col items-center justify-center">
                  <Calendar className="text-gray-300 mb-3" size={32} />
                  <p className="text-gray-500 text-sm">No meal planned</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-2">This Week</h2>
              <p className="text-gray-600">Plan your meals for the entire week</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 7 }, (_, i) => {
                const day = getDayName(i);
                return (
                  <div key={i} className="bg-white rounded-lg shadow-md p-5">
                    <div className="mb-4">
                      <h3 className="text-lg font-semibold text-gray-900">{day.name}</h3>
                      <p className="text-sm text-gray-500">{day.date}</p>
                    </div>
                    <div className="space-y-3">
                      <div className="bg-yellow-50 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <Coffee size={14} className="text-yellow-600" />
                          <span className="text-xs font-medium text-gray-700">Breakfast</span>
                        </div>
                        <p className="text-xs text-gray-500">Not planned</p>
                      </div>
                      <div className="bg-orange-50 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <Sun size={14} className="text-orange-600" />
                          <span className="text-xs font-medium text-gray-700">Lunch</span>
                        </div>
                        <p className="text-xs text-gray-500">Not planned</p>
                      </div>
                      <div className="bg-blue-50 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <Moon size={14} className="text-blue-600" />
                          <span className="text-xs font-medium text-gray-700">Dinner</span>
                        </div>
                        <p className="text-xs text-gray-500">Not planned</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-8 bg-gradient-to-br from-green-50 to-teal-50 rounded-lg shadow-md p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Get Started with Meal Planning</h2>
          <p className="text-gray-700 mb-6 max-w-2xl mx-auto">
            To get personalized meal plans, make sure you've added items to your inventory and set your dietary preferences. Our AI will then suggest meals that match your taste and use what you have!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/inventory"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[var(--accent)] text-white rounded-lg hover:opacity-90 transition-all font-medium"
            >
              <Package size={20} />
              Add to Inventory
            </Link>
            <Link
              to="/preferences"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white text-gray-700 rounded-lg hover:bg-gray-50 transition-all font-medium border-2 border-gray-200"
            >
              <Settings size={20} />
              Set Preferences
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
