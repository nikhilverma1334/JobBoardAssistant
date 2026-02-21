# JobBoard Assistant 🚀

A premium React application to track your job application journey locally with automated cloud syncing from LinkedIn and Naukri.

## 🏗️ System Architecture

```mermaid
graph TD
    subgraph Browser_Environment [Web Browsers]
        LI[LinkedIn/Naukri Pages]
        CS[Content Script: Scraper]
        BG[Background Script: Messaging]
    end

    subgraph Local_Server [Node.js Backend]
        SS[Sync Server: port 5000]
    end

    subgraph App_Environment [React Application]
        FE[Vite/React Frontend]
        DB[(IndexedDB: Dexie)]
    end

    LI -->|Detect Applied Jobs| CS
    CS -->|Message| BG
    BG -->|Secure Sync| SS
    SS -->|Queue Pending Jobs| FE
    FE -->|Auto-Import| DB
    FE -->|Visualize| FE
```

## Features
- **Kanban Board**: Drag and move your applications through stages.
- **Automatic Tracking**: Sync your job applications from **LinkedIn** and **Naukri** automatically using the companion browser extension.
- **Dashboard**: Visualize your progress with charts and stats.
- **Background Syncing**: Secure, cross-origin syncing using browser service workers.
- **Local Persistence**: All data is saved in your browser's IndexedDB.

## 🚀 Automatic Tracking Setup

To enable syncing from LinkedIn and Naukri, you need to load the companion extension:

1. Open Chrome and go to `chrome://extensions`.
2. Turn on **"Developer mode"** (top right).
3. Click **"Load unpacked"**.
4. Select the `extension` folder inside this project directory.
5. Go to LinkedIn (Applied Jobs) or Naukri (Apply History) and look for the **"Sync with Job Board"** button!

## 🚀 Getting Started

The easiest way to start on Windows is to **double-click the `start.bat` file** in the project folder. This will automatically:
1. Start the Backend Server.
2. Start the Frontend App.
3. Launch Chrome with the extension pre-loaded.

Alternatively, you can use the terminal:
1. `npm run dev:full`

## Project Structure
- `extension/`: The browser extension source code.
- `scripts/`: Automation scripts for launching the app.
- `src/db/`: Database schema and configuration.
- `src/components/`: Modular UI components.
- `src/App.jsx`: Main application layout and navigation.
- `server.cjs`: Local sync API server.
