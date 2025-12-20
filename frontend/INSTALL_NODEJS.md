# Node.js Installation Guide for Windows

## Step 1: Download Node.js

1. Open your web browser
2. Go to: **https://nodejs.org/**
3. You'll see two download buttons:
   - **LTS** (Recommended) - Long Term Support version (stable)
   - **Current** - Latest features (may be less stable)
4. **Click the LTS button** to download the Windows Installer
5. The file will be named something like: `node-v20.x.x-x64.msi`

## Step 2: Install Node.js

1. **Locate the downloaded file** in your Downloads folder
2. **Double-click** the `.msi` file to start installation
3. **Follow the installation wizard:**
   - Click "Next" on the welcome screen
   - Accept the license agreement → Click "Next"
   - Choose installation location (default is fine) → Click "Next"
   - **IMPORTANT:** Make sure "Add to PATH" is checked → Click "Next"
   - Click "Install" (may require administrator privileges)
   - Wait for installation to complete
   - Click "Finish"

## Step 3: Verify Installation

1. **Close and reopen PowerShell** (important - to refresh PATH)
2. Run these commands:

```powershell
node --version
npm --version
```

You should see version numbers like:
```
v20.11.0
10.2.4
```

## Step 4: Install Frontend Dependencies

Once Node.js is installed, run:

```powershell
cd D:\demo\frontend
npm install
```

This will install all required packages (React, Tailwind, etc.)

## Step 5: Start Development Server

```powershell
npm run dev
```

The React app will start at: **http://localhost:3000**

## Troubleshooting

### If `node` command not found after installation:
1. Restart PowerShell completely
2. Or restart your computer
3. Check PATH: `$env:PATH` should contain Node.js path

### If installation fails:
- Make sure you have administrator rights
- Try running the installer as Administrator (right-click → Run as administrator)

### Alternative: Using Chocolatey (if installed)
```powershell
choco install nodejs-lts
```


