# Quick Start Guide - Complete System

## ✅ Current Status
- ✅ Backend: Running on `http://localhost:8000`
- ⏳ Frontend: Need to start
- ⏳ Dashboard: Optional (for moderator view)

---

## 🚀 Step-by-Step Instructions

### Step 1: Start React Frontend (REQUIRED)

Open a **NEW terminal window** in Cursor (or PowerShell):

```powershell
# Navigate to frontend directory
cd D:\demo\frontend

# Refresh PATH (if needed)
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")

# Start development server
npm run dev
```

**Expected output:**
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

**✅ Frontend will be available at:** `http://localhost:3000`

---

### Step 2: Start Dashboard (OPTIONAL - For Moderator View)

Open **ANOTHER new terminal**:

```powershell
# Navigate to dashboard directory
cd D:\demo\dashboard

# Start Streamlit dashboard
streamlit run app.py
```

**✅ Dashboard will be available at:** `http://localhost:8501`

---

## 🎯 Testing the System

### Test Flow:

1. **Open Frontend:** Go to `http://localhost:3000` in your browser
2. **Post a Comment:** 
   - Type a Vietnamese comment (e.g., "Xin chào mọi người")
   - Click "Post" button
3. **See Feedback:**
   - **NON-TOXIC:** Green success message
   - **TOXIC:** Orange warning banner
4. **View in Feed:** Comment appears in real-time feed
5. **Check Dashboard:** Open `http://localhost:8501` to see moderator view

---

## 📋 System Architecture

```
┌─────────────────┐
│  React Frontend │  http://localhost:3000
│  (User View)    │
└────────┬────────┘
         │ HTTP POST /predict
         ▼
┌─────────────────┐
│  FastAPI Backend│  http://localhost:8000
│  (ML Inference) │
└────────┬────────┘
         │ WebSocket /stream
         ▼
┌─────────────────┐
│ Streamlit       │  http://localhost:8501
│ Dashboard       │  (Optional)
│ (Moderator)     │
└─────────────────┘
```

---

## 🔧 Troubleshooting

### Frontend not connecting to backend?
- Check backend is running: `http://localhost:8000/health`
- Check browser console for errors (F12)
- Verify CORS is enabled in backend

### npm command not found?
- Refresh PATH: `$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")`
- Or restart Cursor/computer

### Port already in use?
- Frontend (3000): Change port in `vite.config.js`
- Backend (8000): Change in `backend/main.py`
- Dashboard (8501): Streamlit will auto-use next available port

---

## 📝 Quick Commands Reference

```powershell
# Backend (Terminal 1)
cd D:\demo\backend
python main.py

# Frontend (Terminal 2)
cd D:\demo\frontend
npm run dev

# Dashboard (Terminal 3 - Optional)
cd D:\demo\dashboard
streamlit run app.py
```

---

## ✅ Success Checklist

- [ ] Backend running on port 8000
- [ ] Frontend running on port 3000
- [ ] Can post comments in frontend
- [ ] See feedback messages
- [ ] Comments appear in feed
- [ ] Dashboard shows comments (if started)

