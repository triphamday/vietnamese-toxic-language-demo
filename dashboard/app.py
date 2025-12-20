"""
Streamlit real-time moderator dashboard for Vietnamese Toxic Language Detection.

This dashboard connects to the FastAPI backend via WebSocket to receive
real-time predictions as comments are submitted from the frontend.
It displays a continuously updated table of all classified comments
with color-coded results for quick moderation decisions.

Features:
    - WebSocket connection for real-time streaming
    - Live comment feed with automatic updates
    - Color-coded toxicity indicators
    - Confidence score visualization
    - Clean, professional UI for thesis presentation
"""

import streamlit as st
import requests
import json
from datetime import datetime
from typing import List, Dict, Optional
import time

# Page configuration
st.set_page_config(
    page_title="Moderator Dashboard - Real-time",
    page_icon="🛡️",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Custom CSS for dashboard styling
st.markdown("""
    <style>
        .dashboard-header {
            font-size: 2.5rem;
            font-weight: bold;
            color: #1f77b4;
            text-align: center;
            margin-bottom: 0.5rem;
        }
        .sub-header {
            font-size: 1.2rem;
            color: #666;
            text-align: center;
            margin-bottom: 2rem;
        }
        .toxic-row {
            background-color: #ffebee !important;
            border-left: 4px solid #f44336;
        }
        .non-toxic-row {
            background-color: #e8f5e9 !important;
            border-left: 4px solid #4caf50;
        }
        .status-indicator {
            display: inline-block;
            width: 12px;
            height: 12px;
            border-radius: 50%;
            margin-right: 8px;
        }
        .status-online {
            background-color: #4caf50;
            animation: pulse 2s infinite;
        }
        .status-offline {
            background-color: #f44336;
        }
        @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
        }
    </style>
""", unsafe_allow_html=True)

# Configuration
API_URL = "http://localhost:8000"
WS_URL = "ws://localhost:8000/stream"
HEALTH_ENDPOINT = f"{API_URL}/health"


def check_api_health() -> bool:
    """
    Check if the FastAPI backend is running and healthy.
    
    Returns:
        True if API is healthy, False otherwise
    """
    try:
        response = requests.get(HEALTH_ENDPOINT, timeout=2)
        return response.status_code == 200
    except:
        return False


# Initialize session state
if 'comments' not in st.session_state:
    st.session_state.comments: List[Dict] = []
if 'last_check_time' not in st.session_state:
    st.session_state.last_check_time = 0
if 'seen_comment_ids' not in st.session_state:
    st.session_state.seen_comment_ids = set()  # Track seen comments to avoid duplicates


def fetch_recent_predictions() -> List[Dict]:
    """
    Fetch recent predictions from backend API.
    
    Returns:
        List of prediction dictionaries
    """
    try:
        response = requests.get(
            f"{API_URL}/recent-predictions",
            params={"limit": 100},
            timeout=2
        )
        if response.status_code == 200:
            data = response.json()
            return data.get("predictions", [])
    except Exception as e:
        print(f"Error fetching predictions: {e}")
    return []


def update_comments_from_backend():
    """Poll backend for new predictions and update comments list."""
    current_time = time.time()
    # Poll every 1 second
    if current_time - st.session_state.last_check_time >= 1.0:
        predictions = fetch_recent_predictions()
        
        # Add new predictions that we haven't seen
        for pred in predictions:
            # Create unique ID from text + timestamp
            comment_id = f"{pred.get('text', '')}_{pred.get('timestamp', '')}"
            
            if comment_id not in st.session_state.seen_comment_ids:
                # Format timestamp for display
                try:
                    ts = pred.get('timestamp', '')
                    if 'T' in ts:
                        dt = datetime.fromisoformat(ts.replace('Z', '+00:00'))
                        pred['timestamp'] = dt.strftime("%Y-%m-%d %H:%M:%S")
                except:
                    pred['timestamp'] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                
                st.session_state.comments.insert(0, pred)
                st.session_state.seen_comment_ids.add(comment_id)
        
        st.session_state.last_check_time = current_time


def main():
    """Main dashboard interface."""
    
    # Header
    st.markdown('<p class="dashboard-header">🛡️ Real-time Moderator Dashboard</p>', 
                unsafe_allow_html=True)
    st.markdown('<p class="sub-header">Vietnamese Toxic Language Detection System</p>', 
                unsafe_allow_html=True)
    
    # Check API health
    api_healthy = check_api_health()
    
    # Poll for new predictions
    if api_healthy:
        update_comments_from_backend()
    
    # Status bar
    col1, col2, col3 = st.columns([1, 1, 1])
    with col1:
        if api_healthy:
            st.success("✅ Backend API: Online")
        else:
            st.error("❌ Backend API: Offline")
    
    with col2:
        if api_healthy:
            st.success("✅ Polling: Active")
        else:
            st.warning("⚠️ Polling: Inactive")
    
    with col3:
        total_comments = len(st.session_state.comments)
        st.metric("Total Comments", total_comments)
    
    st.divider()
    
    # Main content area
    col_left, col_right = st.columns([3, 1])
    
    with col_left:
        st.markdown("### 📋 Live Comment Feed")
        
        if not api_healthy:
            st.error("⚠️ **Backend Not Available**")
            st.warning(
                "The FastAPI backend service is not running.\n\n"
                "Please start the backend:\n"
                "```bash\ncd backend\npython main.py\n```"
            )
            st.stop()
        
        if len(st.session_state.comments) == 0:
            st.info("📭 No comments received yet. Waiting for comments from the frontend...")
            st.markdown("""
            **How to test:**
            1. Open the frontend application
            2. Post a Vietnamese comment
            3. Results will appear here in real-time
            """)
        else:
            # Display comments in a table format
            for idx, comment in enumerate(st.session_state.comments[:50]):  # Show latest 50
                # Determine styling based on label
                is_toxic = comment.get("label") == "TOXIC"
                row_class = "toxic-row" if is_toxic else "non-toxic-row"
                label_color = "#f44336" if is_toxic else "#4caf50"
                label_icon = "⚠️" if is_toxic else "✅"
                
                # Create expandable section for each comment
                with st.expander(
                    f"{label_icon} [{comment.get('label', 'UNKNOWN')}] "
                    f"{comment.get('text', '')[:50]}...",
                    expanded=(idx < 3)  # Expand first 3 comments
                ):
                    col_text, col_meta = st.columns([2, 1])
                    
                    with col_text:
                        st.markdown(f"**Comment:** {comment.get('text', 'N/A')}")
                    
                    with col_meta:
                        st.markdown(f"**Timestamp:** {comment.get('timestamp', 'N/A')}")
                        st.markdown(f"**Label:** <span style='color: {label_color}; font-weight: bold;'>{comment.get('label', 'N/A')}</span>", 
                                   unsafe_allow_html=True)
                        st.markdown(f"**Confidence:** {comment.get('confidence', 0):.1%}")
                        
                        # Confidence bar
                        confidence = comment.get('confidence', 0)
                        st.progress(confidence)
            
            # Auto-refresh placeholder (will be handled by streamlit's auto-refresh)
            st.empty()
    
    with col_right:
        st.markdown("### 📊 Statistics")
        
        # Calculate statistics
        total = len(st.session_state.comments)
        toxic_count = sum(1 for c in st.session_state.comments if c.get("label") == "TOXIC")
        non_toxic_count = total - toxic_count
        
        if total > 0:
            st.metric("Total Comments", total)
            st.metric("Toxic", toxic_count, delta=None)
            st.metric("Non-Toxic", non_toxic_count, delta=None)
            
            # Pie chart data
            if toxic_count > 0 or non_toxic_count > 0:
                import pandas as pd
                chart_data = pd.DataFrame({
                    'Category': ['Toxic', 'Non-Toxic'],
                    'Count': [toxic_count, non_toxic_count]
                })
                st.bar_chart(chart_data.set_index('Category'))
        else:
            st.info("No data yet")
        
        st.divider()
        
        st.markdown("### 🔧 System Info")
        st.markdown(f"""
        **Backend Status:** {'🟢 Online' if api_healthy else '🔴 Offline'}
        
        **WebSocket:** {'🟢 Connected' if st.session_state.ws_connected else '🟡 Disconnected'}
        
        **Last Update:** {datetime.now().strftime('%H:%M:%S')}
        """)
        
        st.divider()
        
        st.markdown("### 📖 About")
        st.markdown("""
        This dashboard receives real-time predictions via WebSocket
        as comments are submitted from the frontend.
        
        **Features:**
        - Real-time streaming
        - Automatic updates
        - Color-coded results
        - Confidence scores
        """)
        
        # Manual refresh button
        if st.button("🔄 Refresh Now"):
            st.rerun()


if __name__ == "__main__":
    main()
    
    # Auto-refresh every 2 seconds to poll for new predictions
    time.sleep(2)
    st.rerun()
