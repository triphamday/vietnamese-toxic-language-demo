# Frontend Architecture - High-Fidelity Social Media Demo

## Component Structure

### 1. **App.jsx** (Main Application)
- **Role**: Root component, manages application state and data flow
- **Responsibilities**:
  - API health monitoring
  - WebSocket connection management
  - Comment submission handling
  - State management (comments, feedback, connection status)
  - Layout orchestration

### 2. **Navbar.jsx** (Top Navigation)
- **Role**: Instagram-style sticky header
- **Features**:
  - Platform logo and brand name ("VietSocial")
  - Live status indicator (green dot + "Live" badge)
  - Sticky positioning for always-visible navigation

### 3. **PostCard.jsx** (Featured Static Post)
- **Role**: Visual authenticity element
- **Purpose**: Makes the platform look like a real social media feed
- **Content**:
  - Fake username and location
  - Scenic image (Unsplash placeholder)
  - Like/comment/share icons (visual only)
  - Caption text
  - Timestamp
- **Note**: This is static and does not interact with the backend

### 4. **CommentInput.jsx** (Comment Submission)
- **Role**: User input for posting comments
- **Features**:
  - Instagram-style textarea
  - "Post" button with loading state
  - Form validation
  - Connects to backend API

### 5. **CommentList.jsx** (Comments Display)
- **Role**: Display all user comments
- **Features**:
  - Avatar circles with gradient backgrounds
  - Username display
  - Comment text with proper formatting
  - Relative timestamps ("5m ago", "2h ago")
  - Toxicity badges (TOXIC/SAFE)
  - Hover effects for better UX

### 6. **WarningBanner.jsx** (User Feedback)
- **Role**: Show moderation feedback to users
- **Two States**:
  - **NON-TOXIC**: Subtle green success message
  - **TOXIC**: Clear warning banner with explicit message
- **Purpose**: Inform users about content moderation decisions

---

## Data Flow

```
User Types Comment
    ↓
CommentInput Component
    ↓
App.jsx (handleSubmit)
    ↓
FastAPI Backend (/predict)
    ↓
┌─────────────────────────┐
│ 1. Returns prediction   │
│ 2. Broadcasts via WS    │
└─────────────────────────┘
    ↓
App.jsx receives result
    ↓
┌─────────────────────────┐
│ 1. Add to comments list │
│ 2. Show WarningBanner   │
│ 3. Update UI            │
└─────────────────────────┘
    ↓
CommentList displays new comment
```

---

## Design Philosophy

### Fake Post + Real Comments
- **Fake Post**: Static visual element at the top
  - Purpose: Makes the platform look authentic
  - Does NOT connect to backend
  - Provides visual context (like a real Instagram feed)
  
- **Real Comments**: Dynamic, backend-connected
  - Purpose: Demonstrates actual toxicity detection
  - Connects to FastAPI backend
  - Updates in real-time via WebSocket
  - Shows actual ML predictions

### Why This Design Works for Academic Demo

1. **Visual Authenticity**: 
   - Looks like a real platform, not a prototype
   - Professional appearance for thesis screenshots
   - Instantly recognizable as social media

2. **Clear Separation**:
   - Fake post = visual context
   - Real comments = functional demo
   - Easy to explain in thesis defense

3. **User Experience**:
   - Familiar Instagram-like interface
   - Clear feedback for moderation decisions
   - Real-time updates show system responsiveness

4. **Academic Appropriateness**:
   - Demonstrates practical application
   - Shows integration of ML model
   - Professional presentation quality

---

## Technical Implementation

### Real-time Updates
- WebSocket connection to `ws://localhost:8000/stream`
- Automatic reconnection on disconnect
- Comments appear instantly without page reload

### State Management
- React hooks (useState, useEffect, useRef)
- Local state for comments list
- Session-based (resets on refresh)

### Styling
- Tailwind CSS utility classes
- Instagram-inspired color palette
- Responsive design (mobile-first)
- Smooth transitions and hover effects

---

## File Structure

```
frontend/src/
├── components/
│   ├── Navbar.jsx          # Top navigation bar
│   ├── PostCard.jsx        # Static featured post
│   ├── CommentInput.jsx    # Comment submission form
│   ├── CommentList.jsx      # Comments display
│   └── WarningBanner.jsx   # User feedback banner
├── utils/
│   ├── api.js              # REST API client
│   └── websocket.js        # WebSocket connection
├── App.jsx                 # Main application
├── main.jsx                # React entry point
└── index.css               # Global styles
```

---

## Key Features for Thesis Demo

1. **High Visual Fidelity**: Looks like a real social media platform
2. **Clear User Feedback**: Explicit warnings for TOXIC content
3. **Real-time Updates**: Demonstrates live system integration
4. **Professional Design**: Suitable for academic presentation
5. **Component Architecture**: Clean, maintainable code for thesis appendix


