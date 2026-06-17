# CivicWatch MVP Setup Guide

## Overview
CivicWatch is a frictionless civic issue reporting app. Users can report traffic violations, road damage, pollution, and other issues in under 20 seconds with:
- No accounts or login required
- Photo/video upload
- Automatic GPS location capture
- Phone number capture for SMS notifications
- Real-time admin dashboard

---

## Prerequisites
- Node.js 18+
- PostgreSQL database (local or cloud-hosted)
- Cloudinary account (for media uploads)

---

## Step 1: Database Setup

### Create PostgreSQL Database
If using PostgreSQL locally:
```bash
createdb civicwatch
```

If using a cloud provider (Neon, Vercel Postgres, etc.), get your `DATABASE_URL` connection string.

### Generate Connection String
Your `DATABASE_URL` should look like:
```
postgresql://user:password@host:port/civicwatch
```

---

## Step 2: Environment Variables

Create `.env.local` in the root directory with:

```env
# PostgreSQL Database URL (required)
DATABASE_URL=postgresql://user:password@localhost:5432/civicwatch

# Cloudinary Credentials (required for media uploads)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### Getting Cloudinary Credentials
1. Go to https://cloudinary.com/
2. Sign up for a free account
3. Go to Dashboard (top right)
4. Copy your **Cloud Name**
5. Go to Settings → API Keys
6. Copy your **API Key** and **API Secret**
7. Add all three to `.env.local`

---

## Step 3: Database Migration

Run Drizzle migrations to create the `reports` table:

```bash
pnpm drizzle-kit push
```

This will create the `reports` table with the following schema:
- `id` (primary key)
- `category` (traffic, transport, dumping, road, pollution, safety)
- `description` (optional)
- `mediaUrl` (uploaded image/video URL)
- `mediaType` (image or video)
- `latitude` & `longitude` (GPS coordinates)
- `locationName` (address)
- `phoneNumber` (user's phone)
- `status` (New, In Review, Resolved)
- `adminNote` (for admin responses)
- `createdAt` & `updatedAt` (timestamps)

---

## Step 4: Local Development

### Install Dependencies
```bash
pnpm install
```

### Run Development Server
```bash
pnpm dev
```

The app will be available at `http://localhost:3000`

---

## Step 5: Test the Flow

### User Side (http://localhost:3000)
1. Select an issue category
2. Add a photo/video (optional)
3. Describe the issue
4. Capture or manually enter GPS location
5. Enter phone number
6. Submit report

### Admin Dashboard (http://localhost:3000/admin)
- View all submitted reports
- Filter by status (New, In Review, Resolved)
- Update report status
- Add admin notes
- View media and exact GPS coordinates

---

## Step 6: Deployment to Vercel

### 1. Push to GitHub
```bash
git add .
git commit -m "Initial CivicWatch setup"
git push origin main
```

### 2. Deploy to Vercel
```bash
vercel deploy
```

### 3. Set Environment Variables in Vercel
In your Vercel project dashboard:
- Go to Settings → Environment Variables
- Add `DATABASE_URL` (your PostgreSQL connection string)
- Add `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` (your Cloudinary cloud name)
- Add `CLOUDINARY_API_KEY` (your Cloudinary API key)
- Add `CLOUDINARY_API_SECRET` (your Cloudinary API secret)

### 4. Run Database Migration on Vercel
```bash
vercel env pull  # Download env vars
pnpm drizzle-kit push  # Run migration against production DB
```

---

## API Endpoints

### Submit Report
**POST** `/api/reports`

```bash
curl -X POST http://localhost:3000/api/reports \
  -F "category=traffic" \
  -F "description=Reckless driver on Lagos-Ibadan expressway" \
  -F "phoneNumber=+2348031234567" \
  -F "latitude=6.5244" \
  -F "longitude=3.3792" \
  -F "locationName=Lagos, Nigeria" \
  -F "media=@photo.jpg"
```

### Get All Reports (Admin)
**GET** `/api/admin/reports`

```bash
curl http://localhost:3000/api/admin/reports
```

### Update Report Status (Admin)
**PATCH** `/api/admin/reports`

```bash
curl -X PATCH http://localhost:3000/api/admin/reports \
  -H "Content-Type: application/json" \
  -d '{
    "id": 1,
    "status": "In Review",
    "adminNote": "Investigating this issue"
  }'
```

---

## Project Structure

```
/app
  /api
    /reports
      route.ts          # Submit new report
    /admin
      /reports
        route.ts        # Get/update reports
  /admin
    page.tsx            # Admin dashboard
  layout.tsx            # Root layout
  page.tsx              # User reporting form
  globals.css           # Tailwind styles

/components
  report-form.tsx       # Main reporting form UI

/lib
  db.ts                 # Database connection
  schema.ts             # Database schema & types

/drizzle
  # Auto-generated migration files

drizzle.config.ts       # Drizzle ORM configuration
.env.local              # Environment variables
```

---

## Troubleshooting

### "DATABASE_URL not found" Error
- Make sure `.env.local` exists in the root directory
- Verify your PostgreSQL connection string is correct
- Test connection: `psql $DATABASE_URL -c "SELECT 1"`

### "Blob token invalid" Error
- Verify `NEXT_PUBLIC_BLOB_READ_WRITE_TOKEN` is set correctly
- Check it hasn't expired in Vercel dashboard

### "Table reports does not exist" Error
- Run database migration: `pnpm drizzle-kit push`
- Verify the migration ran successfully

### Media uploads fail
- Check Vercel Blob storage is enabled in your Vercel project
- Verify you have available storage space
- Check file size (recommended < 50MB)

---

## Next Steps (Post-MVP)

1. **SMS Notifications**: Integrate Twilio to send SMS updates to reporters
2. **Authentication**: Add optional admin login for security
3. **Map View**: Show all reports on an interactive map
4. **Categories**: Expand issue categories based on user feedback
5. **Analytics**: Track report trends and hotspots
6. **Mobile App**: Build native iOS/Android apps

---

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review Drizzle ORM docs: https://orm.drizzle.team
3. Check Vercel Blob docs: https://vercel.com/docs/storage/vercel-blob
4. File a GitHub issue if you find a bug

---

## License

MIT
