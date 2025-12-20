"""
Power BI Streaming Dataset Integration

This module provides functionality to push real-time predictions
to Power BI Streaming Datasets for live dashboard updates.

Requirements:
- Power BI Pro license (for streaming datasets)
- Power BI workspace
- Streaming dataset created in Power BI
- Push URL from Power BI
"""

import requests
from typing import Dict, Optional
import os

# Power BI Streaming Dataset Push URL
# Get this from Power BI after creating a streaming dataset
POWER_BI_PUSH_URL = os.getenv("POWER_BI_PUSH_URL", "")


def push_to_powerbi(prediction_data: Dict) -> bool:
    """
    Push a single prediction to Power BI Streaming Dataset.
    
    Args:
        prediction_data: Dictionary with 'text', 'label', 'confidence', 'timestamp'
        
    Returns:
        True if successful, False otherwise
    """
    if not POWER_BI_PUSH_URL:
        return False
    
    try:
        # Format data for Power BI
        payload = [{
            "timestamp": prediction_data.get("timestamp", ""),
            "text": prediction_data.get("text", "")[:500],  # Limit text length
            "label": prediction_data.get("label", ""),
            "confidence": prediction_data.get("confidence", 0.0),
            "is_toxic": 1 if prediction_data.get("label") == "TOXIC" else 0
        }]
        
        response = requests.post(
            POWER_BI_PUSH_URL,
            json=payload,
            timeout=5
        )
        
        return response.status_code == 200
    except Exception as e:
        print(f"Error pushing to Power BI: {e}")
        return False


def create_powerbi_streaming_schema():
    """
    Returns the schema definition for Power BI Streaming Dataset.
    
    Use this schema when creating the streaming dataset in Power BI.
    """
    return {
        "name": "Vietnamese Toxic Language Predictions",
        "defaultMode": "pushStreaming",
        "tables": [
            {
                "name": "Predictions",
                "columns": [
                    {"name": "timestamp", "dataType": "DateTime"},
                    {"name": "text", "dataType": "String"},
                    {"name": "label", "dataType": "String"},
                    {"name": "confidence", "dataType": "Double"},
                    {"name": "is_toxic", "dataType": "Int64"}
                ]
            }
        ]
    }


