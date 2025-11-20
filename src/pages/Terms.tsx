import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import Nav from '../components/Nav';
import PrivateNav from '../components/PrivateNav';

export default function Terms() {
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
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Terms of Service</h1>
        <p className="text-gray-600 mb-8">Last updated: November 20, 2025</p>

        <div className="bg-white rounded-lg shadow-md p-8 md:p-12 space-y-8">
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">1. Acceptance of Terms</h2>
            <p className="text-gray-700">
              By accessing and using Mealy, you accept and agree to be bound by the terms and provisions of this agreement. If you do not agree to these terms, please do not use our service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">2. Description of Service</h2>
            <p className="text-gray-700 mb-4">
              Mealy is a meal planning web application that provides:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4">
              <li>AI-powered personalized meal plan generation</li>
              <li>Inventory management and tracking</li>
              <li>Automated shopping list creation</li>
              <li>Recipe database and custom recipe management</li>
              <li>Meal tracking and nutritional information</li>
              <li>Budget tracking and household management features</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">3. User Accounts</h2>
            <p className="text-gray-700 mb-4">
              You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You agree to:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4">
              <li>Provide accurate and complete information during registration</li>
              <li>Keep your password secure and confidential</li>
              <li>Notify us immediately of any unauthorized use of your account</li>
              <li>Not share your account with others</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">4. Acceptable Use</h2>
            <p className="text-gray-700 mb-4">
              You agree not to:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4">
              <li>Use the service for any illegal or unauthorized purpose</li>
              <li>Attempt to gain unauthorized access to our systems</li>
              <li>Interfere with or disrupt the service or servers</li>
              <li>Upload malicious code or viruses</li>
              <li>Scrape or harvest data from the service</li>
              <li>Impersonate another person or entity</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">5. Content and Intellectual Property</h2>
            <p className="text-gray-700 mb-4">
              All content provided by Mealy, including recipes, meal plans, and software, is owned by Mealy or its licensors and is protected by copyright and other intellectual property laws.
            </p>
            <p className="text-gray-700">
              You retain ownership of content you create (custom recipes, notes, preferences), but grant us a license to use this content to provide and improve our service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">6. Disclaimer of Warranties</h2>
            <p className="text-gray-700 mb-4">
              Mealy is provided "as is" without warranties of any kind. We do not guarantee that:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4">
              <li>The service will be uninterrupted or error-free</li>
              <li>Meal plans will meet all your dietary needs</li>
              <li>Nutritional information is 100% accurate</li>
              <li>Inventory tracking will prevent food waste entirely</li>
            </ul>
            <p className="text-gray-700 mt-4 font-semibold">
              Important: Mealy provides general meal planning assistance. Always consult with healthcare professionals for specific dietary advice, especially if you have medical conditions or allergies.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">7. Limitation of Liability</h2>
            <p className="text-gray-700 mb-4">
              Mealy and its affiliates shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of the service, including but not limited to:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4">
              <li>Food allergies or adverse reactions</li>
              <li>Food spoilage or waste</li>
              <li>Budget overruns</li>
              <li>Data loss</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">8. Third-Party Links</h2>
            <p className="text-gray-700">
              Mealy may contain links to third-party websites (Instacart, Walmart, Amazon Fresh, etc.). We are not responsible for the content, privacy policies, or practices of these sites.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">9. Termination</h2>
            <p className="text-gray-700">
              We reserve the right to terminate or suspend your account at any time for violations of these terms. You may also delete your account at any time through the settings page.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">10. Changes to Terms</h2>
            <p className="text-gray-700">
              We may modify these terms at any time. Continued use of Mealy after changes constitutes acceptance of the new terms. We will notify users of significant changes via email or in-app notification.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">11. Governing Law</h2>
            <p className="text-gray-700">
              These terms shall be governed by and construed in accordance with applicable laws, without regard to conflict of law provisions.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">12. Contact Information</h2>
            <p className="text-gray-700 mb-2">
              For questions about these Terms of Service, contact us at:
            </p>
            <ul className="list-none space-y-2 text-gray-700">
              <li>Email: <a href="mailto:legal@mealy.app" className="text-[#10B981] hover:underline">legal@mealy.app</a></li>
              <li>Support: <a href="mailto:support@mealy.app" className="text-[#10B981] hover:underline">support@mealy.app</a></li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

