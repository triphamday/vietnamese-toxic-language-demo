# How to Start React Frontend

## Quick Start

```powershell
# 1. Navigate to frontend directory
cd D:\demo\frontend

# 2. Refresh PATH (if npm not found)
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")

# 3. Start React development server
npm run dev
```

## Expected Output

You should see:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

## Open in Browser

Once you see the "ready" message, open:
**http://localhost:3000**

## Important Notes

1. **React Frontend** = `npm run dev` (Node.js/React)
2. **Streamlit Frontend** = `streamlit run app.py` (Old Python version)
3. **Use React Frontend** for the Instagram-style UI

## If Port 3000 is Busy

The server will automatically try the next available port (3001, 3002, etc.)
Check the terminal output for the actual URL.

## Stop the Server

Press `Ctrl + C` in the terminal where `npm run dev` is running.


