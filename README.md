# Vietnamese Toxic Language Detection System

A complete real-time demo system for Vietnamese toxic language detection on social media, developed as part of an undergraduate thesis project.

## 📋 Overview

This system simulates a complete social media moderation pipeline with real-time streaming. It consists of:

- **Frontend**: Social media-like interface where users post Vietnamese comments
- **Backend API**: FastAPI service with PyTorch model inference and WebSocket streaming
- **Moderator Dashboard**: Real-time Streamlit dashboard that receives predictions via WebSocket
- **Model**: PhoBERT-based binary classifier (TOXIC vs NON-TOXIC)

## 🏗️ Project Structure

```
toxic_thesis_demo/
├── backend/
│   ├── main.py              # FastAPI app with REST + WebSocket endpoints
│   ├── schemas.py           # Pydantic models for request/response/streaming
│   ├── requirements.txt     # Backend dependencies
│   └── model/
│       ├── model.py         # Model architecture and checkpoint loading
│       ├── tokenizer.py     # PhoBERT tokenizer wrapper
│       └── best_model.pth   # Pre-trained model checkpoint (required)
│
├── frontend/
│   └── app.py               # Social media demo UI (Streamlit)
│
├── dashboard/
│   └── app.py               # Real-time moderator dashboard (Streamlit + WebSocket)
│
├── requirements.txt         # Global dependencies
└── README.md               # This file
```

## 🔄 System Architecture & Data Flow

### Real-time Streaming Flow

```
┌─────────────┐         ┌──────────────┐         ┌─────────────┐
│   Frontend  │  POST   │   Backend    │ WebSocket│  Dashboard  │
│  (Streamlit)│ ──────> │  (FastAPI)   │ ───────> │ (Streamlit) │
│             │         │              │         │             │
│ User posts  │         │ 1. Receives  │         │ Receives    │
│  comment    │         │    comment   │         │ predictions │
│             │         │ 2. Runs ML   │         │ in real-time│
│             │         │    inference  │         │             │
│             │         │ 3. Broadcasts │         │ Updates UI  │
│             │         │    via WS     │         │ automatically│
└─────────────┘         └──────────────┘         └─────────────┘
```

### How Components Interact

1. **Frontend → Backend**: User posts a comment via HTTP POST to `/predict`
2. **Backend Processing**: 
   - Tokenizes Vietnamese text using PhoBERT
   - Runs model inference
   - Returns prediction to frontend
   - **Simultaneously broadcasts** result to all connected WebSocket clients
3. **Backend → Dashboard**: Prediction is streamed via WebSocket to dashboard
4. **Dashboard**: Receives real-time updates and displays in live feed table

## 🚀 Quick Start

### Prerequisites

- Python 3.8 or higher
- PyTorch (CPU or GPU version)
- Model checkpoint file: `backend/model/best_model.pth`

### Installation

1. **Clone or navigate to the project directory:**
   ```bash
   cd toxic_thesis_demo
   ```

2. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Verify model checkpoint exists:**
   ```bash
   ls backend/model/best_model.pth
   ```
   If the file doesn't exist, place your trained model checkpoint in this location.

### Running the System

#### Step 1: Start the Backend API

```bash
cd backend
python main.py
```

The API will start on `http://localhost:8000`

- API Documentation: `http://localhost:8000/docs`
- Health Check: `http://localhost:8000/health`
- WebSocket Endpoint: `ws://localhost:8000/stream`

#### Step 2: Start the Frontend (Social Media Demo)

Open a **new terminal**:

```bash
cd frontend
streamlit run app.py
```

The frontend will open at `http://localhost:8501` (or next available port)

#### Step 3: Start the Moderator Dashboard

Open **another new terminal**:

```bash
cd dashboard
streamlit run app.py
```

The dashboard will open at `http://localhost:8502` (or next available port)

**Note**: You can run frontend and dashboard simultaneously as they use different ports.

## 📡 API Endpoints

### POST `/predict`

Classify Vietnamese text as toxic or non-toxic. **Automatically broadcasts result via WebSocket** to all connected dashboard clients.

**Request:**
```json
{
  "text": "Bình luận tiếng Việt cần kiểm tra"
}
```

**Response:**
```json
{
  "label": "TOXIC",
  "confidence": 0.85
}
```

**cURL Example:**
```bash
curl -X POST "http://localhost:8000/predict" \
     -H "Content-Type: application/json" \
     -d '{"text": "Bình luận của bạn"}'
```

### WebSocket `/stream`

Real-time streaming endpoint for dashboard clients. Maintains persistent connection and broadcasts new predictions as they are generated.

**Connection:**
```python
import websockets
import json

async with websockets.connect("ws://localhost:8000/stream") as websocket:
    while True:
        message = await websocket.recv()
        data = json.loads(message)
        # data contains: {"text": "...", "label": "TOXIC", "confidence": 0.85}
```

