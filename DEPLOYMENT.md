# CivicWatch - Deployment to Vercel

Complete step-by-step guide to deploy CivicWatch to Vercel with Cloudinary integration.

---

## Prerequisites
1. **GitHub Account** - https://github.com
2. **Vercel Account** - https://vercel.com (sign in with GitHub)
3. **PostgreSQL Database** - Choose one:
   - Vercel Postgres (easiest)
   - Neon (free tier)
   - Supabase
4. **Cloudinary Account** - https://cloudinary.com (free tier)

---

## Step 1: Set Up Cloudinary

1. Go to https://cloudinary.com and sign up (free tier available)
2. Go to Dashboard
3. Copy your **Cloud Name** (you'll see it at the top)
4. Click **Settings** → **API Keys** tab
5. Copy your **API Key** and **API Secret**
6. Save these three values somewhere safe - you'll need them soon

---

## Step 2: Set Up PostgreSQL Database

### Option A: Vercel Postgres (Recommended)
1. Go to https://vercel.com/dashboard
2. Click **Storage** tab
3. Click **Create Database** → **Postgres**
4. Follow the prompts and name it `civicwatch`
5. Copy the connection string (starts with `postgresql://`)

### Option B: Neon
1. Go to https://neon.tech
2. Sign up with GitHub
3. Create a new project
4. Copy the connection string from the dashboard

### Option C: Supabase
1. Go to https://supabase.com
2. Create a new project
3. Go to Settings → Database
4. Copy the connection string

---

## Step 3: Push Code to GitHub

```bash
# Initialize git repo (if not already done)
git init
git add .
git commit -m "Initial CivicWatch setup with Cloudinary"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/civic-watch.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your actual GitHub username.

---

## Step 4: Deploy to Vercel

1. Go to https://vercel.com/dashboard
2. Click **Add New** → **Project**
3. Find and click your `civic-watch` repository
4. Vercel auto-detects it's a Next.js project ✓
5. Click **Deploy**
6. Wait ~5-10 minutes for deployment to complete

---

## Step 5: Add Environment Variables

Once deployment finishes:

1. In the Vercel dashboard, go to **Project Settings** (gear icon in top right)
2. Click **Environment Variables** in the left sidebar
3. Add these variables:

```
DATABASE_URL = your_postgresql_connection_string
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME = your_cloud_name
CLOUDINARY_API_KEY = your_api_key
CLOUDINARY_API_SECRET = your_api_secret
```

4. Click **Save**
5. Go back to **Deployments** tab
6. Click the **...** menu on your latest deployment
7. Click **Redeploy** to use the new environment variables

---

## Step 6: Initialize Database Tables

Your app needs the database tables created. You have two options:

### Option A: Using Vercel CLI (Easier)

```bash
# Install Vercel CLI if you don't have it
npm i -g vercel

# Download your production env vars
vercel env pull

# Run the migration
pnpm drizzle-kit push
```

### Option B: Via Vercel Dashboard

1. In Vercel, go to **Settings** → **Environment Variables**
2. Verify all 4 env vars are set
3. The app will automatically create tables on first report submission
4. Or use Vercel's SQL Editor to run:
```sql
CREATE TABLE reports (
  id SERIAL PRIMARY KEY,
  category VARCHAR(50),
  description TEXT,
  media_url VARCHAR(500),
  media_type VARCHAR(20),
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  location_name VARCHAR(255),
  phone_number VARCHAR(20),
  status VARCHAR(50) DEFAULT 'New',
  admin_note TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## Step 7: Test Your Deployment

1. Go to your Vercel project URL (shown in dashboard)
2. Test the report form:
   - Select a category
   - (Optional) Add a photo
   - Enter a description
   - Click to get GPS location
   - Enter your phone number
   - Click Submit
3. Check the admin dashboard at `/admin` to see the report

---

## Verify Everything Works

### User Side
- [ ] Can select issue categories
- [ ] Can upload photo/video (via Cloudinary)
- [ ] Can add description and location
- [ ] Can enter phone number and submit
- [ ] Sees success message with report ID

### Admin Side
- [ ] Can view reports at `/admin`
- [ ] Can see thumbnails of uploaded media
- [ ] Can update report status
- [ ] Can add admin notes

### Database
- [ ] Reports are saved to PostgreSQL
- [ ] Media URLs point to Cloudinary

---

## Troubleshooting

### "DATABASE_URL is not set"
- Go to Vercel Settings → Environment Variables
- Make sure `DATABASE_URL` is added
- Redeploy the project

### "Failed to upload media"
- Check your Cloudinary credentials in Vercel env vars
- Verify `CLOUDINARY_API_SECRET` is set (not visible in UI, but must be there)
- Check Cloudinary dashboard → Settings → API Keys that credentials are correct

### "Database table not found"
- Run `vercel env pull && pnpm drizzle-kit push` locally
- Or redeploy after adding env vars (takes 5-10 minutes)

### Images not showing in admin dashboard
- Check that media was uploaded to Cloudinary
- In Cloudinary dashboard → Media Library, you should see images in `civicwatch/reports` folder

---

## Next Steps

After successful deployment:

### 1. Add Admin Authentication
Currently, anyone can access `/admin`. Add password protection:
- Use Vercel's built-in auth
- Or add a simple PIN check

### 2. Add SMS Notifications
Send SMS when reports change status:
- Use Twilio or AWS SNS
- Integrate with the PATCH `/api/admin/reports` endpoint

### 3. Monitor Reports
- Set up Vercel Analytics
- Add error tracking (Sentry)
- Monitor database performance

### 4. Scale
- Set up CDN for media (Cloudinary does this automatically)
- Add caching headers
- Optimize database queries

---

## Environment Variables Reference

| Variable | Where to Get | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL provider | Yes |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloudinary Dashboard | Yes |
| `CLOUDINARY_API_KEY` | Cloudinary Settings → API Keys | Yes |
| `CLOUDINARY_API_SECRET` | Cloudinary Settings → API Keys | Yes |

**Note:** `NEXT_PUBLIC_*` variables are visible to the browser. `CLOUDINARY_API_SECRET` is secret and should never be exposed to the client.

---

## Support

If you encounter issues:
1. Check Vercel logs: Dashboard → Deployments → Click deployment → Logs
2. Check browser console: F12 → Console tab
3. Check Vercel Insights: Dashboard → Monitoring
