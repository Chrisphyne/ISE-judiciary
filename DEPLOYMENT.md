# GCP Deployment Guide

## CORS Fix Summary

The CORS issue has been fixed with the following changes:

### 1. Server Configuration Updates (`server.js`)
- **Dynamic CORS Origin Handling**: The server now uses a function-based origin handler that supports both development and production environments
- **GCP Domain Patterns**: Automatically allows common GCP domains (*.appspot.com, *.run.app, *.cloudfunctions.net, etc.)
- **Production Environment Detection**: Different behavior for development vs production
- **Host Binding**: Server now binds to `0.0.0.0` in production (required for GCP)

### 2. Environment Variables
- Added `PRODUCTION_FRONTEND_URL` for your production frontend domain
- Support for both localhost and remote hosts

### 3. Deployment Files Created
- `app.yaml` - For Google App Engine deployment
- `Dockerfile` - For containerized deployment (Cloud Run, Compute Engine)
- `.dockerignore` - Optimizes Docker builds

## Deployment Options

### Option 1: Google App Engine
1. Install Google Cloud SDK
2. Update `app.yaml` with your domain:
   ```yaml
   env_variables:
     FRONTEND_URL: https://your-frontend-domain.com
     PRODUCTION_FRONTEND_URL: https://your-frontend-domain.com
   ```
3. Deploy: `gcloud app deploy`

### Option 2: Cloud Run (Recommended)
1. Build and push Docker image:
   ```bash
   gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/judiciary-app
   ```
2. Deploy to Cloud Run:
   ```bash
   gcloud run deploy judiciary-app \
     --image gcr.io/YOUR_PROJECT_ID/judiciary-app \
     --platform managed \
     --region us-central1 \
     --allow-unauthenticated \
     --set-env-vars NODE_ENV=production,FRONTEND_URL=https://your-frontend-domain.com
   ```

### Option 3: Compute Engine with Docker
1. Create VM instance
2. Install Docker
3. Run: `docker run -p 8080:8080 -e NODE_ENV=production your-image`

## Environment Variables for Production

Create a production `.env` file or set these environment variables:

```bash
# Required for production
NODE_ENV=production
PORT=8080
FRONTEND_URL=https://your-frontend-domain.com
PRODUCTION_FRONTEND_URL=https://your-frontend-domain.com

# Your existing variables
JWT_SECRET=your-production-jwt-secret
DB_PATH=./database/judicial_system.db
# ... other variables
```

## Frontend Configuration

If you're serving the frontend from a different domain, make sure to:

1. Update your frontend API calls to point to your backend URL
2. Set `VITE_API_URL` environment variable for the frontend build
3. Ensure your frontend domain is included in the CORS configuration

## Testing the Fix

1. **Local Testing**: The existing localhost configuration still works
2. **Production Testing**: Deploy and test with your GCP domain
3. **CORS Testing**: Use browser developer tools to verify CORS headers

## Security Notes

- The production CORS configuration is more permissive for GCP domains
- Consider restricting to your specific domains in production
- Always use HTTPS in production
- Rotate JWT secrets for production deployment

## Troubleshooting

If you still get CORS errors:

1. Check browser console for the exact error
2. Verify your `PRODUCTION_FRONTEND_URL` is set correctly
3. Ensure your GCP service is running on the correct port (8080)
4. Check that `NODE_ENV=production` is set in your deployment

## Next Steps

1. Replace `https://your-gcp-domain.com` with your actual domain
2. Test locally first: `npm run start:backend`
3. Deploy using your preferred method above
4. Update DNS if using custom domains
