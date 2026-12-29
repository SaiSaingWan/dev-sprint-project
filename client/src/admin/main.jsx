import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../index.css'
import '../styles/theme.css'
import './styles/global.css'
import './styles/components.css'
import AdminDashboard from './App.jsx'
import LoginPreview from './pages/Login.jsx'

const showWorkspacePreview = new URLSearchParams(window.location.search).has('workspace-preview')

createRoot(document.getElementById('admin-root')).render(
  <StrictMode>
    {showWorkspacePreview ? <AdminDashboard /> : <LoginPreview />}
  </StrictMode>,
)
