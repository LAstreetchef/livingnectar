# Living Nectar Website & Admin Dashboard

## Overview
A modern single-page splash site for Living Nectar (ancient palmyra nectar sweetener) with an integrated admin dashboard for social media management.

## Project Structure
- **Frontend**: React + Vite with TypeScript, Tailwind CSS, Shadcn/ui components
- **Backend**: Express.js with TypeScript
- **Database**: PostgreSQL via Drizzle ORM
- **Authentication**: Replit Auth integration

## Key Features

### Public Landing Page
- Hero section with product imagery
- Benefits section highlighting health advantages
- Testimonials carousel with auto-rotation
- FAQ accordion
- Newsletter subscription form

### Admin Dashboard (Protected)
- **Dashboard Home**: Stats overview, quick actions, recent posts
- **Create Post**: Multi-platform composer with hashtag suggestions and scheduling
- **Schedule**: Calendar and list views of scheduled/draft/published posts
- **Automation**: Create time-based, keyword-triggered, or engagement-based rules
- **Keywords**: Track hashtags, topics, competitors, and brand mentions
- **Targeting**: Define demographic audiences with age, location, and interests
- **Analytics**: Charts for engagement, followers, and platform distribution

## Database Schema

### Core Tables
- `subscribers` - Newsletter email subscribers
- `social_posts` - Social media posts with scheduling
- `automation_rules` - Automation triggers and actions
- `keywords` - Keyword/hashtag tracking
- `demographic_targets` - Audience targeting profiles
- `analytics_snapshots` - Performance data over time

### Auth Tables (Replit Auth)
- `users` - User accounts
- `sessions` - User sessions

## API Endpoints

### Public
- `POST /api/subscribers` - Subscribe to newsletter

### Protected (require authentication)
- `GET/POST/PATCH/DELETE /api/social-posts` - Social posts CRUD
- `GET/POST/PATCH/DELETE /api/automation-rules` - Automation rules CRUD
- `GET/POST/PATCH/DELETE /api/keywords` - Keywords CRUD
- `GET/POST/PATCH/DELETE /api/demographic-targets` - Targeting CRUD
- `GET /api/analytics` - Analytics data
- `GET /api/social-connections` - Get user's social platform connections
- `POST /api/social-connections/:platform/disconnect` - Disconnect a platform

### OAuth Endpoints
- `GET /api/auth/twitter` - Initiate Twitter OAuth 2.0 with PKCE
- `GET /api/auth/twitter/callback` - Twitter OAuth callback
- `GET /api/auth/facebook` - Initiate Facebook/Instagram OAuth
- `GET /api/auth/facebook/callback` - Facebook OAuth callback  
- `GET /api/auth/linkedin` - Initiate LinkedIn OAuth
- `GET /api/auth/linkedin/callback` - LinkedIn OAuth callback

## Security
- All protected routes require Replit Auth
- Ownership verification on all update/delete operations
- Zod validation on all create/update requests
- userId excluded from update operations

## Branding
- Primary color: Orange (24, 90%, 50%)
- Accent color: Gold (35, 85%, 55%)
- Font families: Playfair Display (serif), Inter (sans-serif)
- Warm cream/gold color palette throughout

## Commands
- `npm run dev` - Start development server
- `npm run db:push` - Push database schema changes
- `npm run build` - Build for production

## Recent Changes
- Jan 26, 2026: Major dashboard redesign with modern Marketer.com-inspired aesthetic
  - Gradient stats cards with larger typography
  - Feature cards grid with hover effects
  - Modernized sidebar with cleaner navigation
  - Consistent styling across all dashboard pages
- Jan 26, 2026: Initial implementation of landing page and admin dashboard
- Added comprehensive social media management features
- Implemented security with ownership checks and Zod validation
