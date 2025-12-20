import React, { useEffect, useRef } from 'react';

/**
 * WarningBanner component - Shows user feedback for TOXIC comments
 * Enhanced with animations and professional design
 */
const WarningBanner = ({ isToxic, onDismiss, showShake }) => {
  const bannerRef = useRef(null);

  // Highlight animation on mount
  useEffect(() => {
    if (isToxic && bannerRef.current) {
      bannerRef.current.classList.add('animate-highlight');
      setTimeout(() => {
        if (bannerRef.current) {
          bannerRef.current.classList.remove('animate-highlight');
        }
      }, 500);
    }
  }, [isToxic]);

  // Only show for toxic comments
  if (!isToxic) {
    return null;
  }

  // Enhanced warning banner for TOXIC comments
  return (
    <div 
      ref={bannerRef}
      className="bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 border-2 border-red-300 dark:border-red-700 rounded-xl p-4 mb-4 shadow-lg animate-fade-in"
    >
      <div className="flex items-start gap-3">
        {/* Warning Icon */}
        <div className="flex-shrink-0 mt-0.5">
          <div className="w-8 h-8 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
            <svg 
              className="w-5 h-5 text-red-600 dark:text-red-400" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2.5} 
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" 
              />
            </svg>
          </div>
        </div>

        {/* Warning Content */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-red-900 dark:text-red-300 mb-1">
            Your comment violates our community guidelines and cannot be posted.
          </p>
          <p className="text-xs text-red-700 dark:text-red-400 opacity-90">
            This content has been flagged by our automated moderation system.
          </p>
        </div>

        {/* Dismiss Button */}
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="text-red-500 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 flex-shrink-0 transition-colors"
            aria-label="Dismiss"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};

export default WarningBanner;
