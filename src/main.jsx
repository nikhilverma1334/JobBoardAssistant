import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { db } from './db/db'

console.log("🚀 Application Bootstrap Started");

async function init() {
  try {
    console.log("🧪 Testing Database Connection...");
    await db.open();
    console.log("✅ Database Connected Successfully");

    const root = document.getElementById('root');
    if (!root) throw new Error("Root element not found");

    createRoot(root).render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
    console.log("🎨 Initial Render Triggered");
  } catch (err) {
    console.error("❌ CRITICAL BOOTSTRAP ERROR:", err);
    document.body.innerHTML = `
      <div style="background: #1a0505; color: #ff8080; padding: 2rem; font-family: monospace; white-space: pre-wrap; height: 100vh;">
        <h1>CRITICAL ERROR</h1>
        <p>The application failed to start.</p>
        <hr/>
        <p>${err.message}</p>
        <p>${err.stack}</p>
      </div>
    `;
  }
}

init();
