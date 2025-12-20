import React from 'react';

/**
 * CommentCard component - Displays a single comment in Instagram-style card
 */
const CommentCard = ({ comment }) => {
  const { text, username, timestamp, label } = comment;

  // Format timestamp
  const formatTimestamp = (ts) => {
    if (!ts) return 'Just now';
    
    try {
      const date = new Date(ts);
      const now = new Date();
      const diff = now - date;
      
      // Less than 1 minute
      if (diff < 60000) return 'Just now';
      
      // Less than 1 hour
      if (diff < 3600000) {
        const minutes = Math.floor(diff / 60000);
        return `${minutes}m ago`;
      }
      
      // Less than 24 hours
      if (diff < 86400000) {
        const hours = Math.floor(diff / 3600000);
        return `${hours}h ago`;
      }
      
      // Format as date
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
      });
    } catch (error) {
      return 'Recently';
    }
  };

  // Get avatar initials
  const getAvatarInitials = (name) => {
    if (!name) return 'U';
    return name.charAt(0).toUpperCase();
  };

  // Generate avatar color based on username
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
    <div className="bg-white border border-instagram-border rounded-lg p-4 mb-3 shadow-sm">
      <div className="flex items-center gap-3 mb-2">
        {/* Avatar */}
        <div className={`w-8 h-8 rounded-full ${getAvatarColor(username)} flex items-center justify-center text-white text-sm font-semibold flex-shrink-0`}>
          {getAvatarInitials(username)}
        </div>
        
        {/* Username and timestamp */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900">{username}</p>
        </div>
        
        <span className="text-xs text-instagram-gray flex-shrink-0">
          {formatTimestamp(timestamp)}
        </span>
      </div>
      
      {/* Comment text */}
      <p className="text-sm text-gray-900 leading-relaxed whitespace-pre-wrap break-words">
        {text}
      </p>
      
      {/* Optional: Show label badge (for debugging, can be removed) */}
      {process.env.NODE_ENV === 'development' && (
        <div className="mt-2">
          <span className={`inline-block px-2 py-0.5 text-xs rounded ${
            label === 'TOXIC' 
              ? 'bg-red-100 text-red-700' 
              : 'bg-green-100 text-green-700'
          }`}>
            {label}
          </span>
        </div>
      )}
    </div>
  );
};

export default CommentCard;


