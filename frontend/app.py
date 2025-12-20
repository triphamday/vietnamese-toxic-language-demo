"""
Streamlit frontend for Vietnamese Social Media Demo.

Instagram-inspired light mode design for academic thesis demonstration.
Features clean, modern UI with clear user feedback for content moderation.
"""

import streamlit as st
import requests
import time
from datetime import datetime
from typing import Optional
import random

# Page configuration - light mode
st.set_page_config(
    page_title="Vietnamese Social Media Demo",
    page_icon="💬",
    layout="centered",
    initial_sidebar_state="collapsed"
)

# Instagram-inspired CSS styling
st.markdown("""
    <style>
        /* Force light mode */
        .stApp {
            background-color: #fafafa;
        }
        
        /* Main container */
        .main-container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            padding: 0;
        }
        
        /* Instagram-style header */
        .instagram-header {
            background-color: #ffffff;
            border-bottom: 1px solid #dbdbdb;
            padding: 1rem 0;
            text-align: center;
            margin-bottom: 2rem;
        }
        
        .platform-name {
            font-size: 1.5rem;
            font-weight: 600;
            color: #262626;
            margin: 0;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        }
        
        .platform-subtitle {
            font-size: 0.875rem;
            color: #8e8e8e;
            margin: 0.25rem 0 0 0;
            font-weight: 400;
        }
        
        /* Comment input card */
        .comment-input-card {
            background-color: #ffffff;
            border: 1px solid #dbdbdb;
            border-radius: 8px;
            padding: 1.5rem;
            margin: 1.5rem 0;
            box-shadow: 0 1px 2px rgba(0,0,0,0.05);
        }
        
        .input-label {
            font-size: 0.875rem;
            font-weight: 600;
            color: #262626;
            margin-bottom: 0.5rem;
        }
        
        /* Success message */
        .success-banner {
            background-color: #d4edda;
            border: 1px solid #c3e6cb;
            border-radius: 8px;
            padding: 0.875rem 1rem;
            margin: 1rem 0;
            color: #155724;
            font-size: 0.875rem;
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }
        
        /* Warning banner for TOXIC comments */
        .warning-banner {
            background-color: #fff3cd;
            border: 2px solid #ffc107;
            border-radius: 8px;
            padding: 1rem 1.25rem;
            margin: 1rem 0;
            color: #856404;
            font-size: 0.9375rem;
            font-weight: 500;
            display: flex;
            align-items: center;
            gap: 0.75rem;
            box-shadow: 0 2px 4px rgba(255, 193, 7, 0.2);
        }
        
        .warning-icon {
            font-size: 1.25rem;
        }
        
        /* Instagram-style comment card */
        .comment-card {
            background-color: #ffffff;
            border: 1px solid #dbdbdb;
            border-radius: 8px;
            padding: 1rem 1.25rem;
            margin: 0.75rem 0;
            box-shadow: 0 1px 2px rgba(0,0,0,0.05);
        }
        
        .comment-header {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            margin-bottom: 0.75rem;
        }
        
        .avatar {
            width: 32px;
            height: 32px;
            border-radius: 50%;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: 600;
            font-size: 0.875rem;
        }
        
        .username {
            font-weight: 600;
            color: #262626;
            font-size: 0.875rem;
            margin: 0;
        }
        
        .timestamp {
            font-size: 0.75rem;
            color: #8e8e8e;
            margin-left: auto;
        }
        
        .comment-text {
            font-size: 0.9375rem;
            line-height: 1.5;
            color: #262626;
            margin: 0;
            word-wrap: break-word;
        }
        
        /* Hide Streamlit default elements */
        #MainMenu {visibility: hidden;}
        footer {visibility: hidden;}
        header {visibility: hidden;}
        
        /* Button styling */
        .stButton > button {
            background-color: #0095f6;
            color: white;
            border: none;
            border-radius: 4px;
            font-weight: 600;
            padding: 0.5rem 1rem;
            width: 100%;
        }
        
        .stButton > button:hover {
            background-color: #1877f2;
        }
        
        /* Text area styling */
        .stTextArea > div > div > textarea {
            border: 1px solid #dbdbdb;
            border-radius: 4px;
            padding: 0.75rem;
            font-size: 0.9375rem;
        }
        
        .stTextArea > div > div > textarea:focus {
            border-color: #0095f6;
            outline: none;
        }
    </style>
""", unsafe_allow_html=True)

# API configuration
API_URL = "http://localhost:8000"
PREDICT_ENDPOINT = f"{API_URL}/predict"
HEALTH_ENDPOINT = f"{API_URL}/health"


def check_api_health() -> bool:
    """Check if the FastAPI backend is running and healthy."""
    try:
        response = requests.get(HEALTH_ENDPOINT, timeout=2)
        return response.status_code == 200
    except:
        return False


