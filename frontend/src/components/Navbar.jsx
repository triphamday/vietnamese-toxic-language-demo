import React from 'react';

/**
 * Navbar component - Instagram-style top navigation bar
 * Features: Logo, brand name, live status indicator
 */
const Navbar = ({ isLive }) => {
  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-3xl mx-auto px-4">
        <div className="flex items-center justify-between h-14">
          {/* Logo and Brand */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">VS</span>
            </div>
            <h1 className="text-xl font-semibold text-gray-900 tracking-tight">
              VietSocial
            </h1>
          </div>

          {/* Live Status Indicator */}
          {isLive && (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 border border-green-200 rounded-full">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              <span className="text-xs font-medium text-green-700">Live</span>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;


