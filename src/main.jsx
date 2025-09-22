import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'bootstrap/dist/css/bootstrap.min.css'
import './index.css'
import './styles/theme.css'
import App from './App'

// Load browser testing utilities in development
if (import.meta.env.DEV) {
  try {
    const { runLoggingTest, quickLogTest } = await import('./utils/browserLogTest.js');
    const { QuickActions } = await import('./utils/quickActions.js');
    
    // Make test functions available globally
    window.runLoggingTest = runLoggingTest;
    window.quickLogTest = quickLogTest;
    window.QuickActions = QuickActions;
    
    console.log('🔧 Development utilities loaded:');
    console.log('  - window.runLoggingTest() - Full logging system test');
    console.log('  - window.quickLogTest() - Quick logging test');
    console.log('  - window.QuickActions - System management utilities');
  } catch (error) {
    console.error('Failed to load development utilities:', error);
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
