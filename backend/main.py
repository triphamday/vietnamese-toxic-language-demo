"""
FastAPI backend service for Vietnamese Toxic Language Detection.

This is the main API server that loads a pre-trained PyTorch model
and provides REST and WebSocket endpoints for real-time toxicity classification
of Vietnamese social media comments.

System Architecture:
    - FastAPI: Modern, fast web framework for building APIs
    - WebSocket: Real-time bidirectional communication for streaming
    - PyTorch: Deep learning framework for model inference
    - PhoBERT: Vietnamese BERT model for text encoding
    - Binary Classification: TOXIC vs NON-TOXIC
"""

from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import torch
import os
import sys
import json
import asyncio
from typing import List, Set, Dict
from datetime import datetime

# Add parent directory to path for imports
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from schemas import TextInput, PredictionResponse, StreamMessage
from model.tokenizer import load_tokenizer
from model.model import load_model, predict

# Global variables for model and tokenizer (will be initialized in lifespan)
model = None
tokenizer = None
device = None

# In-memory store for recent predictions (for dashboard polling)
recent_predictions: List[Dict] = []
MAX_RECENT_PREDICTIONS = 100


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Lifespan context manager for FastAPI startup/shutdown events.
    Initializes the model when the app starts.
    """
    # Startup
    global model, tokenizer, device
    try:
        print("="*60)
        print("Initializing model...")
        print("="*60)
        initialize_model()
        print("="*60)
        print("Model initialization complete!")
        print("="*60)
    except Exception as e:
        print(f"\n⚠️ WARNING: Model initialization failed during startup.")
        print(f"The API is starting but prediction endpoints will not work.")
        print(f"Error details: {e}\n")
        import traceback
        traceback.print_exc()
    yield
    # Shutdown (if needed in future)
    pass


# Initialize FastAPI application
app = FastAPI(
    title="Vietnamese Toxic Language Detection API",
    description="REST API for classifying Vietnamese social media comments as toxic or non-toxic",
    version="1.0.0",
    lifespan=lifespan
)

# Enable CORS for dashboard integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# WebSocket connection manager for broadcasting predictions
class ConnectionManager:
    """
    Manages WebSocket connections for real-time streaming.
    
    This class maintains a set of active WebSocket connections and
    provides methods to broadcast messages to all connected clients.
    """
    
    def __init__(self):
        """Initialize connection manager with empty set of connections."""
        self.active_connections: List[WebSocket] = []
    
    async def connect(self, websocket: WebSocket):
        """
        Accept a new WebSocket connection.
        
        Args:
            websocket: WebSocket connection to add
        """
        await websocket.accept()
        self.active_connections.append(websocket)
        print(f"New WebSocket connection. Total connections: {len(self.active_connections)}")
    
    def disconnect(self, websocket: WebSocket):
        """
        Remove a WebSocket connection.
        
        Args:
            websocket: WebSocket connection to remove
        """
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
        print(f"WebSocket disconnected. Total connections: {len(self.active_connections)}")
    
    async def broadcast(self, message: dict):
        """
        Broadcast a message to all connected WebSocket clients.
        
        Args:
            message: Dictionary to send as JSON to all clients
        """
        # Create a copy of connections list to avoid modification during iteration
        disconnected = []
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except Exception as e:
                print(f"Error broadcasting to client: {e}")
                disconnected.append(connection)
        
        # Remove disconnected clients
        for conn in disconnected:
            self.disconnect(conn)

# Global connection manager instance
manager = ConnectionManager()


def initialize_model():
    """
    Initialize the model and tokenizer on application startup.
    
    This function:
        1. Detects available device (CPU/GPU)
        2. Loads the PhoBERT tokenizer
        3. Loads the trained model from checkpoint
        4. Sets model to evaluation mode
    
    Raises:
        Exception: If model or tokenizer loading fails
    """
    global model, tokenizer, device
    
    try:
        # Detect device
        device = "cuda" if torch.cuda.is_available() else "cpu"
        print(f"Using device: {device}")
        
        # Load tokenizer
        print("Loading tokenizer...")
        try:
            tokenizer = load_tokenizer(model_name="vinai/phobert-base")
            print("Tokenizer loaded successfully")
        except Exception as e:
            print(f"ERROR: Failed to load tokenizer: {e}")
            raise
        
        # Load model from checkpoint
        checkpoint_path = os.path.join(
            os.path.dirname(__file__),
            "model",
            "best_model.pth"
        )
        
        print(f"Loading model from: {checkpoint_path}")
        try:
            model = load_model(
                checkpoint_path=checkpoint_path,
                model_name="vinai/phobert-base",
                device=device
            )
            print("Model initialization complete")
        except FileNotFoundError as e:
            print(f"ERROR: Model checkpoint not found: {e}")
            print(f"Please ensure the checkpoint file exists at: {checkpoint_path}")
            raise
        except Exception as e:
            print(f"ERROR: Failed to load model: {e}")
            raise
            
    except Exception as e:
        print(f"\n{'='*60}")
        print("CRITICAL ERROR: Model initialization failed!")
        print(f"Error: {e}")
        print(f"{'='*60}\n")
        print("The API will start but /predict endpoint will not work.")
        print("Please check:")
        print("1. Model checkpoint exists at backend/model/best_model.pth")
        print("2. Internet connection for downloading PhoBERT model")
        print("3. Sufficient disk space and memory")
        print(f"{'='*60}\n")
        # Don't raise - allow API to start even if model fails
        # The /predict endpoint will handle the error gracefully


# Model initialization is now handled in the lifespan context manager above


@app.get("/")
def root():
    """
    Root endpoint for API health check.
    
    Returns:
        Status message confirming API is running
    """
    return {
        "message": "Vietnamese Toxic Language Detection API is running",
        "status": "ready",
        "device": device
    }


@app.get("/health")
def health_check():
    """
    Health check endpoint to verify model is loaded.
    
    Returns:
        Health status with model and device information
    """
    if model is None or tokenizer is None:
        raise HTTPException(status_code=503, detail="Model not loaded")
    
    return {
        "status": "healthy",
        "model_loaded": True,
        "tokenizer_loaded": True,
        "device": device
    }


@app.get("/recent-predictions")
def get_recent_predictions(limit: int = 50):
    """
    Get recent predictions for dashboard polling.
    
    This endpoint allows the dashboard to poll for new predictions
    without needing WebSocket connections.
    
    Args:
        limit: Maximum number of recent predictions to return
        
    Returns:
        List of recent predictions with text, label, confidence, and timestamp
    """
    return {
        "predictions": recent_predictions[:limit],
        "total": len(recent_predictions)
    }


@app.post("/predict", response_model=PredictionResponse)
async def predict_toxicity(input_data: TextInput):
    """
    Main prediction endpoint for toxic language classification.
    
    This endpoint:
        1. Receives Vietnamese text input
        2. Tokenizes the text using PhoBERT tokenizer
        3. Runs inference through the trained model
        4. Returns binary classification result with confidence score
        5. Broadcasts result to all connected WebSocket clients for real-time updates
    
    Args:
        input_data: JSON object containing "text" field with Vietnamese comment
        
    Returns:
        PredictionResponse containing:
            - label: "TOXIC" or "NON-TOXIC"
            - confidence: Confidence score (0.0 to 1.0)
            
    Raises:
        HTTPException: If model is not loaded or inference fails
    """
    # Check if model is loaded
    if model is None or tokenizer is None:
        raise HTTPException(
            status_code=503,
            detail="Model not initialized. Please wait for model to load."
        )
    
    try:
        # Perform prediction
        label, confidence = predict(
            model=model,
            tokenizer=tokenizer,
            text=input_data.text,
            device=device
        )
        
        # Create response
        response = PredictionResponse(
            label=label,
            confidence=confidence
        )
        
        # Store prediction for dashboard polling
        prediction_data = {
            "text": input_data.text,
            "label": label,
            "confidence": confidence,
            "timestamp": datetime.now().isoformat()
        }
        recent_predictions.insert(0, prediction_data)
        # Keep only recent predictions
        if len(recent_predictions) > MAX_RECENT_PREDICTIONS:
            recent_predictions.pop()
        
        # Broadcast to all connected WebSocket clients
        stream_message = StreamMessage(
            text=input_data.text,
            label=label,
            confidence=confidence
        )
        await manager.broadcast(stream_message.dict())
        
        # Optional: Push to Power BI Streaming Dataset (if configured)
        # Uncomment below and set POWER_BI_PUSH_URL environment variable
        # try:
        #     from powerbi_streaming import push_to_powerbi
        #     push_to_powerbi(prediction_data)
        # except:
        #     pass  # Power BI not configured, continue normally
        
        # Return response
        return response
    
    except Exception as e:
        # Log error and return appropriate HTTP error
        print(f"Prediction error: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Error during prediction: {str(e)}"
        )


@app.websocket("/stream")
async def websocket_stream(websocket: WebSocket):
    """
    WebSocket endpoint for real-time streaming of predictions.
    
    This endpoint maintains a persistent connection with clients (dashboard)
    and broadcasts new predictions as they are generated from the /predict endpoint.
    
    Flow:
        1. Client connects via WebSocket
        2. Server accepts connection and adds to connection manager
        3. When /predict endpoint receives a comment, it broadcasts to all WebSocket clients
        4. Dashboard receives real-time updates without polling
    
    Args:
        websocket: WebSocket connection from client
    """
    await manager.connect(websocket)
    try:
        # Keep connection alive and wait for messages
        # The actual broadcasting happens in the /predict endpoint
        while True:
            # Wait for any message from client (ping/pong for keepalive)
            data = await websocket.receive_text()
            # Echo back to confirm connection is alive
            await websocket.send_json({"type": "pong", "message": "Connection alive"})
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        print(f"WebSocket error: {e}")
        manager.disconnect(websocket)


# Run the application (for development)
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
