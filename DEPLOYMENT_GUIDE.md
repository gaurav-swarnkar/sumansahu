# Deployment Guide - What to Upload

## 📦 Complete `/dist` Folder Structure

Everything in the `/dist` folder is production-ready and should be uploaded to your hosting platform.

### Root Level Files
```
✓ index.html          (1 KB)      - Main entry point
✓ robots.txt          (0.1 KB)    - SEO robots configuration
```

### Root Level Folders
```
✓ assets/             - All static assets (CSS, images, videos)
✓ prototypes/         - Prototype files and pages
```

---

## 🎯 Deployment Checklist

### **If using Netlify, Vercel, or similar:**
1. Connect your GitHub repository
2. Set build command: `npm run build`
3. Set publish directory: `dist`
4. Deploy button will handle everything automatically ✅

### **If uploading manually (FTP/SFTP/Cloud):**
Upload these items to your web server root:
- ✓ `dist/index.html`
- ✓ `dist/robots.txt`
- ✓ `dist/assets/` (entire folder with subdirectories)
- ✓ `dist/prototypes/` (entire folder with subdirectories)

### **For Figma Make deployment:**
- Build with: `npm run build`
- Deploy with: `npm run preview` (locally test before uploading)
- Upload `/dist` contents to Figma Make hosting

---

## 📂 Detailed Folder Structure

### `assets/` folder contains:
```
assets/
├── css/
│   └── index.css                 - Compiled Tailwind CSS (~113 KB)
├── images/                       - All project and UI images
│   ├── hero-portrait.png
│   ├── college.png
│   ├── design-thinking.png
│   ├── [project images]
│   ├── [persona images]
│   ├── [competitor logos & banners]
│   └── [other UI images]
├── js/
│   └── index.js                  - Compiled React application (~1 MB)
└── misc/
    ├── background.mp4            - Background video
    ├── walkthrough.mp4           - Demo video
    ├── award.mp4
    └── [journey videos]          - Journey step videos
```

### `prototypes/` folder contains:
```
prototypes/
└── [Interactive prototypes and sub-pages]
```

---

## 🔍 What You'll Have After Deployment

| Component | Location | Purpose |
|-----------|----------|---------|
| **HTML** | `index.html` | Entry point for the entire site |
| **Styling** | `assets/css/index.css` | Global styles (Tailwind CSS compiled) |
| **JavaScript** | `assets/js/index.js` | React app + all components bundled |
| **Images** | `assets/images/` | Portfolio, project, and UI images |
| **Videos** | `assets/misc/` | Hero videos, walkthrough, journey videos |
| **Robots** | `robots.txt` | SEO configuration for search engines |

---

## ✅ File Count Summary

- **Total files in /dist:** 84 files
- **Total folders:** 4 (assets, css, images, js, misc, prototypes)
- **Approximately 13-14 MB total** (including all images and videos)

---

## 🚀 Deployment Options

### Option 1: **Netlify (Recommended - Easiest)**
```bash
npm run build
# Then connect GitHub and auto-deploy
```

### Option 2: **Vercel**
```bash
npm run build
# Connect GitHub and auto-deploy
```

### Option 3: **GitHub Pages**
Push to `gh-pages` branch after building

### Option 4: **Manual Upload (FTP/SFTP)**
Upload entire `/dist` folder to web server root

### Option 5: **Docker Container**
Build and serve the dist folder via nginx

---

## 🔧 Build & Deploy Commands

```bash
# Build for production
npm run build

# This creates /dist with everything needed

# Preview locally before uploading
npm run preview
# Then visit http://localhost:4173
```

---

## ⚠️ Important Notes

1. **Don't upload `/src`** - This is source code, not needed for deployment
2. **Don't upload `/node_modules`** - Not needed in production
3. **Don't upload `.git`** - Version control isn't needed
4. **Upload everything in `/dist`** - All files are optimized and needed
5. **Keep `/dist` structure intact** - Don't reorganize folders or files

---

## 📋 Final Verification

After deployment, verify:
- [ ] Homepage loads at root URL
- [ ] All images display correctly
- [ ] Videos play without errors
- [ ] Navigation works properly
- [ ] Mobile responsive design works
- [ ] All project pages load
- [ ] Forms/interactions work (if any)

---

**Ready to deploy!** 🎉
