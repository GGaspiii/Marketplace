import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// React StrictMode deshabilitado temporalmente para evitar problemas con React Three Fiber
// El doble renderizado de StrictMode puede causar problemas con createReconciler
ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)
