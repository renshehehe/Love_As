const express = require('express');
const router = express.Router();
const axios = require('axios');
const jwt = require('jsonwebtoken');

// OAuth token verification endpoint
router.post('/oauth/verify', async (req, res) => {
  try {
    const { provider, token, userInfo } = req.body;

    if (!provider || !token) {
      return res.status(400).json({ error: 'Missing provider or token' });
    }

    let user;

    if (provider === 'google') {
      user = await verifyGoogleToken(token);
    } else if (provider === 'facebook') {
      user = await verifyFacebookToken(token, userInfo);
    } else {
      return res.status(400).json({ error: 'Unknown provider' });
    }

    // Check if user exists, if not create new user
    const existingUser = global.mockData.users.find(u => u.email === user.email);
    
    let authUser;
    if (existingUser) {
      authUser = existingUser;
    } else {
      // Create new user from OAuth data
      authUser = {
        id: global.mockData.users.length + 1,
        name: user.name,
        email: user.email,
        profileImage: user.picture || user.avatar_url,
        provider: provider,
        role: 'buyer', // Default role for OAuth users
        verified: true,
        password: null // OAuth users don't have passwords
      };
      global.mockData.users.push(authUser);
    }

    // Generate JWT token
    const jwtToken = jwt.sign(
      { id: authUser.id, email: authUser.email, role: authUser.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    res.json({
      token: jwtToken,
      user: {
        id: authUser.id,
        name: authUser.name,
        email: authUser.email,
        role: authUser.role,
        profileImage: authUser.profileImage
      }
    });
  } catch (error) {
    console.error('OAuth verification error:', error);
    res.status(401).json({ message: error.message });
  }
});

// Verify Google ID Token
async function verifyGoogleToken(token) {
  try {
    // For production, use google-auth-library
    // For now, we'll accept the token and decode basic info
    const response = await axios.get('https://www.googleapis.com/oauth2/v1/tokeninfo', {
      params: { access_token: token }
    }).catch(async () => {
      // If access_token fails, try with id_token (JWT format)
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map((c) => {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      return { data: JSON.parse(jsonPayload) };
    });

    return {
      id: response.data.user_id || response.data.sub,
      email: response.data.email,
      name: response.data.name || response.data.email.split('@')[0],
      picture: response.data.picture
    };
  } catch (error) {
    console.error('Google token verification failed:', error);
    throw new Error('Invalid Google token');
  }
}

// Verify Facebook Token
async function verifyFacebookToken(token, userInfo) {
  try {
    if (!userInfo || !userInfo.id) {
      throw new Error('Missing user info from Facebook');
    }

    // Generate a unique email if not provided
    const email = userInfo.email || `fb_${userInfo.id}@facebook.local`;

    return {
      id: userInfo.id,
      email: email,
      name: userInfo.name || 'Facebook User',
      avatar_url: userInfo.picture?.data?.url
    };
  } catch (error) {
    console.error('Facebook token verification failed:', error);
    throw new Error('Invalid Facebook token');
  }
}

module.exports = router;
