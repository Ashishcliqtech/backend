# OneZup Server Control Backend

MongoDB-powered shared backend for the OneZup server controls. AWS credentials and API endpoints are used only by this backend.

## Setup

```bash
cd backend
npm install
cp .env.example .env
npm run create-admin
npm run dev
```

Set `MONGODB_URI`, `JWT_SECRET`, and `FRONTEND_URL` in `.env`. The START and STOP endpoints are private backend configuration.

The status is always based on the last recorded API operation. It is not independent EC2 verification.

## Deploy to Vercel Free

1. Push this repository to GitHub.
2. In Vercel, create a project and set the **Root Directory** to `backend`.
3. Add these Environment Variables:
   - `MONGODB_URI`
   - `JWT_SECRET`
   - `FRONTEND_URL`
   - `START_API_URL`
   - `STOP_API_URL`
   - `OPERATION_TIMEOUT=120000`
4. Deploy the project. Vercel provides the HTTPS backend URL.
5. Add that URL as `VITE_API_URL` in the frontend Vercel project.
6. Redeploy the frontend.

For MongoDB Atlas, allow network access from `0.0.0.0/0` only if necessary, and use a dedicated database user with minimal permissions.

Socket.IO is not used on Vercel serverless deployments. The frontend polls the shared status API for updates.
