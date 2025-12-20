import React from 'react';

/**
 * SuggestionsSidebar component - Right sidebar with user suggestions
 * Mimics Instagram's "Suggested for you" section
 */
const SuggestionsSidebar = () => {
  // Mock suggested users
  const suggestedUsers = [
    { username: 'Manh Lee', handle: 'manhlee', followedBy: 'troypham1203' },
    { username: 'Thảo chíp', handle: 'thaochip', followedBy: null },
    { username: 'Trí Huỳnh', handle: 'trihuynh', followedBy: 'thaochip' },
    { username: 'Bảo Ngân', handle: 'baongan', followedBy: null },
    { username: 'Ô Quai Diu', handle: 'oquaidiu', followedBy: 'manhlee' },
  ];

  const getAvatarInitials = (name) => {
    if (!name) return 'U';
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.charAt(0).toUpperCase();
  };

  const getAvatarColor = (name) => {
    const colors = [
      'bg-gradient-to-br from-purple-500 to-pink-500',
      'bg-gradient-to-br from-blue-500 to-cyan-500',
      'bg-gradient-to-br from-green-500 to-emerald-500',
      'bg-gradient-to-br from-orange-500 to-red-500',
      'bg-gradient-to-br from-indigo-500 to-purple-500',
    ];
    if (!name) return colors[0];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  };

  return (
    <aside className="w-[319px] px-4 py-6 bg-white dark:bg-gray-900">
      {/* Current User Profile */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-semibold text-sm">
            U
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">troypham1203</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Troy Pham</p>
          </div>
        </div>
        <button className="text-xs text-instagram-blue font-semibold hover:text-instagram-blue-hover">
          Switch
        </button>
      </div>

      {/* Suggested for you */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400">Suggested for you</h2>
          <button className="text-xs font-semibold text-gray-900 dark:text-gray-100 hover:text-gray-600 dark:hover:text-gray-300">
            See All
          </button>
        </div>

        <div className="space-y-3">
          {suggestedUsers.map((user, index) => (
            <div key={index} className="flex items-center justify-between">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className={`w-8 h-8 rounded-full ${getAvatarColor(user.username)} flex items-center justify-center text-white text-xs font-semibold flex-shrink-0`}>
                  {getAvatarInitials(user.username)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">{user.handle}</p>
                  {user.followedBy && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">Followed by {user.followedBy}</p>
                  )}
                  {!user.followedBy && (
                    <p className="text-xs text-gray-500 dark:text-gray-400">New to VietSocial</p>
                  )}
                </div>
              </div>
              <button className="text-xs text-instagram-blue font-semibold hover:text-instagram-blue-hover flex-shrink-0 ml-2">
                Follow
              </button>
            </div>
          ))}
        </div>
      </div>

    </aside>
  );
};

export default SuggestionsSidebar;

