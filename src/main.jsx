import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'bootstrap/dist/css/bootstrap.min.css'
import './index.css'
import './styles/theme.css'
import App from './App'
import { logger } from './utils'

// Development utilities
if (import.meta.env.DEV) {
  logger.info('Development utilities loading', {
    component: 'main',
    environment: 'development'
  });
  
  // Load development utilities
  import('./utils/devUtils').then(({ setupDevUtils }) => {
    setupDevUtils();
    logger.info('Development utilities loaded successfully', {
      component: 'main',
      environment: 'development'
    });
  }).catch(error => {
    logger.error('Failed to load development utilities', {
      error: error.message,
      component: 'main',
      environment: 'development'
    });
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