def submit_comment(text: str) -> Optional[dict]:
    """Submit a comment to the backend for classification."""
    try:
        response = requests.post(
            PREDICT_ENDPOINT,
            json={"text": text},
            timeout=10
        )
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        st.error(f"Error submitting comment: {str(e)}")
        return None


def generate_username() -> str:
    """Generate a random username for demo purposes."""
    adjectives = ["cool", "smart", "happy", "bright", "swift", "calm", "bold"]
    nouns = ["user", "member", "friend", "star", "hero", "wave", "light"]
    number = random.randint(100, 999)
    return f"{random.choice(adjectives)}_{random.choice(nouns)}{number}"


# Initialize session state
if 'comments' not in st.session_state:
    st.session_state.comments = []
if 'last_comment_result' not in st.session_state:
    st.session_state.last_comment_result = None


def main():
    """Main social media demo interface with Instagram-inspired design."""
    
    # Instagram-style header
    st.markdown("""
        <div class="instagram-header">
            <h1 class="platform-name">Vietnamese Social Media</h1>
            <p class="platform-subtitle">Demo Social Media Platform for Thesis Research</p>
        </div>
    """, unsafe_allow_html=True)
    
    # Check API health (minimal, non-intrusive)
    api_healthy = check_api_health()
    
    if not api_healthy:
        st.error("⚠️ **Backend Connection Error**")
        st.warning(
            "The FastAPI backend service is not running or not accessible.\n\n"
            "Please ensure the backend is running:\n"
            "```bash\ncd backend\npython main.py\n```"
        )
        st.stop()
    
    # Comment input card
    st.markdown('<div class="comment-input-card">', unsafe_allow_html=True)
    
    st.markdown('<p class="input-label">Add a comment...</p>', unsafe_allow_html=True)
    
    # Comment input
    comment_text = st.text_area(
        "",
        height=100,
        placeholder="Add a comment...",
        help="Enter a Vietnamese comment",
        key="comment_input",
        label_visibility="collapsed"
    )
    
    # Post button
    submit_button = st.button("Post", type="primary", use_container_width=True)
    
    st.markdown('</div>', unsafe_allow_html=True)
    
    # Handle comment submission
    if submit_button:
        if not comment_text or not comment_text.strip():
            st.warning("⚠️ Please enter a comment before posting.")
        else:
            with st.spinner("Posting..."):
                result = submit_comment(comment_text.strip())
            
            if result:
                # Store comment with metadata
                username = generate_username()
                comment_data = {
                    "text": comment_text.strip(),
                    "label": result["label"],
                    "confidence": result["confidence"],
                    "timestamp": datetime.now(),
                    "username": username
                }
                st.session_state.comments.insert(0, comment_data)
                st.session_state.last_comment_result = result
                
                # Clear input and rerun to show feedback
                st.rerun()
    
    # Show user feedback based on last comment result
    if st.session_state.last_comment_result:
        result = st.session_state.last_comment_result
        
        if result["label"] == "TOXIC":
            # Clear warning banner for TOXIC comments
            st.markdown("""
                <div class="warning-banner">
                    <span class="warning-icon">⚠️</span>
                    <span>Your comment violates our community guidelines and may be subject to moderation.</span>
                </div>
            """, unsafe_allow_html=True)
        else:
            # Subtle success message for NON-TOXIC
            st.markdown("""
                <div class="success-banner">
                    <span>✓</span>
                    <span>Your comment was posted successfully.</span>
                </div>
            """, unsafe_allow_html=True)
        
        # Clear the result after showing
        st.session_state.last_comment_result = None
    
    # Recent comments section
    st.markdown("### Recent Comments")
    
    if len(st.session_state.comments) == 0:
        st.info("No comments yet. Be the first to post!")
    else:
        for comment in st.session_state.comments:
            # Format timestamp
            timestamp = comment["timestamp"]
            if isinstance(timestamp, datetime):
                time_str = timestamp.strftime("%b %d, %Y at %I:%M %p")
            else:
                time_str = str(timestamp)
            
            # Get username
            username = comment.get("username", "user_123")
            avatar_initials = username[0].upper() if username else "U"
            
            # Create Instagram-style comment card
            st.markdown(f"""
                <div class="comment-card">
                    <div class="comment-header">
                        <div class="avatar">{avatar_initials}</div>
                        <p class="username">{username}</p>
                        <span class="timestamp">{time_str}</span>
                    </div>
                    <p class="comment-text">{comment["text"]}</p>
                </div>
            """, unsafe_allow_html=True)
    
    # Minimal footer info (collapsible)
    with st.expander("ℹ️ About This Demo", expanded=False):
        st.markdown("""
        This is a **simulated social media platform** for academic research.
        
        **How it works:**
        1. Users post Vietnamese comments
        2. Comments are automatically analyzed for toxicity
        3. Results stream to moderator dashboard in real-time
        4. Users receive immediate feedback
        
        **Purpose:** Demonstrate practical application of Vietnamese toxic language 
        detection in a social media moderation pipeline.
        """)


if __name__ == "__main__":
    main()
