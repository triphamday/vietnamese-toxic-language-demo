import React, { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react';

/**
 * CommentInput component - Instagram-style comment input with Post button
 * Enhanced with shake animation for toxic comments
 */
const CommentInput = forwardRef(({ onSubmit, isSubmitting, showShake, onShakeComplete, shouldClear }, ref) => {
  const [comment, setComment] = useState('');
  const textareaRef = useRef(null);
  
  // Expose focus method via ref
  useImperativeHandle(ref, () => ({
    focus: () => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        // Add pulse effect
        textareaRef.current.classList.add('animate-pulse-once');
        // Remove after animation
        setTimeout(() => {
          textareaRef.current?.classList.remove('animate-pulse-once');
        }, 600);
      }
    }
  }));

  // Clear input when shouldClear is true (for successful non-toxic posts)
  useEffect(() => {
    if (shouldClear) {
      setComment('');
    }
  }, [shouldClear]);

  // Trigger shake animation when showShake is true
  useEffect(() => {
    if (showShake && textareaRef.current) {
      textareaRef.current.classList.add('animate-shake');
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.classList.remove('animate-shake');
        }
        if (onShakeComplete) {
          onShakeComplete();
        }
      }, 500);
    }
  }, [showShake, onShakeComplete]);

  // Remove pulse class after animation
  useEffect(() => {
    if (textareaRef.current) {
      const handleAnimationEnd = () => {
        textareaRef.current?.classList.remove('animate-pulse-once');
      };
      textareaRef.current.addEventListener('animationend', handleAnimationEnd);
      return () => {
        textareaRef.current?.removeEventListener('animationend', handleAnimationEnd);
      };
    }
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (comment.trim() && !isSubmitting) {
      onSubmit(comment.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <textarea
        ref={textareaRef}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Add a comment..."
        className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-lg text-sm 
                   focus:outline-none focus:ring-2 focus:ring-instagram-blue focus:border-transparent
                   resize-none bg-gray-50 dark:bg-gray-800 focus:bg-white dark:focus:bg-gray-800
                   text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400
                   transition-all duration-200"
        rows="3"
        disabled={isSubmitting}
      />
      
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={!comment.trim() || isSubmitting}
          className="px-6 py-2 bg-instagram-blue hover:bg-instagram-blue-hover 
                   text-white font-semibold text-sm rounded-lg
                   disabled:opacity-50 disabled:cursor-not-allowed
                   transition-all duration-200 shadow-sm relative"
        >
          {isSubmitting ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Posting...
            </span>
          ) : (
            'Post'
          )}
        </button>
      </div>
    </form>
  );
});

CommentInput.displayName = 'CommentInput';

export default CommentInput;

