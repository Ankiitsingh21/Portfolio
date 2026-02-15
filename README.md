# Portfolio Website with Admin Dashboard

This is a modern, responsive, and fully dynamic portfolio website built with **Next.js**, **Tailwind CSS**, and **MongoDB**. It features a comprehensive admin dashboard to manage all content (projects, skills, platforms, etc.) without touching the code.

## Key Features

- **Dynamic Content**: All data (projects, skills, platforms, personal info) is fetched from MongoDB.
- **Admin Dashboard**: Secure `/admin` panel to add/edit/delete content.
- **Live Coding Stats**: Automatically fetches LeetCode, Codeforces, and GitHub stats.
  - **Fallback Logic**: If an API fails, it gracefully falls back to a manual count set in the admin panel.
- **Responsive Design**: Optimized for mobile, tablet, and desktop.
- **Smooth Animations**: Powered by **Framer Motion** for a premium feel.
- **Dark Mode**: sleek dark theme by default.

## Tech Stack

- **Frontend**: Next.js 15+ (App Router), React, TypeScript, Tailwind CSS
- **Backend**: API Routes (Next.js), MongoDB (Mongoose)
- **Database**: MongoDB Atlas
- **Animations**: Framer Motion
- **Icons**: Lucide React

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/portfolio.git
cd portfolio
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

Create a `.env.local` file in the root directory and add the following:

```env
MONGODB_URI=your_mongodb_connection_string
ADMIN_PASSWORD="YourSecurePassword"
```

> **Note**: For `MONGODB_URI`, ensure you use the standard connection string format if your network blocks SRV DNS lookups.

### 4. Seed the Database (Optional)

If starting fresh, run the seed script to populate initial data:

```bash
# Using curl or Postman
POST http://localhost:3000/api/seed
```

### 5. Run Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) for the portfolio and [http://localhost:3000/admin](http://localhost:3000/admin) for the dashboard.

## Deployment

Refer to [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed instructions on deploying to **Vercel**.

## Admin Panel Features

- **Projects**: Add new projects with live/repo links and tags.
- **Platforms**: Manage coding profiles (LeetCode, GFG, etc.). Set manual counts for platforms without public APIs.
- **Skills**: Add skills with categories (Language, Framework, Database, etc.).
- **Profile**: Update personal info (Name, Headline, About, Social Links).
- **Settings**: Change the admin password.

## Verification Checklist

- [x] Build passes (`npm run build`)
- [x] Database connects and seeds correctly
- [x] All API routes functional
- [x] Admin dashboard UI/UX optimized

---

Built with ❤️ by [Ankit Singh](https://github.com/Ankiitsingh21)
