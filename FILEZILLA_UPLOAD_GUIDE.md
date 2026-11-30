# FileZilla FTP Upload Guide

## 🚀 Step-by-Step Instructions

### **Step 1: Connect to Your FTP Server**

1. Open **FileZilla**
2. Go to **File → Site Manager** (or press `Ctrl+S`)
3. Click **New site** button
4. Enter your FTP details:
   - **Protocol:** FTP or SFTP (ask your host)
   - **Host:** `ftp.yourdomainname.com` or IP address
   - **Port:** 21 (for FTP) or 22 (for SFTP)
   - **Username:** Your FTP username
   - **Password:** Your FTP password
5. Click **Connect**

---

### **Step 2: Understand FileZilla Layout**

```
┌─────────────────────────────────────────────────────────────┐
│  Local Site (LEFT)        │      Remote Site (RIGHT)        │
├─────────────────────────┼─────────────────────────────────┤
│ Your Computer           │      FTP Server                 │
│ D:\workshop\sumansahu   │      /public_html (or root)     │
│ ├── dist/               │      ├── index.html             │
│ │   ├── index.html      │      ├── robots.txt             │
│ │   ├── robots.txt      │      ├── assets/                │
│ │   └── assets/         │      └── prototypes/            │
│ ├── src/                │      (This is where you'll      │
│ ├── package.json        │       upload /dist contents)    │
│ └── ...                 │                                 │
└─────────────────────────┴─────────────────────────────────┘
```

---

### **Step 3: Navigate to Your Build Folder**

**On the LEFT side (Local site):**
1. Navigate to: `D:\workshop\sumansahu\dist`
2. You should see:
   - `index.html`
   - `robots.txt`
   - `assets/` folder
   - `prototypes/` folder

---

### **Step 4: Navigate to Upload Destination**

**On the RIGHT side (Remote site):**
1. Look for the folder where your website should be uploaded
2. Common locations:
   - `/public_html/` (most common with cPanel)
   - `/www/` or `/htdocs/`
   - Or your domain folder directly
   - **Ask your host if unsure**

---

### **Step 5: Upload the Files**

#### **METHOD A: Upload Everything at Once (Recommended)**

1. **On the LEFT side:** Select all items in the `/dist` folder
   - Press `Ctrl+A` to select all
   - You should have selected:
     - `index.html`
     - `robots.txt`
     - `assets/` folder
     - `prototypes/` folder

2. **Right-click** on the selected items → **Upload**
   - Or drag and drop to the RIGHT side
   - FileZilla will upload everything recursively

3. **Wait for completion**
   - You'll see a progress bar at the bottom
   - Green checkmarks indicate successful uploads
   - Total size: ~13-14 MB (may take 5-30 minutes depending on speed)

---

#### **METHOD B: Upload Folder by Folder (If you prefer)**

**Upload index.html and robots.txt first:**
1. Select `index.html` → Right-click → **Upload**
2. Select `robots.txt` → Right-click → **Upload**

**Then upload the entire assets folder:**
1. Right-click on `assets/` folder → **Upload**
2. FileZilla will upload the entire folder structure

**Then upload prototypes folder:**
1. Right-click on `prototypes/` folder → **Upload**

---

### **Step 6: Verify Upload**

After upload completes:

1. **On the RIGHT side (Remote):** Refresh the view
   - Press `F5` or right-click → **Refresh**
   - You should see your files now on the server:
     - ✅ index.html
     - ✅ robots.txt
     - ✅ assets/ (with subdirectories)
     - ✅ prototypes/

2. **Test your website:**
   - Open browser
   - Visit: `https://yourdomain.com` (or `http://yourdomain.com`)
   - You should see your portfolio website loaded!

---

## ⚙️ FileZilla Settings for Smooth Upload

Go to **Edit → Settings:**

### **Transfers Tab:**
- ✅ Check: "Use passive mode" (usually needed for FTP)
- ✅ Check: "Enable transfer resume"
- File exists on server: Select "Overwrite" or "Resume"

### **Connection Tab:**
- Timeout: 20 seconds (minimum)
- Number of simultaneous transfers: 2-4

---

## 🔄 Updating Your Website Later

Whenever you make changes:

1. **Build locally:** `npm run build`
2. Open FileZilla → Connect to FTP
3. Navigate to `/dist` on LEFT, `/public_html` on RIGHT
4. Select changed files/folders
5. Right-click → **Upload**
6. FileZilla will ask to "Overwrite" → Click **OK**

---

## ⚠️ Common Issues & Fixes

### **Issue: "Permission Denied" Error**
- **Solution:** Check folder permissions with your host
- Ask host to set folder permissions to 755

### **Issue: Upload is Very Slow**
- **Solution:** 
  - Use passive mode (Edit → Settings → Transfers)
  - Try uploading during off-peak hours
  - Check your internet speed

### **Issue: Website Shows Blank or 404 Error**
- **Solution:**
  - Verify `index.html` is in the root directory
  - Check if you uploaded to correct folder (should have index.html at root)
  - Ask host if they require any special configuration

### **Issue: Images/Videos Not Loading**
- **Solution:**
  - Verify `assets/` folder structure is preserved
  - Check file permissions (should be 644 for files)
  - Verify video files (`.mp4`) uploaded correctly

### **Issue: CSS/JavaScript Not Loading**
- **Solution:**
  - Verify `assets/css/` and `assets/js/` folders exist on server
  - File paths are case-sensitive on Linux servers
  - Try hard-refresh browser: `Ctrl+Shift+R` or `Cmd+Shift+R`

---

## 📋 Pre-Upload Checklist

Before uploading, make sure:

- ✅ You have FTP credentials (host, username, password)
- ✅ You know the target directory (usually `/public_html`)
- ✅ You've built the project locally: `npm run build`
- ✅ You have `/dist` folder with all files
- ✅ Your internet connection is stable
- ✅ You have enough storage space on FTP (need ~15 MB)

---

## 🎉 Success Indicators

After upload and refresh, you should see:

✅ Website loads at your domain
✅ All images display correctly
✅ Videos play without errors
✅ Navigation works properly
✅ Mobile layout is responsive
✅ No 404 or error messages in browser console

---

## 🆘 Still Having Issues?

If your website doesn't load after upload:

1. **Check 3 things:**
   - Is `index.html` in the root directory (not in a subfolder)?
   - Are `assets/` and `prototypes/` folders in the same directory as `index.html`?
   - Did the upload complete successfully (no errors in FileZilla)?

2. **Contact your hosting provider:**
   - Ask if they require a specific setup
   - Ask if there's a default document configured (should be `index.html`)
   - Ask about folder permissions

---

**Happy uploading!** 🚀
