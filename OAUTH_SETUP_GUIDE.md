# OAuth Setup Guide for Firebase Authentication

## 🔧 Firebase Console Configuration

### Step 1: Enable OAuth Providers

1. **Open Firebase Console**: https://console.firebase.google.com/project/react-firebase-user-mgmt/authentication/providers

2. **Enable Google Provider**:
   - Click on "Google" in the Sign-in providers list
   - Toggle "Enable" to ON
   - Your project's OAuth 2.0 client ID should be auto-configured
   - Click "Save"

3. **Enable Microsoft Provider**:
   - Click on "Microsoft" in the Sign-in providers list
   - Toggle "Enable" to ON
   - You'll need to configure Microsoft Azure AD:
     - Go to https://portal.azure.com
     - Register a new application
     - Copy the Application (client) ID
     - Add redirect URI: `https://react-firebase-user-mgmt.firebaseapp.com/__/auth/handler`
   - Enter the client ID in Firebase Console
   - Click "Save"

4. **Enable GitHub Provider**:
   - Click on "GitHub" in the Sign-in providers list
   - Toggle "Enable" to ON
   - You'll need to create a GitHub OAuth App:
     - Go to https://github.com/settings/applications/new
     - Application name: "React Firebase User Management"
     - Homepage URL: `https://react-firebase-user-mgmt.firebaseapp.com`
     - Authorization callback URL: `https://react-firebase-user-mgmt.firebaseapp.com/__/auth/handler`
     - Copy the Client ID and Client Secret
   - Enter the credentials in Firebase Console
   - Click "Save"

## 🧪 Testing OAuth Flows

### Local Testing
1. Ensure your development server is running: `npm run dev`
2. Navigate to http://localhost:5173/
3. Try each OAuth provider:
   - Click "Continue with Google"
   - Click "Continue with Microsoft" 
   - Click "Continue with GitHub"

### Expected Behavior
- ✅ Popup window opens for OAuth provider
- ✅ User authenticates with their account
- ✅ Popup closes and user is redirected to dashboard
- ✅ User profile information is displayed

### Common Issues & Solutions

#### Popup Blocked
- **Error**: "Popup blocked by browser"
- **Solution**: Allow popups for localhost:5173 in browser settings

#### Provider Not Enabled
- **Error**: "This operation is not allowed"
- **Solution**: Ensure the provider is enabled in Firebase Console

#### Invalid Redirect URI
- **Error**: "redirect_uri_mismatch"
- **Solution**: Check that redirect URIs match in provider settings

#### Account Already Exists
- **Error**: "Account exists with different credential"
- **Solution**: The app handles this automatically by linking accounts

## 🔒 Security Features Implemented

- **Secure Token Handling**: Firebase manages OAuth tokens securely
- **Error Handling**: Comprehensive error messages for all failure scenarios
- **Loading States**: Prevents multiple authentication attempts
- **Account Linking**: Automatically handles existing accounts with different providers
- **Popup Management**: Proper cleanup of OAuth popup windows

## 🚀 Production Deployment

When deploying to production:
1. Update redirect URIs in all OAuth provider settings
2. Replace localhost URLs with your production domain
3. Ensure HTTPS is enabled for all OAuth callbacks
4. Test all providers in production environment

## 📝 Next Steps

After enabling providers in Firebase Console:
1. Test each OAuth provider locally
2. Verify error handling scenarios
3. Deploy to Firebase Hosting
4. Test in production environment
5. Monitor authentication analytics in Firebase Console