export default function Footer() {
  return (
    <footer className="bg-gray-50 border-t border-gray-100 mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <div className="flex flex-wrap justify-center md:justify-start gap-6 text-sm text-gray-600">
            <a href="/terms" className="hover:text-[var(--accent)] transition-colors">
              Terms of Service
            </a>
            <a href="/privacy" className="hover:text-[var(--accent)] transition-colors">
              Privacy Policy
            </a>
          </div>
          <div className="text-sm text-gray-600">
            ©2025 Sonawane & Company, LLC. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}
