/**
 * WebSocket utility for real-time comment streaming
 */

const WS_URL = 'ws://localhost:8000/stream';

/**
 * Create and manage WebSocket connection
 * @param {Function} onMessage - Callback for received messages
 * @returns {WebSocket} WebSocket instance
 */
export const createWebSocketConnection = (onMessage) => {
  const ws = new WebSocket(WS_URL);

  ws.onopen = () => {
    console.log('WebSocket connected');
    // Send ping to keep connection alive
    ws.send(JSON.stringify({ type: 'ping' }));
  };

  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      
      // Skip pong messages
      if (data.type === 'pong') {
        return;
      }
      
      // Call callback with prediction data
      if (onMessage && data.text && data.label) {
        onMessage(data);
      }
    } catch (error) {
      console.error('Error parsing WebSocket message:', error);
    }
  };

  ws.onerror = (error) => {
    console.error('WebSocket error:', error);
  };

  ws.onclose = () => {
    console.log('WebSocket disconnected');
  };

  return ws;
};

/**
 * Close WebSocket connection
 * @param {WebSocket} ws - WebSocket instance to close
 */
export const closeWebSocketConnection = (ws) => {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.close();
  }
};


