"""
Export backend predictions to Excel/CSV for Power BI import.

This script fetches recent predictions from the FastAPI backend
and exports them to Excel format that Power BI can easily import.
"""

import requests
import pandas as pd
from datetime import datetime
import os

API_URL = "http://localhost:8000"
EXPORT_FILE = "predictions_export.xlsx"

def export_predictions(limit=1000):
    """
    Fetch predictions from backend and export to Excel.
    
    Args:
        limit: Maximum number of predictions to export
    """
    try:
        print(f"Fetching predictions from {API_URL}...")
        response = requests.get(
            f"{API_URL}/recent-predictions",
            params={"limit": limit},
            timeout=10
        )
        response.raise_for_status()
        
        data = response.json()
        predictions = data.get("predictions", [])
        
        if not predictions:
            print("No predictions found. Make sure comments have been posted.")
            return
        
        # Convert to DataFrame
        df = pd.DataFrame(predictions)
        
        # Format timestamp
        if 'timestamp' in df.columns:
            df['timestamp'] = pd.to_datetime(df['timestamp'])
        
        # Add calculated columns
        df['is_toxic'] = df['label'] == 'TOXIC'
        df['confidence_percent'] = df['confidence'] * 100
        
        # Reorder columns
        column_order = ['timestamp', 'text', 'label', 'is_toxic', 'confidence', 'confidence_percent']
        df = df[[col for col in column_order if col in df.columns]]
        
        # Export to Excel
        output_path = os.path.join(os.path.dirname(__file__), EXPORT_FILE)
        df.to_excel(output_path, index=False, sheet_name='Predictions')
        
        print(f"\n✅ Successfully exported {len(df)} predictions to:")
        print(f"   {output_path}")
        print(f"\n📊 Summary:")
        print(f"   Total: {len(df)}")
        print(f"   Toxic: {df['is_toxic'].sum()}")
        print(f"   Non-Toxic: {(~df['is_toxic']).sum()}")
        print(f"   Avg Confidence: {df['confidence'].mean():.2%}")
        print(f"\n💡 Next steps:")
        print(f"   1. Open Power BI Desktop")
        print(f"   2. Get Data → Excel")
        print(f"   3. Select: {output_path}")
        print(f"   4. Create your dashboard!")
        
    except requests.exceptions.ConnectionError:
        print(f"❌ Error: Cannot connect to backend at {API_URL}")
        print("   Please ensure the backend is running:")
        print("   cd backend && python main.py")
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    export_predictions(limit=1000)


