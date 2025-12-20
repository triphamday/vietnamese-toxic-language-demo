# Vietnamese Social Media Frontend

React + Tailwind CSS frontend for the Vietnamese Toxic Language Detection demo system.

## Features

- Instagram-inspired UI design
- Real-time comment feed via WebSocket
- Instant toxicity classification feedback
- Mobile-first responsive layout
- Light mode only

## Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **WebSocket** - Real-time updates

## Setup

### Prerequisites

- Node.js 18+ and npm
- Backend API running on `http://localhost:8000`

### Installation

```bash
cd frontend
npm install
```

### Development

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

### Build for Production

```bash
npm run build
npm run preview
```

## Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── Header.jsx          # Top navigation bar
│   │   ├── CommentCard.jsx     # Individual comment display
│   │   ├── CommentInput.jsx     # Comment input form
│   │   └── WarningBanner.jsx   # User feedback banner
│   ├── utils/
│   │   ├── api.js              # REST API client
│   │   └── websocket.js        # WebSocket connection
│   ├── App.jsx                 # Main application component
│   ├── main.jsx                # React entry point
│   └── index.css               # Global styles
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

## Component Architecture

### App.jsx
Main application component that:
- Manages application state (comments, API health, WebSocket)
- Handles comment submission
- Coordinates real-time updates
- Renders layout structure

### Header.jsx
Simple header component with platform name and subtitle.

### CommentInput.jsx
Form component for submitting new comments:
- Textarea input
- Post button (Instagram blue)
- Loading state handling

### CommentCard.jsx
Displays individual comments with:
- Avatar (gradient circle with initials)
- Username
- Timestamp (relative time formatting)
- Comment text

### WarningBanner.jsx
User feedback component:
- Success message for NON-TOXIC comments
- Warning banner for TOXIC comments
- Dismissible

## API Integration

### REST Endpoints
- `GET /health` - Health check
- `POST /predict` - Submit comment for classification
- `GET /recent-predictions` - Fetch recent comments

### WebSocket
- `ws://localhost:8000/stream` - Real-time comment stream

## Features

### Real-time Updates
- WebSocket connection to backend
- Automatic reconnection on disconnect
- New comments appear instantly in feed

### User Feedback
- **NON-TOXIC**: Subtle green success message
- **TOXIC**: Clear warning banner with community guidelines message

### Responsive Design
- Mobile-first layout
- Max-width container (2xl)
- Touch-friendly interactions

## Development Notes

- WebSocket connection is established automatically when backend is available
- Comments are stored in React state (in-memory, resets on refresh)
- Usernames are randomly generated for demo purposes
- Timestamps use relative time formatting (e.g., "5m ago", "2h ago")