**Message Format:**
```json
{
  "text": "Original Vietnamese comment",
  "label": "TOXIC" | "NON-TOXIC",
  "confidence": 0.85
}
```

### GET `/health`

Check API health and model status.

**Response:**
```json
{
  "status": "healthy",
  "model_loaded": true,
  "tokenizer_loaded": true,
  "device": "cpu"
}
```

## 🎯 Usage

### Complete Demo Workflow

1. **Start all three services** (backend, frontend, dashboard)
2. **Open the Frontend** (social media demo)
   - Post Vietnamese comments as if you're a user
   - Each comment is automatically sent to backend for classification
3. **Open the Dashboard** (moderator view)
   - Watch comments appear in real-time as they're posted
   - See color-coded results (red=toxic, green=non-toxic)
   - View confidence scores and statistics
4. **Observe the streaming**: Comments flow from frontend → backend → dashboard instantly

### Using the Frontend (Social Media Demo)

1. Open the frontend application in your browser
2. Type a Vietnamese comment in the text area
3. Click "Post Comment" button
4. Comment is immediately classified and sent to moderation system
5. View your comment history with classification results

### Using the Dashboard (Moderator View)

1. Open the dashboard application
2. Dashboard automatically connects to backend via WebSocket
3. As comments are posted from frontend, they appear in real-time
4. Review each comment:
   - **Red border**: TOXIC (requires moderation action)
   - **Green border**: NON-TOXIC (safe to publish)
5. Check confidence scores and overall statistics

### Using the API Directly

```python
import requests

response = requests.post(
    "http://localhost:8000/predict",
    json={"text": "Bình luận tiếng Việt"}
)

result = response.json()
print(f"Label: {result['label']}")
print(f"Confidence: {result['confidence']:.2%}")
```

## 🔧 Technical Details

### Model Architecture

- **Encoder**: PhoBERT-base (`vinai/phobert-base`)
- **Classification Head**: Linear layer with dropout
- **Output**: Binary classification (TOXIC/NON-TOXIC)
- **Confidence**: Softmax probability

### System Requirements

- **CPU**: Any modern processor (GPU optional but recommended)
- **RAM**: Minimum 4GB (8GB recommended)
- **Storage**: ~2GB for model and dependencies

### Device Detection

The system automatically detects and uses:
- GPU (CUDA) if available
- CPU as fallback

## 📝 Code Structure

### Backend Components

- **`main.py`**: FastAPI application with model initialization and prediction endpoint
- **`schemas.py`**: Pydantic models for type-safe API communication
- **`model/model.py`**: PyTorch model architecture and checkpoint loading
- **`model/tokenizer.py`**: PhoBERT tokenizer wrapper for text preprocessing

### Frontend Components

- **`frontend/app.py`**: Social media demo interface where users post comments

### Dashboard Components

- **`dashboard/app.py`**: Real-time moderator dashboard with WebSocket integration for live updates

## 🐛 Troubleshooting

### Model Not Loading

**Error**: `FileNotFoundError: Checkpoint file not found`

**Solution**: Ensure `backend/model/best_model.pth` exists and contains your trained model weights.

### API Connection Error

**Error**: Dashboard shows "API Connection Error"

**Solution**: 
1. Verify backend is running on port 8000
2. Check firewall settings
3. Ensure no other service is using port 8000

### CUDA/GPU Issues

**Error**: CUDA out of memory or device errors

**Solution**: The system automatically falls back to CPU. To force CPU mode, modify `backend/main.py` to set `device = "cpu"`.

## 🎓 Academic Context & Design Rationale

This system is designed for:
- **Thesis Topic**: Vietnamese Toxic Language Detection on Social Media
- **Task**: Binary classification (TOXIC vs NON-TOXIC)
- **Model**: Pre-trained PyTorch checkpoint
- **Purpose**: Academic demonstration for thesis defense

### Why This Architecture?

1. **Real-world Simulation**: The three-component architecture (frontend → backend → dashboard) mimics actual social media moderation pipelines, demonstrating practical applicability.

2. **Real-time Streaming**: WebSocket-based streaming shows how ML predictions can be integrated into live systems, a key requirement for social media platforms.

3. **Academic Demonstration**: 
   - Shows end-to-end system integration
   - Demonstrates real-time ML inference
   - Provides visual, interactive demo suitable for thesis defense
   - Clean separation of concerns (UI, API, ML model)

4. **Lightweight & Academic**: Uses FastAPI WebSocket (native, no Kafka/Spark) - perfect for thesis demo without over-engineering.

5. **Visual Impact**: The real-time feed in the dashboard creates an engaging demonstration that clearly shows the model working in a simulated production environment.

## 📄 License

This project is developed for academic purposes as part of an undergraduate thesis.

## 👤 Author

Developed for undergraduate thesis defense.

---

**Note**: This is a demo system for academic purposes. For production use, additional considerations such as security, scalability, and error handling should be implemented.

