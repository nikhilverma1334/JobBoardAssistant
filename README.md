# JobBoard Assistant 🚀

A premium React application to track your job application journey locally.

## Features
- **Kanban Board**: Drag and move your applications through stages.
- **Automatic Tracking**: Sync your job applications from **LinkedIn** and **Naukri** with a single click using the companion browser extension.
- **Dashboard**: Visualize your progress with charts and stats.
- **Daily Search Goal**: Track how many jobs you've searched each day.
- **Local Persistence**: All data is saved in your browser's IndexedDB.

## 🚀 Automatic Tracking Setup

To enable syncing from LinkedIn and Naukri, you need to load the companion extension:

1. Open Chrome and go to `chrome://extensions`.
2. Turn on **"Developer mode"** (top right).
3. Click **"Load unpacked"**.
4. Select the `extension` folder inside this project directory.
5. Go to LinkedIn (Applied Jobs) or Naukri (Apply History) and look for the **"Sync with Job Board"** button!

## 🚀 Getting Started

The easiest way to start on Windows is to **double-click the `start.bat` file** in the project folder.

Alternatively, you can use the terminal:
1. `npm install` (first time only)
2. `npm run dev`

The app will automatically open in your browser!

## Project Structure
- `src/db/`: Database schema and configuration.
- `src/components/`: Modular UI components.
- `src/index.css`: Global premium design tokens and styles.
- `src/App.jsx`: Main application layout and navigation.
