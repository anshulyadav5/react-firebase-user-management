import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'bootstrap/dist/css/bootstrap.min.css'
import './index.css'
import App from './App'

// Load browser logging test utilities in development
if (import.meta.env.DEV) {
  import('./utils/browserLogTest.js').then(module => {
    window.runLoggingTest = module.runLoggingTest;
    window.quickLogTest = module.quickLogTest;
    console.log('🔧 Logging test utilities loaded! Use window.runLoggingTest() or window.quickLogTest()');
  }).catch(err => {
    console.warn('Failed to load logging test utilities:', err);
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
