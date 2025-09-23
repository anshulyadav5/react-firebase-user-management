import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor chunks
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'firebase-vendor': ['firebase/app', 'firebase/auth', 'firebase/firestore', 'firebase/functions'],
          
          // UI components chunk
          'ui-components': [
            './src/components/ui/Button.jsx',
            './src/components/ui/Card.jsx',
            './src/components/ui/Input.jsx',
            './src/components/ui/Modal.jsx',
            './src/components/ui/Toast.jsx',
            './src/components/ui/LoadingSpinner.jsx'
          ],
          
          // Services and utilities chunk
          'services': [
            './src/services/authService.js',
            './src/services/databaseService.js',
            './src/services/firestoreService.js',
            './src/services/functionsService.js',
            './src/services/userService.js',
            './src/utils/emailService.js',
            './src/utils/profileService.js',
            './src/utils/validation.js',
            './src/utils/helpers.js',
            './src/utils/formatters.js'
          ]
        }
      }
    },
    // Increase chunk size warning limit to 1000kb
    chunkSizeWarningLimit: 1000
  }
})
