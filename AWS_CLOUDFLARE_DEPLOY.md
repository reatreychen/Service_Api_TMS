# 🚀 AWS EC2 + Cloudflare Setup Guide

A simple step-by-step guide to connect your **NestJS backend** on **AWS EC2** to your **Cloudflare domain** (`https://www.sv50.uk`).

---

## 🗺️ How It Works

```text
Frontend (Vercel)           Cloudflare (HTTPS)           AWS EC2 (Port 8000)
ui-tms.vercel.app   ───▶    https://www.sv50.uk   ───▶   nest-api (PM2)
                                  ▲
                                  └── cloudflared tunnel (no open port needed)
```

- **NestJS API** runs on port **`8000`** using **PM2** (`nest-api`).
- **Cloudflare Tunnel (`cloudflared`)** connects `https://www.sv50.uk` directly to `http://localhost:8000`.

> [!TIP]
> **Why use Cloudflare Tunnel?**
> Direct Cloudflare DNS proxy blocks port `8000`. Using `cloudflared` gives you free HTTPS on `https://www.sv50.uk` and keeps port `8000` safely closed in AWS.

---

## 1️⃣ Connect to Your AWS Server

Open **PowerShell** on Windows and run:

```powershell
ssh -i "C:\Users\TUF\Downloads\tms-api.pem" ec2-user@ec2-16-178-227-167.ap-southeast-2.compute.amazonaws.com
```

<details>
<summary>If Windows says "UNPROTECTED PRIVATE KEY FILE", run these 2 commands first</summary>

```powershell
icacls "C:\Users\TUF\Downloads\tms-api.pem" /inheritance:r
icacls "C:\Users\TUF\Downloads\tms-api.pem" /grant:r "$($env:USERNAME):(R)"
```

</details>

---

## 2️⃣ Backend Port & Proxy (`src/main.ts`)

Your [`src/main.ts`](src/main.ts) is already configured for Cloudflare:

- **Trust Cloudflare HTTPS headers:** `app.set('trust proxy', true)`
- **Port:** `const port = Number(process.env.PORT) || 8000;`
- **Host:** `await app.listen(port, '0.0.0.0');`

---

## 3️⃣ Set Server `.env` File

Edit `/home/ec2-user/Service_Api_TMS/.env` on EC2:

```bash
nano ~/Service_Api_TMS/.env
```

Make sure these URLs are set:

```env
PORT=8000
NODE_ENV=production

FRONTEND_URL=https://ui-tms.vercel.app
CORS_ORIGINS=https://ui-tms.vercel.app,https://ui-tms-git-main-chen-reatreys-projects.vercel.app,http://localhost:3000
GOOGLE_CALLBACK_URL=https://www.sv50.uk/api/v1/auth/google/callback
```

Save (`Ctrl + O`, `Enter`, `Ctrl + X`), then restart the app:

```bash
pm2 restart nest-api --update-env
```

---

## 4️⃣ Set Up Domain in Cloudflare

1. Open **Cloudflare Zero Trust** → **Networks** → **Tunnels**.
2. Click your tunnel → **Public Hostname** → **Add a public hostname**.
3. Fill in:

   | Field | Value |
   |---|---|
   | **Subdomain** | `www` |
   | **Domain** | `sv50.uk` |
   | **Type** | `HTTP` |
   | **URL** | `localhost:8000` |

4. Leave **Path** empty and click **Save**.

---

## 5️⃣ Connect Frontend & Google Login

1. **Vercel (`UI_TMS`):**
   - Go to **Project Settings → Environment Variables**
   - Set:
     ```env
     NEXT_PUBLIC_API_URL=https://www.sv50.uk/api/v1
     ```
   - Click **Redeploy**.

2. **Google Cloud Console (for Google Sign-In):**
   - Go to **APIs & Services → Credentials → OAuth 2.0 Client ID**
   - Under **Authorized redirect URIs**, add:
     ```text
     https://www.sv50.uk/api/v1/auth/google/callback
     ```

---

## 6️⃣ Common Commands (Cheat Sheet)

### Update & Deploy New Code

```bash
cd ~/Service_Api_TMS
git pull origin main
npm install
npm run build
pm2 restart nest-api --update-env
```

### Check Status & Logs

| Task | Command |
|---|---|
| Check API status | `pm2 status` |
| View API logs | `pm2 logs nest-api --lines 50` |
| Check Cloudflare tunnel | `sudo systemctl status cloudflared` |
| View tunnel logs | `sudo journalctl -u cloudflared -n 30 --no-pager` |
| Restart Cloudflare tunnel | `sudo systemctl restart cloudflared` |

---

## ✅ Quick Test Links

- **Health Check:** `https://www.sv50.uk/` → should show `{"status":"ok",...}`
- **Swagger API Docs:** `https://www.sv50.uk/api/v1/docs` → should load Swagger UI
- **Google OAuth:** `https://www.sv50.uk/api/v1/auth/google` → should redirect to Google login
