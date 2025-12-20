import React, { useState, useRef, useCallback, useEffect } from 'react';
import CommentInput from './CommentInput';
import CommentList from './CommentList';
import WarningBanner from './WarningBanner';
import { submitComment } from '../utils/api';
import { determineCommentStatus } from '../utils/commentStatus';

/**
 * Generate a random username for demo purposes
 */
const generateUsername = () => {
  const adjectives = ['cool', 'smart', 'happy', 'bright', 'swift', 'calm', 'bold', 'wise', 'brave', 'kind'];
  const nouns = ['user', 'member', 'friend', 'star', 'hero', 'wave', 'light', 'soul', 'dream', 'spirit'];
  const number = Math.floor(Math.random() * 1000);
  return `${adjectives[Math.floor(Math.random() * adjectives.length)]}_${nouns[Math.floor(Math.random() * nouns.length)]}${number}`;
};

/**
 * PostCard component - Instagram-style post card with per-post comment section
 * Each post manages its own comment state independently
 */
const PostCard = ({ 
  postImage,
  username,
  location,
  caption,
  likes,
  timestamp,
  avatarInitials,
  avatarColor,
  postId,
  isInteractive = false,
  apiHealthy = false,
  wsConnected = false,
  onNewComment = null, // Callback for WebSocket updates (demo post only)
}) => {
  const [isCommentIconActive, setIsCommentIconActive] = useState(false);
  const [comments, setComments] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [showShake, setShowShake] = useState(false);
  const [shouldClearInput, setShouldClearInput] = useState(false);
  const [selectedCommentId, setSelectedCommentId] = useState(null);
  
  const commentSectionRef = useRef(null);
  const commentInputRef = useRef(null);

  // Default values if not provided
  const defaultImage = "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=614&h=767&fit=crop&crop=center";
  const defaultAvatarColor = "bg-gradient-to-br from-blue-400 to-purple-500";
  const defaultInitials = username ? username.charAt(0).toUpperCase() : "U";

  // Handle WebSocket updates (only for interactive/demo post)
  useEffect(() => {
    if (isInteractive && onNewComment) {
      const handleNewComment = (data) => {
        // Validate WebSocket data
        if (!data || typeof data !== 'object') {
          console.error(`[Post ${postId}] Invalid WebSocket data:`, data);
          return;
        }
        
        if (typeof data.label === 'undefined' || typeof data.confidence === 'undefined') {
          console.error(`[Post ${postId}] WebSocket data missing required fields:`, data);
          return;
        }
        
        // Ensure confidence is a number
        const confidence = typeof data.confidence === 'number' 
          ? data.confidence 
          : parseFloat(data.confidence);
        
        if (isNaN(confidence) || confidence < 0 || confidence > 1) {
          console.error(`[Post ${postId}] Invalid confidence in WebSocket data:`, data.confidence);
          return;
        }
        
        // Determine final status using confidence threshold
        const status = determineCommentStatus(data.label, confidence);
        
        // Only block if status is TOXIC (high confidence)
        if (status.shouldBlock) {
          console.log(`[Post ${postId}] WebSocket comment blocked - Label: ${data.label}, Confidence: ${confidence}, Status: ${status.status}`);
          return;
        }
        
        const newComment = {
          text: data.text || '',
          username: generateUsername(),
          timestamp: data.timestamp || new Date().toISOString(),
          label: data.label,
          confidence: confidence, // Use validated number
          finalStatus: status.status, // Store final status for display
          id: `${data.text || 'comment'}_${data.timestamp || Date.now()}`,
          isPending: false,
        };
        
        console.log(`[Post ${postId}] WebSocket comment received - Label: ${newComment.label}, Confidence: ${confidence}, Final Status: ${status.status}`);
        
        setComments(prev => {
          const exists = prev.some(c => 
            c.text === newComment.text && 
            Math.abs(new Date(c.timestamp) - new Date(newComment.timestamp)) < 1000
          );
          
          if (exists) {
            return prev.map(c => 
              (c.isPending && c.text === newComment.text) ? newComment : c
            );
          }
          
          return [newComment, ...prev];
        });
      };
      
      onNewComment(handleNewComment);
    }
  }, [isInteractive, onNewComment]);

  // Handle comment icon click - scroll to THIS post's comment section
  const handleCommentClick = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Visual feedback
    setIsCommentIconActive(true);
    setTimeout(() => {
      setIsCommentIconActive(false);
    }, 200);
    
    // Scroll to THIS post's comment section
    if (commentSectionRef.current) {
      commentSectionRef.current.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'nearest' // Scroll within post container
      });
      
      // Focus input after scroll
      setTimeout(() => {
        if (commentInputRef.current && typeof commentInputRef.current.focus === 'function') {
          commentInputRef.current.focus();
        }
      }, 300);
    }
  }, []);

  // Handle comment submission - per post
  const handleSubmit = useCallback(async (text) => {
    console.log(`[Post ${postId}] handleSubmit called - isInteractive: ${isInteractive}, apiHealthy: ${apiHealthy}`);
    
    // Only use placeholder if API is truly not available
    if (!apiHealthy) {
      // For non-interactive posts, just add locally
      console.warn(`[Post ${postId}] ⚠️ API not healthy - using placeholder confidence 0.6`);
      const status = determineCommentStatus('NON-TOXIC', 0.6);
      const newComment = {
        text: text,
        username: generateUsername(),
        timestamp: new Date().toISOString(),
        label: 'NON-TOXIC',
        confidence: 0.6,
        finalStatus: status.status,
        id: `local_${Date.now()}`,
        isPending: false,
      };
      console.log(`[Post ${postId}] Local comment added - Confidence:`, newComment.confidence);
      setComments(prev => [newComment, ...prev]);
      setShouldClearInput(true);
      return;
    }
    
    console.log(`[Post ${postId}] ✅ API is healthy - will call backend for real confidence`);

    setIsSubmitting(true);
    const submitTimestamp = new Date().toISOString();
    const tempId = `temp_${Date.now()}`;
    const commentUsername = generateUsername();
    
    // Optimistic update (assume safe until backend responds)
    const optimisticStatus = determineCommentStatus('NON-TOXIC', 0.6);
    const optimisticComment = {
      text: text,
      username: commentUsername,
      timestamp: submitTimestamp,
      label: 'NON-TOXIC',
      confidence: 0.6,
      finalStatus: optimisticStatus.status,
      id: tempId,
      isPending: true,
    };
    
    setComments(prev => [optimisticComment, ...prev]);
    setShouldClearInput(true);
    
    try {
      console.log(`[Post ${postId}] Submitting comment to backend: "${text}"`);
      const result = await submitComment(text);
      
      // Log raw backend response
      console.log(`[Post ${postId}] RAW backend response:`, JSON.stringify(result, null, 2));
      
      // Validate backend response structure
      if (!result || typeof result !== 'object') {
        console.error(`[Post ${postId}] Invalid backend response:`, result);
        throw new Error('Invalid response from backend');
      }
      
      // Validate backend response has required fields
      if (typeof result.label === 'undefined' || result.label === null) {
        console.error(`[Post ${postId}] Backend response missing label!`, result);
        throw new Error('Backend response missing label');
      }
      
      if (typeof result.confidence === 'undefined' || result.confidence === null) {
        console.error(`[Post ${postId}] Backend response missing confidence!`, result);
        throw new Error('Backend response missing confidence value');
      }
      
      // Ensure confidence is a number
      const confidence = typeof result.confidence === 'number' 
        ? result.confidence 
        : parseFloat(result.confidence);
      
      if (isNaN(confidence) || confidence < 0 || confidence > 1) {
        console.error(`[Post ${postId}] Invalid confidence value:`, result.confidence, 'parsed as:', confidence);
        throw new Error(`Invalid confidence value: ${result.confidence}`);
      }
      
      console.log(`[Post ${postId}] ✅ Backend response - Label: "${result.label}", Confidence: ${confidence} (${(confidence * 100).toFixed(1)}%)`);
      console.log(`[Post ${postId}] Previous optimistic confidence was: 0.6 (60.0%)`);
      console.log(`[Post ${postId}] Will update to backend confidence: ${confidence} (${(confidence * 100).toFixed(1)}%)`);
      
      // Determine final status using confidence threshold
      const status = determineCommentStatus(result.label, confidence);
      console.log(`[Post ${postId}] Final status determined: ${status.status}, Should block: ${status.shouldBlock}`);
      
      if (status.shouldBlock) {
        // High confidence TOXIC: Remove optimistic comment and show warning
        setComments(prev => prev.filter(c => c.id !== tempId));
        setShowShake(true);
        setLastResult({ 
          label: result.label, 
          confidence: confidence,
          finalStatus: status.status 
        });
        setShouldClearInput(false);
        
        setTimeout(() => {
          setLastResult(null);
        }, 6000);
      } else {
        // SAFE or REVIEW: Update optimistic comment with final status
        // IMPORTANT: Backend only returns { label, confidence }, not text or timestamp
        setComments(prev => {
          const updated = prev.map(c => {
            if (c.id === tempId) {
              const updatedComment = {
                ...c, // Keep existing text, username, timestamp
                label: result.label, // Backend label
                confidence: confidence, // IMPORTANT: Use actual backend confidence (validated number)
                finalStatus: status.status,
                id: `${text}_${submitTimestamp}`, // Update ID to final format
                isPending: false,
              };
              console.log(`[Post ${postId}] 🔄 Updating comment - OLD confidence: ${c.confidence}, NEW confidence: ${updatedComment.confidence}`);
              return updatedComment;
            }
            return c;
          });
          console.log(`[Post ${postId}] 📝 Comments after update:`, updated.map(c => ({ 
            text: c.text.substring(0, 20), 
            confidence: c.confidence, 
            label: c.label,
            finalStatus: c.finalStatus 
          })));
          return updated;
        });
        console.log(`[Post ${postId}] ✅ Comment updated - Final status: ${status.status}, Confidence: ${confidence} (${(confidence * 100).toFixed(1)}%)`);
      }
    } catch (error) {
      console.error('Error submitting comment:', error);
      setComments(prev => prev.filter(c => c.id !== tempId));
      setShouldClearInput(false);
    } finally {
      setIsSubmitting(false);
    }
  }, [isInteractive, apiHealthy]);

  const handleShakeComplete = useCallback(() => {
    setShowShake(false);
  }, []);

  const handleDismissWarning = () => {
    setLastResult(null);
  };

  const handleCommentClickItem = useCallback((commentId) => {
    setSelectedCommentId(prev => prev === commentId ? null : commentId);
  }, []);

  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg mb-6 shadow-sm overflow-hidden max-w-full">
      {/* Post Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-700">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full ${avatarColor || defaultAvatarColor} flex items-center justify-center text-white font-semibold text-sm`}>
            {avatarInitials || defaultInitials}
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{username}</p>
            {location && (
              <p className="text-xs text-gray-500 dark:text-gray-400">{location}</p>
            )}
          </div>
        </div>
        <button className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200">
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
          </svg>
        </button>
      </div>

      {/* Post Image - 4:5 aspect ratio (Instagram portrait style) */}
      <div className="relative bg-gray-100 dark:bg-gray-800 w-full overflow-hidden" style={{ aspectRatio: '4/5', minHeight: '0' }}>
        <img 
          src={postImage || defaultImage} 
          alt={`Post by ${username}`}
          className="absolute inset-0 w-full h-full object-cover object-center"
          style={{ 
            display: 'block',
            objectFit: 'cover',
            objectPosition: 'center'
          }}
          onError={(e) => {
            e.target.style.display = 'none';
            const parent = e.target.parentElement;
            if (parent) {
              parent.className = 'relative bg-gradient-to-br from-pink-400 to-purple-500 w-full';
              parent.style.aspectRatio = '4/5';
            }
          }}
        />
      </div>

      {/* Post Actions */}
      <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
        <div className="flex items-center gap-4 mb-2">
          <button className="hover:opacity-70 transition-opacity">
            <svg className="w-6 h-6 text-gray-900 dark:text-gray-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
          <button 
            onClick={handleCommentClick}
            className={`transition-all duration-200 hover:opacity-70 hover:scale-110 cursor-pointer ${
              isCommentIconActive ? 'scale-95 opacity-60' : ''
            }`}
            aria-label="Comment"
          >
            <svg 
              className={`w-6 h-6 text-gray-900 dark:text-gray-100 transition-colors ${
                isCommentIconActive ? 'text-instagram-blue dark:text-instagram-blue' : ''
              }`}
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </button>
          <button className="hover:opacity-70 transition-opacity">
            <svg className="w-6 h-6 text-gray-900 dark:text-gray-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342c0 0 2.316-.835 4.316-.835 2 0 4.316.835 4.316.835m0 0a3 3 0 104.95-4.95m-4.95 4.95L12 21l-4.95-4.95m4.95 4.95V9.05" />
            </svg>
          </button>
          <div className="flex-1"></div>
          <button className="hover:opacity-70 transition-opacity">
            <svg className="w-6 h-6 text-gray-900 dark:text-gray-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
            </svg>
          </button>
        </div>
        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{likes} likes</p>
      </div>

      {/* Caption - Enhanced text hierarchy */}
      <div className="px-4 py-3">
        <p className="text-[15px] text-gray-900 dark:text-gray-100 leading-relaxed">
          <span className="font-semibold">{username}</span>{' '}
          <span className="text-gray-900 dark:text-gray-100">{caption}</span>
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 uppercase tracking-wide">{timestamp}</p>
      </div>

      {/* Comment Section - LOCAL to this post */}
      <div 
        ref={commentSectionRef}
        className="border-t border-gray-100 dark:border-gray-700"
      >
        {/* Comment Input */}
        <div className="px-4 py-3">
          <CommentInput 
            ref={commentInputRef}
            onSubmit={handleSubmit} 
            isSubmitting={isSubmitting}
            showShake={showShake}
            onShakeComplete={handleShakeComplete}
            shouldClear={shouldClearInput}
          />
        </div>

        {/* Warning Banner for high-confidence TOXIC comments only */}
        {lastResult && lastResult.finalStatus === 'TOXIC' && (
          <div className="px-4 pb-3">
            <WarningBanner 
              isToxic={true} 
              onDismiss={handleDismissWarning}
              showShake={showShake}
            />
          </div>
        )}

        {/* Comments List */}
        {comments.length > 0 && (
          <div className="px-4 pb-3 border-t border-gray-100 dark:border-gray-700">
            <div className="pt-3">
              <CommentList 
                comments={comments} 
                showPreview={true} 
                maxPreview={3}
                selectedCommentId={selectedCommentId}
                onCommentClick={handleCommentClickItem}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PostCard;
