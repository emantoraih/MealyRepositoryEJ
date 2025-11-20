import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Share2 } from 'lucide-react';

/**
 * Facebook icon SVG component
 */
const FacebookIcon = ({ size = 40, className = '' }: { size?: number; className?: string }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-label="Share on Facebook"
  >
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

/**
 * Twitter/X icon SVG component
 */
const TwitterIcon = ({ size = 40, className = '' }: { size?: number; className?: string }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-label="Share on Twitter"
  >
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
  </svg>
);

/**
 * LinkedIn icon SVG component
 */
const LinkedinIcon = ({ size = 40, className = '' }: { size?: number; className?: string }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-label="Share on LinkedIn"
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

export default function Footer() {
  const [currentUrl, setCurrentUrl] = useState('');
  
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setCurrentUrl(window.location.href);
    }
  }, []);

  /**
   * Handle Facebook share
   */
  const handleFacebookShare = (e: React.MouseEvent) => {
    e.preventDefault();
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}`;
    window.open(url, '_blank', 'width=600,height=400');
  };

  /**
   * Handle Twitter share
   */
  const handleTwitterShare = (e: React.MouseEvent) => {
    e.preventDefault();
    const url = `https://twitter.com/intent/tweet?url=${encodeURIComponent(currentUrl)}&text=Check%20out%20Mealy`;
    window.open(url, '_blank', 'width=600,height=400');
  };

  /**
   * Handle LinkedIn share
   */
  const handleLinkedinShare = (e: React.MouseEvent) => {
    e.preventDefault();
    const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(currentUrl)}`;
    window.open(url, '_blank', 'width=600,height=400');
  };

  /**
   * Handle Email share
   */
  const handleEmailShare = (e: React.MouseEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent('Check out Mealy');
    const body = encodeURIComponent(`Check out Mealy: ${currentUrl}`);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  /**
   * Handle generic share (Web Share API with fallback)
   */
  const handleGenericShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    
    // Check if Web Share API is available
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Check out Mealy',
          text: 'Check out Mealy - Transform your meal planning experience',
          url: currentUrl,
        });
      } catch (err) {
        // User cancelled or error occurred
        if (err instanceof Error && err.name !== 'AbortError') {
          console.log('Share cancelled or failed');
        }
      }
    } else {
      // Fallback: Copy to clipboard
      try {
        await navigator.clipboard.writeText(currentUrl);
        alert('Link copied to clipboard!');
      } catch (error) {
        console.error('Failed to copy link', error);
        // Final fallback: show URL
        alert(`Share this link: ${currentUrl}`);
      }
    }
  };

  return (
    <footer className="bg-[#F9FAFB] border-t border-[#E5E7EB] mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Three Column Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-8">
          {/* Column 1 - Legal */}
          <div>
            <h3 className="text-xl font-semibold text-[#111827] mb-4">Legal</h3>
            <div className="flex flex-col space-y-2">
              <Link
                to="/terms"
                className="text-base text-[#374151] hover:text-[#10B981] hover:underline transition-colors duration-300"
              >
                Terms of Service
              </Link>
              <Link
                to="/privacy"
                className="text-base text-[#374151] hover:text-[#10B981] hover:underline transition-colors duration-300"
              >
                Privacy Policy
              </Link>
              <Link
                to="/contact"
                className="text-base text-[#374151] hover:text-[#10B981] hover:underline transition-colors duration-300"
              >
                Contact Us
              </Link>
            </div>
          </div>

          {/* Column 2 - Share Mealy */}
          <div>
            <h3 className="text-xl font-semibold text-[#111827] mb-4">Share Mealy</h3>
            <p className="text-base text-[#4B5563] mb-4">
              Help others discover Mealy and transform their meal planning experience
            </p>
            <div className="flex gap-4">
              <button
                onClick={handleFacebookShare}
                className="p-2 text-[#374151] hover:text-[#10B981] transition-colors duration-300 rounded-lg hover:bg-gray-100"
                aria-label="Share on Facebook"
              >
                <FacebookIcon size={40} />
              </button>
              <button
                onClick={handleTwitterShare}
                className="p-2 text-[#374151] hover:text-[#10B981] transition-colors duration-300 rounded-lg hover:bg-gray-100"
                aria-label="Share on Twitter"
              >
                <TwitterIcon size={40} />
              </button>
              <button
                onClick={handleLinkedinShare}
                className="p-2 text-[#374151] hover:text-[#10B981] transition-colors duration-300 rounded-lg hover:bg-gray-100"
                aria-label="Share on LinkedIn"
              >
                <LinkedinIcon size={40} />
              </button>
              <button
                onClick={handleEmailShare}
                className="p-2 text-[#374151] hover:text-[#10B981] transition-colors duration-300 rounded-lg hover:bg-gray-100"
                aria-label="Share via Email"
              >
                <Mail size={40} />
              </button>
              <button
                onClick={handleGenericShare}
                className="p-2 text-[#374151] hover:text-[#10B981] transition-colors duration-300 rounded-lg hover:bg-gray-100"
                aria-label="Share"
              >
                <Share2 size={40} />
              </button>
            </div>
          </div>

          {/* Column 3 - About */}
          <div>
            <h3 className="text-xl font-semibold text-[#111827] mb-4">About</h3>
            <p className="text-base text-[#4B5563] mb-3">
              Mealy transforms decision-fatigue into dinner-time flow.
            </p>
            <p className="text-sm text-[#6B7280] mt-3">
              ©2025 Sonawane & Company, LLC. All rights reserved.
            </p>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-[#E5E7EB] pt-8">
          <p className="text-base text-[#4B5563] text-center">
            Made with ❤️ for better meal planning
          </p>
        </div>
      </div>
    </footer>
  );
}
