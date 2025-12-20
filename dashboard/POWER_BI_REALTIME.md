# Power BI Real-Time Streaming Setup

## Overview

Power BI **can** receive real-time data, but uses **Push API** instead of WebSocket. This guide shows you how to set up real-time streaming to Power BI.

---

## Method 1: Power BI Streaming Datasets (Recommended)

### Step 1: Create Streaming Dataset in Power BI

1. Open **Power BI Service** (powerbi.com) or **Power BI Desktop**
2. Go to **My Workspace** → **Create** → **Streaming dataset**
3. Configure the dataset:

**Schema:**
```
Table Name: Predictions

Columns:
- timestamp (DateTime)
- text (Text)
- label (Text)
- confidence (Number)
- is_toxic (Number)
```

4. Click **Create**
5. **Copy the Push URL** (you'll need this)

### Step 2: Configure Backend

1. Set environment variable:
   ```powershell
   $env:POWER_BI_PUSH_URL = "https://api.powerbi.com/beta/your-workspace-id/datasets/your-dataset-id/rows"
   ```

2. Or add to backend code (see integration below)

### Step 3: Integrate with Backend

The backend will push each prediction to Power BI automatically.

---

## Method 2: Power BI REST API (Alternative)

### Using Power BI REST API to Push Data

```python
import requests

POWER_BI_URL = "https://api.powerbi.com/beta/{workspace_id}/datasets/{dataset_id}/rows"

def push_to_powerbi(data):
    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json"
    }
    
    payload = [{
        "timestamp": data["timestamp"],
        "text": data["text"],
        "label": data["label"],
        "confidence": data["confidence"],
        "is_toxic": 1 if data["label"] == "TOXIC" else 0
    }]
    
    response = requests.post(POWER_BI_URL, json=payload, headers=headers)
    return response.status_code == 200
```

---

## Method 3: Hybrid Approach (Best for Demo)

### Use Both Streamlit + Power BI

1. **Streamlit Dashboard**: Real-time via WebSocket (for live demo)
2. **Power BI Dashboard**: Analytics and reporting (for thesis documentation)

This gives you:
- ✅ Real-time updates (Streamlit)
- ✅ Professional analytics (Power BI)
- ✅ Best of both worlds

---

## Quick Setup: Power BI Streaming

### Option A: Manual Push (Simple)

1. Create streaming dataset in Power BI
2. Get Push URL
3. Update backend to push to Power BI (see code below)

### Option B: Automatic Integration

I can modify the backend to automatically push to Power BI when predictions are made.

---

## Limitations

⚠️ **Power BI Streaming**:
- Requires Power BI Pro license (or Premium)
- Data is stored temporarily (last 1 hour by default)
- Not suitable for historical analysis
- Better for live tiles/dashboards

⚠️ **Power BI Push Datasets**:
- Requires authentication (OAuth)
- More complex setup
- Better for persistent data

---

## Recommendation for Thesis

**For Real-Time Demo**: Use **Streamlit Dashboard**
- True WebSocket streaming
- No license required
- Perfect for live demonstration

**For Analytics**: Use **Power BI** with **Polling**
- Professional visualizations
- Statistical analysis
- Exportable reports
- Refresh every 30 seconds (good enough for demo)

---

## Next Steps

Would you like me to:
1. ✅ Modify backend to push to Power BI automatically?
2. ✅ Create a Power BI template with streaming dataset?
3. ✅ Set up hybrid approach (Streamlit + Power BI)?

Let me know which approach you prefer!


