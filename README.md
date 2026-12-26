# MedVerify UP — Medical Store Compliance Demo Website

Interactive demo website aligned with **UP FSDA Circular `FSDA/OC/2026-27/3208`** (Public Website, Form 20/21 Drug Licence, Registered Pharmacist Photo & Reg No., Weekly Medicine Stock Upload via Excel/CSV, Hospital Pharmacy PTR/PTC Mode, and Printable A4 Counter QR Poster).

> **Note:** This is the **Demo Version** (browser-based `localStorage` storage — zero backend cost!). Supports **200 to 5,000+ medicines** via Excel upload with fast Search, Filter & Pagination (25 / 50 / 100 per page).

---

## 1. GitHub Par Upload Karke Free Live Link Kaise Banayein?

### Step 1: GitHub par New Repository banayein
1. https://github.com/new kholein.
2. Repository name dalein: `up-pharmacy-demo`
3. **Public** select karein aur **Create repository** par click karein.

### Step 2: Is Folder Ka Code Push Karein
PowerShell me ye commands run karein (`YOUR_USERNAME` ki jagah apna GitHub username likhein):

```powershell
cd "C:\Users\lenovo\.gemini\antigravity\scratch\up-pharmacy-demo"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/up-pharmacy-demo.git
git push -u origin main
```

### Step 3: Free Live Link Chalu Karein (2 Options)

#### Option A: GitHub Pages (Already Configured!)
1. GitHub repository me **Settings → Pages** par jayein.
2. **Build and deployment → Source** me **GitHub Actions** select karein.
3. 1–2 minute me aapka live link ready ho jayega:
   ```
   https://YOUR_USERNAME.github.io/up-pharmacy-demo/
   ```

#### Option B: Vercel (Sabse Fast & Custom Domain Ready)
1. https://vercel.com par GitHub se login karein.
2. **Add New → Project** → `up-pharmacy-demo` select karein.
3. **Deploy** click karein — 30 second me link milega:
   ```
   https://up-pharmacy-demo.vercel.app
   ```

#### Option C: Netlify Drop (Bina GitHub ke 10 second me!)
1. https://app.netlify.com/drop kholein.
2. Is project ke `dist/` folder ko drag & drop kar dein — turant live link mil jayega!

---

## 2. Website Update Kahan & Kaise Hogi?

- **Code / Design / Default Store Data update karne ke liye:**
  1. Edit `src/data/demoData.ts` (store details/medicines) ya components.
  2. PowerShell me run karein:
     ```powershell
     git add .
     git commit -m "Update store demo"
     git push
     ```
  3. GitHub Pages / Vercel automatically website update kar dega!
- **Medical store ke liye Stock update:**
  - Owner Portal tab → Login → **Bulk Upload Medicine Stock from Excel / CSV** (`.xlsx`, `.xls`, `.csv`).
  - Koi 10-medicine limit nahi hai — **200, 500 ya 2,000+ dawai ek hi Excel file se upload** ho jati hain.
  - Note: Is demo me upload kiya gaya stock usi browser (`localStorage`) me save hota hai. Har customer ke liye alag permanent live URL aur database **Second Full SaaS Version** me milega.
