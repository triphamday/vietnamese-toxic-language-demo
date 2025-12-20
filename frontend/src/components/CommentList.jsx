import React, { useState } from 'react';
import { determineCommentStatus } from '../utils/commentStatus';

/**
 * CommentList component - Displays comments in Instagram-style format
 * Shows avatars, usernames, timestamps, and toxicity badges
 * Enhanced with better text hierarchy and preview mode with toggle functionality
 * Added interactive click and hover states
 * Uses confidence threshold-based status determination
 */
const CommentList = ({ comments, showPreview = true, maxPreview = 3, selectedCommentId, onCommentClick }) => {
  const [showAll, setShowAll] = useState(false);
  // Format timestamp to relative time
  const formatTimestamp = (ts) => {
    if (!ts) return 'Just now';
    
    try {
      const date = new Date(ts);
      const now = new Date();
      const diff = now - date;
      
      if (diff < 60000) return 'Just now';
      if (diff < 3600000) {
        const minutes = Math.floor(diff / 60000);
        return `${minutes}m ago`;
      }
      if (diff < 86400000) {
        const hours = Math.floor(diff / 3600000);
        return `${hours}h ago`;
      }
      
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

  if (comments.length === 0) {
    return (
      <div className="px-4 py-8 text-center">
        <p className="text-gray-500 dark:text-gray-400 text-sm">No comments yet. Be the first to comment!</p>
      </div>
    );
  }

  // Show preview mode: only display recent comments
  // If showAll is true, show all comments regardless of preview mode
  const displayComments = (showPreview && !showAll && comments.length > maxPreview)
    ? comments.slice(0, maxPreview)
    : comments;

  const hasMoreComments = showPreview && comments.length > maxPreview && !showAll;

  return (
    <div className="space-y-1">
      {displayComments.map((comment, index) => {
        // Create unique key from comment ID or fallback to timestamp + index
        const uniqueKey = comment.id || `${comment.timestamp}-${comment.text}-${index}`;
        
        const isSelected = selectedCommentId === comment.id;
        
        return (
        <div 
          key={uniqueKey}
          onClick={() => onCommentClick?.(comment.id)}
          className={`flex items-start gap-3 px-4 py-3 rounded-lg cursor-pointer
                     transition-all duration-200 transform
                     ${isSelected 
                       ? 'bg-blue-50 dark:bg-blue-900/20 border-l-4 border-instagram-blue shadow-sm scale-[1.02]' 
                       : 'hover:bg-gray-50 dark:hover:bg-gray-800 hover:scale-[1.01]'
                     }
                     ${comment.isPending ? 'animate-fade-in opacity-60' : 'animate-fade-in'}`}
        >
          {/* Avatar */}
          <div className={`w-8 h-8 rounded-full ${getAvatarColor(comment.username)} flex items-center justify-center text-white text-xs font-semibold flex-shrink-0`}>
            {getAvatarInitials(comment.username)}
          </div>

          {/* Comment Content - Improved text hierarchy */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start gap-2 mb-1.5">
              <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 flex-shrink-0">{comment.username}</span>
              <span className="text-sm text-gray-800 dark:text-gray-200 leading-relaxed whitespace-pre-wrap break-words">
                {comment.text}
              </span>
            </div>
            
            <div className="flex items-center gap-3 mt-1.5">
              <span className="text-xs text-gray-500 dark:text-gray-400">{formatTimestamp(comment.timestamp)}</span>
              
              {/* Confidence Score */}
              {comment.confidence !== undefined && (
                <span 
                  className="text-xs text-gray-400 dark:text-gray-500 font-mono"
                  title={comment.finalStatus === 'REVIEW' ? 'Prediction confidence below threshold' : ''}
                >
                  {(comment.confidence * 100).toFixed(1)}%
                </span>
              )}
              
              {/* Status Badge - Uses confidence threshold-based decision logic */}
              {!comment.isPending && (() => {
                // Determine status using centralized logic
                const status = determineCommentStatus(comment.label, comment.confidence);
                
                // Use stored finalStatus if available (for consistency), otherwise use computed status
                const displayStatus = comment.finalStatus || status.status;
                
                // Get badge info based on the display status
                // If finalStatus is REVIEW, we need to show REVIEW badge even if label is TOXIC
                let badgeInfo;
                if (comment.finalStatus === 'REVIEW') {
                  badgeInfo = {
                    badgeColor: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400',
                    badgeText: '🔍 REVIEW',
                  };
                } else {
                  badgeInfo = status;
                }
                
                return (
                  <span 
                    className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${badgeInfo.badgeColor}`}
                    title={displayStatus === 'REVIEW' ? 'Prediction confidence below threshold' : ''}
                  >
                    {badgeInfo.badgeText}
                  </span>
                );
              })()}
            </div>
          </div>
        </div>
        );
      })}
      
      {/* View all comments / Show less toggle */}
      {showPreview && comments.length > maxPreview && (
        <div className="px-4 py-2 border-t border-gray-100 dark:border-gray-700">
          {!showAll ? (
            <button 
              onClick={() => setShowAll(true)}
              className="text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors cursor-pointer"
            >
              View all {comments.length} comments
            </button>
          ) : (
            <button 
              onClick={() => setShowAll(false)}
              className="text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors cursor-pointer"
            >
              Show less
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default CommentList;
