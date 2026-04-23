# OAuth Setup Guide for LOVE-AS

This guide explains how to set up Google and Facebook OAuth authentication for the LOVE-AS application.

## Prerequisites

- Node.js installed
- Frontend running on `http://localhost:3000`
- Backend running on `http://localhost:5000`

## Google OAuth Setup

### Step 1: Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Click "Select a Project" → "New Project"
3. Enter project name "LOVE-AS" and click Create
4. Wait for the project to be created

### Step 2: Enable Google+ API

1. In the left sidebar, click "APIs & Services" → "Library"
2. Search for "Google+ API"
3. Click on it and then click "Enable"

### Step 3: Create OAuth Credentials

1. Go to "APIs & Services" → "Credentials"
2. Click "Create Credentials" → "OAuth client ID"
3. If prompted, configure the OAuth consent screen:
   - User Type: External
   - App name: LOVE-AS
   - User support email: your-email@gmail.com
   - Developer contact: your-email@gmail.com
   - Add scopes: `email`, `profile`, `openid`
   - Add test users: your-email@gmail.com
4. For Application type, select "Web application"
5. Name it "LOVE-AS Frontend"
6. Under "Authorized JavaScript origins" add:
   - `http://localhost:3000`
   - `http://localhost:5000`
7. Click "Create"
8. Copy the "Client ID" (looks like: `xxx.apps.googleusercontent.com`)

### Step 4: Add to .env

In the frontend `.env` file:
```
REACT_APP_GOOGLE_CLIENT_ID=your-copied-client-id
```

## Facebook OAuth Setup

### Step 1: Create Facebook Developer Account

1. Go to [Facebook Developers](https://developers.facebook.com)
2. Click "Get Started" and complete the setup

### Step 2: Create a Facebook App

1. Click "My Apps" → "Create App"
2. Choose "Consumer" as the app type
3. Fill in the details:
   - App Name: LOVE-AS
   - App Contact Email: your-email@gmail.com
   - Purpose: Other
4. Click "Create App"

### Step 3: Add Facebook Login Product

1. In your app dashboard, click "Add Product"
2. Find "Facebook Login" and click "Set Up"
3. Choose "Web" as your platform

### Step 4: Configure Settings

1. Go to "Settings" → "Basic"
2. Copy your App ID
3. Go to "Facebook Login" → "Settings"
4. Under "Valid OAuth Redirect URIs" add:
   - `http://localhost:3000`
   - `http://localhost:5000`
5. Click Save Changes

### Step 5: Add to .env

In the frontend `.env` file:
```
REACT_APP_FACEBOOK_APP_ID=your-copied-app-id
```

In the backend `.env` file:
```
FACEBOOK_APP_ID=your-copied-app-id
FACEBOOK_APP_SECRET=your-app-secret (from Settings > Basic)
```

## Environment Files

### Frontend `.env`
```
REACT_APP_GOOGLE_CLIENT_ID=your-google-client-id
REACT_APP_FACEBOOK_APP_ID=your-facebook-app-id
REACT_APP_API_URL=http://localhost:5000
```

### Backend `.env`
```
PORT=5000
NODE_ENV=development
JWT_SECRET=your-secret-key
FACEBOOK_APP_ID=your-facebook-app-id
FACEBOOK_APP_SECRET=your-facebook-app-secret
```

## Testing

1. Start the backend: `npm run dev` (in backend folder)
2. Start the frontend: `npm start` (in frontend folder)
3. Go to `http://localhost:3000/login`
4. Click "Continue with Gmail" or "Continue with Facebook"
5. You'll be taken to Google/Facebook login
6. After successful login, you'll be redirected to your dashboard

## Troubleshooting

**"The OAuth client was not found"**
- Ensure `REACT_APP_GOOGLE_CLIENT_ID` is set correctly in frontend `.env`
- Check that you've added `http://localhost:3000` to Authorized JavaScript origins in Google Console

**Facebook login not working**
- Ensure `REACT_APP_FACEBOOK_APP_ID` is set correctly in frontend `.env`
- Verify your app is in Development or Live mode (not Incomplete)
- Check that redirect URIs are configured correctly

**"Token verification failed"**
- Ensure the backend `.env` has correct JWT_SECRET
- For Facebook, verify `FACEBOOK_APP_ID` and `FACEBOOK_APP_SECRET` are correct

## Demo Account (Without OAuth)

If you want to test without setting up OAuth, use these credentials:
- Email: `buyer@demo.com`
- Password: `password`

Or:
- Email: `supplier@demo.com`
- Password: `password`
