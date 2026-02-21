import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const extensionPath = path.resolve(__dirname, '..', 'extension');
const appUrl = 'http://127.0.0.1:5173';

function getChromePath() {
    if (process.platform === 'win32') {
        const paths = [
            path.join(process.env.PROGRAMFILES, 'Google/Chrome/Application/chrome.exe'),
            path.join(process.env['PROGRAMFILES(X86)'], 'Google/Chrome/Application/chrome.exe'),
            path.join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe')
        ];
        return paths.find(fs.existsSync);
    } else if (process.platform === 'darwin') {
        return '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
    } else {
        return 'google-chrome';
    }
}

const chromePath = getChromePath();

if (chromePath) {
    console.log(`🚀 Launching Chrome with extension from: ${extensionPath}`);
    const args = [
        `--load-extension=${extensionPath}`,
        '--no-first-run',
        '--no-default-browser-check',
        appUrl
    ];

    spawn(chromePath, args, { detached: true, stdio: 'ignore' }).unref();
} else {
    console.error('❌ Google Chrome not found. Please open the app manually.');
}
