# Depolying Ghiza NestJS API to Railway

Follow these steps to deploy the NestJS API application on Railway:

1. **Create a Railway Account**:
   - Visit [railway.app](https://railway.app) and sign up for a free account.

2. **Create a New Project**:
   - Click on **New Project** in your dashboard.
   - Choose **Deploy from GitHub repository**.
   - Select your cloned Ghiza repository.

3. **Configure Root Directory**:
   - In your Railway project settings, configure the root directory to `apps/api`. This ensures Railway compiles and runs the backend NestJS service rather than the mobile app root.

4. **Add PostgreSQL Database**:
   - In your project canvas, click **New** -> **Database** -> **Add PostgreSQL**.
   - Railway will automatically provision a production PostgreSQL instance and inject a `DATABASE_URL` environment variable.

5. **Configure Environment Variables**:
   - In the API service variables section, add all variables from your local `.env`:
     - `PORT` = `5000`
     - `CLERK_PUBLISHABLE_KEY` = your Clerk publishable key
     - `CLERK_SECRET_KEY` = your Clerk secret key
     - `ANTHROPIC_API_KEY` = your Anthropic Claude API key (optional for smart fallback, recommended)
     - `AWS_ACCESS_KEY_ID` = your AWS access key (optional for photo analysis, mock bypass available)
     - `AWS_SECRET_ACCESS_KEY` = your AWS secret key
     - `AWS_REGION` = your AWS bucket region
     - `AWS_S3_BUCKET` = your AWS S3 bucket name
   - Make sure Railway maps the DB connection URL to `DATABASE_URL` (mapped automatically by the Postgres plugin).

6. **Deploy**:
   - Railway will deploy the application and auto-assign a public HTTPS URL (e.g. `https://ghiza-api.up.railway.app`).

7. **Update the Mobile App**:
   - Copy this URL and set it as `EXPO_PUBLIC_API_URL` in `apps/mobile/.env`.
