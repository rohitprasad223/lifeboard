import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App'
import { AuthProvider } from './context/AuthContext'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <App />
        <Toaster position="top-right" toastOptions={{
          style: {
            borderRadius: '14px', background: '#fff', color: '#1e293b',
            boxShadow: '0 4px 20px rgba(0,0,0,0.08)', fontSize: '14px',
            border: '1px solid #f1f5f9', padding: '12px 16px'
          },
          success: { iconTheme: { primary: '#6366f1', secondary: '#fff' } },
          error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } }
        }} />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
)