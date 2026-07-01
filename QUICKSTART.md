# Ghiza Nutrition Tracker Quickstart Guide

This monorepo contains the following workspace applications and packages:
- `apps/api`: NestJS backend API serving meal logging, water logging, workout sessions, and AI Coach chats.
- `apps/mobile`: React Native Expo Go application.
- `packages/shared`: Shared types, constants, and the environment-aware `api-client`.

## Prerequisites
- Node.js >= 18
- pnpm (recommended) or npm
- PostgreSQL database
- AWS account credentials (optional, mock bypass active by default)
- Anthropic API key (optional for smart chatbot fallback, highly recommended)
- Clerk account for authentication

---

## 1. Setup API Backend

1. Navigate to the backend directory:
   ```bash
   cd apps/api
   ```

2. Create a `.env` file based on `.env.example` and set:
   - `DATABASE_URL`: Your PostgreSQL connection string.
   - `CLERK_SECRET_KEY`: From your Clerk Dashboard.
   - `ANTHROPIC_API_KEY`: From Anthropic.
   - `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`, `AWS_S3_BUCKET`: For meal photo uploads.

3. Run migrations and seed data:
   ```bash
   pnpm db:generate
   pnpm db:migrate
   pnpm db:seed
   ```

4. Run the API locally:
   ```bash
   pnpm dev
   ```
   The API will start running at `http://localhost:5000`.

---

## 2. Setup Mobile Application

1. Navigate to the mobile app directory:
   ```bash
   cd apps/mobile
   ```

2. Create a `.env` file and set:
   - `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`: Your Clerk publishable key.
   - `EXPO_PUBLIC_API_URL`: Set this to your live Railway API URL or your local network IP (e.g. `http://192.168.1.100:5000`) so the physical test device can reach the server.

3. Run the mobile application:
   ```bash
   pnpm start
   ```
   Use the Expo Go app on your phone to scan the QR code and run the app.

---

## 3. Deploy API to Railway

Follow the detailed steps in [apps/api/DEPLOY.md](file:///c:/Users/yousr/OneDrive/Desktop/projectss/Arabic-Nutrition-Tracker/Arabic-Nutrition-Tracker/apps/api/DEPLOY.md) to launch the API service on Railway with an integrated PostgreSQL instance.
