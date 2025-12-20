# Power BI Dashboard Setup Guide

## Overview

Power BI can connect to your FastAPI backend to create a professional analytics dashboard for your thesis. However, note that Power BI uses **polling** (periodic refresh) rather than real-time WebSocket streaming.

## Available Backend Endpoints for Power BI

### 1. GET `/recent-predictions`
**URL**: `http://localhost:8000/recent-predictions?limit=100`

**Response Format**:
```json
{
  "predictions": [
    {
      "text": "Vietnamese comment text",
      "label": "TOXIC" | "NON-TOXIC",
      "confidence": 0.85,
      "timestamp": "2024-12-20T18:00:00"
    }
  ],
  "total": 50
}
```

### 2. GET `/health`
**URL**: `http://localhost:8000/health`

**Response Format**:
```json
{
  "status": "healthy",
  "model_loaded": true,
  "tokenizer_loaded": true,
  "device": "cpu"
}
```

---

## Step-by-Step: Connect Power BI to Backend

### Step 1: Open Power BI Desktop

1. Launch **Power BI Desktop**
2. Click **Get Data** → **Web**

### Step 2: Connect to API

1. In the "From Web" dialog:
   - **URL**: `http://localhost:8000/recent-predictions?limit=100`
   - Click **OK**

2. If prompted for authentication:
   - Select **Anonymous**
   - Click **Connect**

### Step 3: Transform Data

1. In Power Query Editor:
   - Click on the **"predictions"** column
   - Click **Expand** (icon with arrows)
   - Select all fields: `text`, `label`, `confidence`, `timestamp`
   - Click **OK**

2. Format the data:
   - **timestamp**: Change data type to **DateTime**
   - **confidence**: Ensure it's **Decimal Number**
   - **label**: Keep as **Text**

3. Click **Close & Apply**

### Step 4: Create Visualizations

#### Recommended Visuals:

1. **Table/Matrix**: Show all comments with columns:
   - Timestamp
   - Text (truncated)
   - Label
   - Confidence

2. **Pie Chart**: Distribution of TOXIC vs NON-TOXIC

3. **Bar Chart**: Confidence scores distribution

4. **Line Chart**: Comments over time (by hour/day)

5. **Card Visuals**: 
   - Total Comments
   - Toxic Count
   - Non-Toxic Count
   - Average Confidence

6. **Gauge**: Overall toxicity percentage

### Step 5: Set Up Auto-Refresh

1. Go to **Home** → **Transform Data** → **Data Source Settings**
2. Click **Edit Permissions**
3. Enable **Refresh every X minutes** (e.g., 30 seconds for demo)
4. Or use **Refresh** button manually

---

## Power BI Dashboard Layout Example

```
┌─────────────────────────────────────────┐
│  Vietnamese Toxic Language Detection    │
│  Moderator Dashboard                    │
├─────────────────────────────────────────┤
│  [Total]  [Toxic]  [Non-Toxic] [%]    │
│  Cards    Cards     Cards      Gauge   │
├─────────────────────────────────────────┤
│  [Pie Chart: TOXIC vs NON-TOXIC]       │
│  [Bar Chart: Confidence Distribution]  │
├─────────────────────────────────────────┤
│  [Table: Recent Comments]               │
│  Timestamp | Text | Label | Confidence │
└─────────────────────────────────────────┘
```

---

## Advantages of Power BI

✅ **Professional Analytics**:
- Advanced visualizations
- Statistical analysis
- Export to PDF/PPT for thesis

✅ **Business Intelligence Features**:
- Drill-down capabilities
- Filters and slicers
- Calculated measures

✅ **Presentation Ready**:
- High-quality visuals
- Professional formatting
- Suitable for thesis defense

---

## Limitations

⚠️ **No Real-time Streaming**:
- Power BI uses polling (refresh every X seconds)
- Not true real-time like WebSocket
- Minimum refresh interval: ~30 seconds

⚠️ **Requires Power BI Desktop**:
- Not web-based (unless using Power BI Service)
- Desktop application needed

⚠️ **Less Interactive**:
- Not as dynamic as Streamlit dashboard
- Better for analytics than live moderation

---

## Alternative: Hybrid Approach

You can use **both**:

1. **Streamlit Dashboard**: For live moderation (real-time)
2. **Power BI Dashboard**: For analytics and reporting

This gives you:
- Real-time operational view (Streamlit)
- Professional analytics view (Power BI)

---

## Power BI Service (Cloud) Option

If you have Power BI Pro license:

1. Publish dashboard to Power BI Service
2. Set up scheduled refresh
3. Share with thesis committee
4. Access from anywhere

---

## Quick Setup Script

You can also create a simple Python script to export data to CSV/Excel for Power BI:

```python
import requests
import pandas as pd

# Fetch data
response = requests.get("http://localhost:8000/recent-predictions?limit=1000")
data = response.json()

# Convert to DataFrame
df = pd.DataFrame(data['predictions'])

# Export to Excel
df.to_excel("predictions.xlsx", index=False)

# Then import this Excel file into Power BI
```

---

## Recommendation for Thesis

**For Academic Demo**:
- **Streamlit Dashboard**: Better for live demonstration
- Shows real-time updates
- More interactive
- Easier to explain during defense

**For Analytics/Reporting**:
- **Power BI**: Better for data analysis
- Professional visualizations
- Statistical insights
- Exportable reports

**Best Approach**: Use **Streamlit for demo**, **Power BI for analysis**

