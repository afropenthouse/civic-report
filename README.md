# CivicWatch NG

Frictionless civic issue reporting app. Report traffic violations, road damage, pollution, and other issues in under 20 seconds—no login required.

## 🚀 Quick Start

### 1. Add Environment Variables
Create `.env.local` in the root:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/civicwatch
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### 2. Setup Database
```bash
pnpm drizzle-kit push
```

### 3. Run Development Server
```bash
pnpm dev
```

Open http://localhost:3000 to report issues
Open http://localhost:3000/admin to manage reports

---

## 📱 Features

### User Side (No Auth Required)
- **3-Step Form**
  1. Select issue category (traffic, road damage, pollution, etc.)
  2. Add photo/video, describe issue, capture GPS
  3. Enter phone number, submit report

- **Zero Friction**
  - No login needed
  - Auto GPS detection
  - Optional media upload
  - Success confirmation with report ID

### Admin Dashboard
- View all submitted reports
- Filter by status (New, In Review, Resolved)
- Update report status
- Add internal notes
- View media and GPS coordinates

---

## 🏗️ Tech Stack

- **Frontend**: Next.js 16 + React 19 + TypeScript
- **Database**: PostgreSQL + Drizzle ORM
- **Storage**: Cloudinary (media uploads)
- **Styling**: Tailwind CSS v4
- **Forms**: React Hook Form + Zod

---

## 📂 Project Structure

```
app/
├── page.tsx                    # User reporting form
├── admin/page.tsx              # Admin dashboard
├── api/reports/route.ts        # Submit report API
└── api/admin/reports/route.ts  # Get/update reports API

components/
└── report-form.tsx             # 3-step form component

lib/
├── db.ts                       # Database connection
└── schema.ts                   # Database schema
```

---

## 🔗 API Endpoints

### Submit Report
```bash
POST /api/reports
Content-Type: multipart/form-data

category=traffic
description=Reckless driver blocking traffic
phoneNumber=+2348031234567
latitude=6.5244
longitude=3.3792
locationName=Lagos, Nigeria
media=<file>
```

### Get Reports (Admin)
```bash
GET /api/admin/reports
```

### Update Report (Admin)
```bash
PATCH /api/admin/reports
Content-Type: application/json

{
  "id": 1,
  "status": "In Review",
  "adminNote": "Investigating..."
}
```

---

## 📋 Database Schema

```sql
-- Reports Table
CREATE TABLE reports (
  id SERIAL PRIMARY KEY,
  category VARCHAR(100) NOT NULL,
  description TEXT,
  media_url TEXT,
  media_type VARCHAR(20),
  latitude DECIMAL(10,8),
  longitude DECIMAL(11,8),
  location_name VARCHAR(255),
  phone_number VARCHAR(20) NOT NULL,
  status VARCHAR(50) DEFAULT 'New', -- New, In Review, Resolved
  admin_note TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

---

## 📖 Documentation

- **[SETUP.md](./SETUP.md)** - Detailed setup and deployment guide
- **[IMPLEMENTATION.md](./IMPLEMENTATION.md)** - Technical implementation details

---

## 🚀 Deployment

### Deploy to Vercel
```bash
git push origin main
```

Then in Vercel dashboard:
1. Add `DATABASE_URL` to environment variables
2. Add `NEXT_PUBLIC_BLOB_READ_WRITE_TOKEN` to environment variables
3. Trigger deployment

Run migrations on production:
```bash
vercel env pull
pnpm drizzle-kit push
```

---

## 🛣️ Roadmap (Post-MVP)

- [ ] SMS notifications (Twilio)
- [ ] Admin authentication
- [ ] Map integration (Google Maps)
- [ ] Public report view
- [ ] Analytics dashboard
- [ ] Rate limiting
- [ ] Mobile app (React Native)
- [ ] Report comments/updates

---

## ⚠️ Important Notes

### Before Production
- Add admin authentication (currently public)
- Add rate limiting on API endpoints
- Verify phone number via SMS OTP
- Add image compression
- Setup proper error logging

### Security
- Use parameterized queries (built-in with Drizzle)
- Validate all file uploads
- Add CORS if needed
- Rate limit API endpoints
- Require auth for admin dashboard

---

## 🤝 Contributing

1. Fork the repo
2. Create feature branch
3. Test locally
4. Submit pull request

---

## 📄 License

MIT

---

## 💡 MVP Philosophy

CivicWatch is built to answer one question:
> **"Will people stop and report civic issues when it takes under 20 seconds?"**

No accounts. No passwords. Just open, select, describe, report.

---

Built with v0.app for real-time civic engagement.
