import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import Nav from '../components/Nav';
import PrivateNav from '../components/PrivateNav';

export default function Privacy() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setIsAuthenticated(!!session);
      setLoading(false);
    };
    checkAuth();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {isAuthenticated ? <PrivateNav /> : <Nav />}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Privacy Policy</h1>
        <p className="text-gray-600 mb-8">Last updated: November 20, 2025</p>

        <div className="bg-white rounded-lg shadow-md p-8 md:p-12 space-y-8">
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">1. Information We Collect</h2>
            <p className="text-gray-700 mb-4">
              We collect information you provide directly to us, including:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4">
              <li>Account information (name, email address)</li>
              <li>Dietary preferences and restrictions</li>
              <li>Household size and member profiles</li>
              <li>Food inventory data</li>
              <li>Meal plans and shopping lists</li>
              <li>Recipe ratings and preferences</li>
              <li>Budget tracking information</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">2. How We Use Your Information</h2>
            <p className="text-gray-700 mb-4">
              We use the information we collect to:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4">
              <li>Generate personalized meal plans based on your preferences</li>
              <li>Track your inventory and reduce food waste</li>
              <li>Create shopping lists tailored to your needs</li>
              <li>Improve our AI recommendations over time</li>
              <li>Send you notifications about upcoming meals (if enabled)</li>
              <li>Provide customer support</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">3. Data Storage and Security</h2>
            <p className="text-gray-700 mb-4">
              Your data is stored securely on encrypted servers. We implement industry-standard security measures to protect your personal information from unauthorized access, disclosure, alteration, or destruction.
            </p>
            <p className="text-gray-700">
              We use secure HTTPS connections for all data transmission and employ authentication mechanisms to ensure only you can access your account.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">4. Data Sharing</h2>
            <p className="text-gray-700 mb-4">
              We do not sell, trade, or rent your personal information to third parties. Your meal plans, inventory, and preferences are private and only accessible to you.
            </p>
            <p className="text-gray-700">
              We may share anonymized, aggregated data for research purposes to improve our meal planning algorithms, but this data cannot be used to identify you personally.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">5. Third-Party Services</h2>
            <p className="text-gray-700 mb-4">
              Mealy integrates with the following third-party services:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4">
              <li><strong>Open Food Facts:</strong> For barcode product lookup</li>
              <li><strong>AI Services:</strong> For recipe generation and photo analysis</li>
              <li><strong>Grocery Delivery Links:</strong> We provide links to Instacart, Walmart, and Amazon Fresh, but do not share your data with these services</li>
            </ul>
            <p className="text-gray-700 mt-4">
              These services have their own privacy policies, and we encourage you to review them.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">6. Cookies and Tracking</h2>
            <p className="text-gray-700">
              We use cookies to maintain your login session and remember your preferences. We do not use third-party tracking cookies or sell your browsing data to advertisers.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">7. Your Rights</h2>
            <p className="text-gray-700 mb-4">
              You have the right to:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4">
              <li>Access your personal data at any time</li>
              <li>Update or correct your information</li>
              <li>Delete your account and all associated data</li>
              <li>Export your data in a portable format</li>
              <li>Opt out of notifications</li>
            </ul>
            <p className="text-gray-700 mt-4">
              To exercise these rights, contact us at <a href="mailto:privacy@mealy.app" className="text-[#10B981] hover:underline">privacy@mealy.app</a>
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">8. Children's Privacy</h2>
            <p className="text-gray-700">
              Mealy is not intended for children under 13 years of age. We do not knowingly collect personal information from children. If you believe we have collected information from a child, please contact us immediately.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">9. Changes to This Policy</h2>
            <p className="text-gray-700">
              We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new policy on this page and updating the "Last updated" date.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">10. Contact Us</h2>
            <p className="text-gray-700 mb-2">
              If you have any questions about this Privacy Policy, please contact us:
            </p>
            <ul className="list-none space-y-2 text-gray-700">
              <li>Email: <a href="mailto:privacy@mealy.app" className="text-[#10B981] hover:underline">privacy@mealy.app</a></li>
              <li>Support: <a href="mailto:support@mealy.app" className="text-[#10B981] hover:underline">support@mealy.app</a></li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

