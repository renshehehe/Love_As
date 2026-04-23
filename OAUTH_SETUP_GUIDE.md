# OAuth Setup Guide

This guide explains how to set up Google and Facebook OAuth for the LOVE-AS application.

## Prerequisites

- Google Developer Account (https://console.developers.google.com)
- Facebook Developer Account (https://developers.facebook.com)

## Google OAuth Setup

### 1. Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project named "LOVE-AS"
3. Enable the "Google+ API"

### 2. Create OAuth 2.0 Credentials

1. Go to "Credentials" > "Create Credentials" > "OAuth client ID"
2. Choose "Web application"
3. Add authorized redirect URIs:
   - `http://localhost:3000` (for development)
   - `http://localhost:3000/callback`
   - Your production domain

4. Copy the **Client ID** and **Client Secret**

### 3. Update Environment Variables

**Frontend (.env)**
```
REACT_APP_GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID_HERE
```

**Backend (.env)**
```
GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID_HERE
GOOGLE_CLIENT_SECRET=YOUR_GOOGLE_CLIENT_SECRET_HERE
```

## Facebook OAuth Setup

### 1. Create a Facebook App

1. Go to [Facebook Developers](https://developers.facebook.com)
2. Click "My Apps" > "Create App"
3. Choose "Consumer" as app type
4. Fill in app name and email

### 2. Add Facebook Login Product

1. In app dashboard, click "Add Product"
2. Find "Facebook Login" and click "Set Up"
3. Choose "Web"
4. Enter your site URL (http://localhost:3000)

### 3. Configure OAuth Redirect URLs

1. Go to Settings > Basic, copy **App ID** and **App Secret**
2. Go to Products > Facebook Login > Settings
3. Add Valid OAuth Redirect URIs:
   - `http://localhost:3000`
   - `http://localhost:3000/callback`
   - Your production domain

### 4. Update Environment Variables

**Frontend (.env)**
```
REACT_APP_FACEBOOK_APP_ID=YOUR_FACEBOOK_APP_ID_HERE
```

**Backend (.env)**
```
FACEBOOK_APP_ID=YOUR_FACEBOOK_APP_ID_HERE
FACEBOOK_APP_SECRET=YOUR_FACEBOOK_APP_SECRET_HERE
```

## Testing OAuth Locally

1. Make sure both frontend and backend servers are running:
   ```bash
   # Terminal 1 - Backend
   cd backend
   npm start
   
   # Terminal 2 - Frontend
   cd frontend
   npm start
   ```

2. Navigate to http://localhost:3000/login

3. Test Google login:
   - Click "Continue with Google"
   - Sign in with your Google account
   - You should be redirected to the dashboard

4. Test Facebook login:
   - Click "Continue with Facebook"
   - Sign in with your Facebook account
   - You should be redirected to the dashboard

## Troubleshooting

### "Authorization Error" on Google OAuth

- Check that `REACT_APP_GOOGLE_CLIENT_ID` is correct
- Verify the redirect URL is added to Google Cloud Console
- Clear browser cache and try again

### Facebook Login Not Working

- Verify `REACT_APP_FACEBOOK_APP_ID` is correct
- Check that App is in Development or Live mode
- Make sure redirect URLs are configured in Facebook App settings
- Check browser console for specific error messages

### CORS Issues

If you see CORS errors:
1. Verify backend CORS configuration in `server.js`
2. Ensure frontend `REACT_APP_API_URL` matches backend address
3. Check that both servers are running on expected ports

## Production Deployment

Before deploying to production:

1. Update OAuth app settings with your production domain
2. Change `REACT_APP_API_URL` in frontend .env
3. Use environment-specific credentials
4. Update redirect URLs in both Google and Facebook apps
5. Test thoroughly in staging environment
