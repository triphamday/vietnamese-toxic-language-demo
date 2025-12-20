import React, { useState, useEffect, useRef, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import SuggestionsSidebar from './components/SuggestionsSidebar';
import PostCard from './components/PostCard';
import { checkHealth } from './utils/api';
import { createWebSocketConnection, closeWebSocketConnection } from './utils/websocket';

function App() {
  const [apiHealthy, setApiHealthy] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);
  const [handlerReady, setHandlerReady] = useState(false);
  const wsRef = useRef(null);
  const demoPostCommentHandlerRef = useRef(null);

  // Check API health on mount
  useEffect(() => {
    const checkApi = async () => {
      const healthy = await checkHealth();
      setApiHealthy(healthy);
    };
    checkApi();
    
    // Check every 10 seconds
    const interval = setInterval(checkApi, 10000);
    return () => clearInterval(interval);
  }, []);

  // WebSocket comment handler for demo post
  const setupDemoPostCommentHandler = useCallback((handler) => {
    demoPostCommentHandlerRef.current = handler;
    setHandlerReady(!!handler);
  }, []);

  // WebSocket connection for real-time updates (for demo post only)
  useEffect(() => {
    if (apiHealthy && handlerReady && !wsRef.current && demoPostCommentHandlerRef.current) {
      const ws = createWebSocketConnection((data) => {
        // Forward to demo post's handler
        if (demoPostCommentHandlerRef.current) {
          demoPostCommentHandlerRef.current(data);
        }
      });
      wsRef.current = ws;

      ws.onopen = () => {
        setWsConnected(true);
      };

      ws.onclose = () => {
        setWsConnected(false);
        wsRef.current = null;
        setTimeout(() => {
          if (apiHealthy && demoPostCommentHandlerRef.current) {
            const newWs = createWebSocketConnection((data) => {
              if (demoPostCommentHandlerRef.current) {
                demoPostCommentHandlerRef.current(data);
              }
            });
            wsRef.current = newWs;
            newWs.onopen = () => setWsConnected(true);
            newWs.onclose = () => setWsConnected(false);
          }
        }, 3000);
      };

      return () => {
        closeWebSocketConnection(ws);
        wsRef.current = null;
      };
    }
  }, [apiHealthy, handlerReady]);

  // Static posts data - Instagram-style feed
  const staticPosts = [
    {
      id: 'post-1',
      postImage: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=614&h=767&fit=crop&crop=face",
      username: "kyliejenner",
      location: "Los Angeles, CA",
      caption: "💄 New looks coming soon",
      likes: "2.1M",
      timestamp: "5 hours ago",
      avatarInitials: "KJ",
      avatarColor: "bg-gradient-to-br from-pink-500 to-rose-500",
    },
    {
      id: 'post-2',
      postImage: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=614&h=767&fit=crop&crop=face",
      username: "kyliecosmetics",
      location: "Beverly Hills",
      caption: "Weekend vibes ✨",
      likes: "892k",
      timestamp: "1 day ago",
      avatarInitials: "KC",
      avatarColor: "bg-gradient-to-br from-purple-500 to-pink-500",
    },
    {
      id: 'post-3',
      postImage: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=614&h=767&fit=crop&crop=face",
      username: "kylie_style",
      location: null,
      caption: "Feeling grateful today 🤍",
      likes: "1.5M",
      timestamp: "2 days ago",
      avatarInitials: "KS",
      avatarColor: "bg-gradient-to-br from-rose-400 to-pink-400",
    },
    // Original demo post (interactive)
    {
      id: 'post-demo',
      postImage: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=614&h=767&fit=crop&crop=center",
      username: "vietnam_travel",
      location: "Hà Nội, Việt Nam",
      caption: "Khám phá vẻ đẹp của Việt Nam 🇻🇳 Mỗi góc phố đều ẩn chứa những câu chuyện riêng. #Vietnam #Travel #Culture",
      likes: "12.5k",
      timestamp: "2 hours ago",
      avatarInitials: "VT",
      avatarColor: "bg-gradient-to-br from-blue-400 to-purple-500",
      isInteractive: true,
    },
    {
      id: 'post-4',
      postImage: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=614&h=767&fit=crop&crop=face",
      username: "kyliejenner",
      location: "Miami, FL",
      caption: "Summer collection is here 🌴",
      likes: "3.2M",
      timestamp: "3 days ago",
      avatarInitials: "KJ",
      avatarColor: "bg-gradient-to-br from-pink-500 to-rose-500",
    },
    {
      id: 'post-5',
      postImage: "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=614&h=767&fit=crop&crop=face",
      username: "kyliecosmetics",
      location: null,
      caption: "New drop alert! 🎉",
      likes: "1.8M",
      timestamp: "4 days ago",
      avatarInitials: "KC",
      avatarColor: "bg-gradient-to-br from-purple-500 to-pink-500",
    },
    {
      id: 'post-6',
      postImage: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=614&h=767&fit=crop&crop=face",
      username: "kylie_style",
      location: "New York, NY",
      caption: "Behind the scenes 📸",
      likes: "956k",
      timestamp: "5 days ago",
      avatarInitials: "KS",
      avatarColor: "bg-gradient-to-br from-rose-400 to-pink-400",
    },
  ];

  // Backend connection error screen
  if (!apiHealthy) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 max-w-md w-full border border-gray-200 dark:border-gray-700">
          <div className="text-center">
            <svg className="mx-auto h-12 w-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <h2 className="mt-4 text-lg font-semibold text-gray-900 dark:text-gray-100">Backend Connection Error</h2>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              The FastAPI backend service is not running or not accessible.
            </p>
            <p className="mt-4 text-xs text-gray-500 dark:text-gray-500">
              Please ensure the backend is running:<br />
              <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-gray-900 dark:text-gray-100">cd backend && python main.py</code>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex">
      {/* Left Sidebar Navigation */}
      <Sidebar />
      
      {/* Main Content Area - Three Column Layout */}
      <div className="flex-1 flex justify-center ml-[244px] mr-[319px]">
        <main className="w-full max-w-[614px] px-4 py-8">
          {/* Instagram Feed - Multiple posts, each with its own comment section */}
          {staticPosts.map((post) => (
            <PostCard
              key={post.id}
              postId={post.id}
              postImage={post.postImage}
              username={post.username}
              location={post.location}
              caption={post.caption}
              likes={post.likes}
              timestamp={post.timestamp}
              avatarInitials={post.avatarInitials}
              avatarColor={post.avatarColor}
              isInteractive={post.isInteractive || false}
              apiHealthy={apiHealthy}
              wsConnected={wsConnected}
              onNewComment={post.isInteractive ? setupDemoPostCommentHandler : null}
            />
          ))}
        </main>
      </div>

      {/* Right Sidebar - Suggestions */}
      <div className="fixed right-0 top-0 h-screen overflow-y-auto">
        <SuggestionsSidebar />
      </div>
    </div>
  );
}

export default App;
