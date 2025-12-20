# Manual Start Guide - React Frontend

## Step-by-Step Instructions

### Step 1: Open New Terminal
- In Cursor: Click **Terminal** → **New Terminal**
- Or press: `Ctrl + Shift + ` ` (backtick)

### Step 2: Navigate to Frontend Directory

Type this command:

```powershell
cd D:\demo\frontend
```

### Step 3: Refresh PATH (Important!)

If `npm` command is not recognized, run this first:

```powershell
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
```

### Step 4: Verify Node.js is Available

Check that Node.js works:

```powershell
node --version
npm --version
```

You should see version numbers like:
- `v25.2.1`
- `11.6.2`

### Step 5: Start React Development Server

Run this command:

```powershell
npm run dev
```

### Step 6: Wait for Server to Start

You should see output like:

```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

### Step 7: Open in Browser

Once you see "ready", open your browser and go to:

**http://localhost:3000**

---

## Complete Command Sequence

Copy and paste these commands one by one:

```powershell
# 1. Navigate to frontend
cd D:\demo\frontend

# 2. Refresh PATH
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")

# 3. Verify Node.js
node --version
npm --version

# 4. Start React server
npm run dev
```

---

## Troubleshooting

### If `npm` command not found:
1. Make sure you ran the PATH refresh command (Step 3)
2. Close and reopen the terminal
3. Or restart Cursor completely

### If port 3000 is busy:
- The server will automatically use port 3001, 3002, etc.
- Check the terminal output for the actual URL

### If you see errors:
- Make sure you're in the `D:\demo\frontend` directory
- Make sure `node_modules` folder exists (run `npm install` if needed)

---

## Stop the Server

To stop the React server:
- Press `Ctrl + C` in the terminal where it's running

---

## What You Should See

Once running, the React frontend will show:
- Instagram-style header
- Comment input box
- Recent comments feed
- Real-time updates via WebSocket


