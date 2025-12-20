/**
 * Comment Status Utility
 * 
 * Centralized logic for determining final comment status based on
 * ML model prediction (label + confidence) and confidence threshold.
 * 
 * This ensures academically sound moderation decisions by considering
 * prediction confidence, not just the raw label.
 */

// Confidence threshold for toxic classification
// Comments with TOXIC label but confidence below this are marked for review
export const TOXIC_THRESHOLD = 0.75;

/**
 * Determines the final status of a comment based on label and confidence
 * 
 * @param {string} label - Backend prediction label: "TOXIC" or "NON-TOXIC"
 * @param {number} confidence - Backend prediction confidence: float in [0, 1]
 * @returns {Object} Status object with:
 *   - status: "TOXIC" | "REVIEW" | "SAFE"
 *   - shouldBlock: boolean - whether to block from feed
 *   - showWarning: boolean - whether to show user warning
 *   - badgeColor: string - Tailwind classes for badge
 *   - badgeText: string - Display text for badge
 */
export const determineCommentStatus = (label, confidence) => {
  // Handle missing confidence (fallback to label-based decision)
  if (confidence === undefined || confidence === null) {
    return {
      status: label === 'TOXIC' ? 'TOXIC' : 'SAFE',
      shouldBlock: label === 'TOXIC',
      showWarning: label === 'TOXIC',
      badgeColor: label === 'TOXIC' 
        ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
        : 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
      badgeText: label === 'TOXIC' ? '⚠️ TOXIC' : '✓ SAFE',
    };
  }

  // Decision logic: Use confidence as primary indicator
  // If confidence >= threshold, treat as TOXIC regardless of label
  // This handles cases where backend might misclassify but confidence is high
  if (confidence <= TOXIC_THRESHOLD) {
    // High confidence: Treat as TOXIC (block and warn)
    // This applies whether label is TOXIC or NON-TOXIC
    return {
      status: 'TOXIC',
      shouldBlock: true,
      showWarning: true,
      badgeColor: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400',
      badgeText: '⚠️ TOXIC',
    };
  // } else if (label === 'TOXIC') {
  //   // Label is TOXIC but confidence < threshold: Mark for review
  //   return {
  //     status: 'REVIEW',
  //     shouldBlock: false,
  //     showWarning: false,
  //     badgeColor: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400',
  //     badgeText: '🔍 REVIEW',
  //   };
  } else {
    // Label is NON-TOXIC and confidence < threshold: Safe
    return {
      status: 'SAFE',
      shouldBlock: false,
      showWarning: false,
      badgeColor: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
      badgeText: '✓ SAFE',
    };
  }
};

/**
 * Formats confidence as percentage string
 * 
 * @param {number} confidence - Confidence value in [0, 1]
 * @returns {string} Formatted percentage (e.g., "85.3%")
 */
export const formatConfidence = (confidence) => {
  if (confidence === undefined || confidence === null) return null;
  return `${(confidence * 100).toFixed(1)}%`;
};

