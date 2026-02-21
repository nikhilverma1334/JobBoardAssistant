console.log("JobPilot Sync: Content script loaded");

// Super-Aggressive "Visible Text" Scraper
function scrapeLinkedIn() {
    const jobs = [];
    console.log("JobPilot: Starting Super-Aggressive Scrape...");

    // Strategy: Look for all links that likely point to a job
    const allLinks = Array.from(document.querySelectorAll('a'));
    const jobLinks = allLinks.filter(a => {
        const href = a.href;
        return (href.includes('/view/') || href.includes('/jobs/view/') || href.includes('currentJobId='));
    });

    console.log("JobPilot: Found " + jobLinks.length + " potential job links");

    jobLinks.forEach(linkEl => {
        try {
            // Find the parent container that holds this job info
            // We go up until we find a container that includes "Posted" or "Applied"
            let container = linkEl.parentElement;
            let foundMarker = false;
            for (let i = 0; i < 8; i++) {
                if (!container) break;
                if (container.innerText.includes('Posted') || container.innerText.includes('Applied')) {
                    foundMarker = true;
                    break;
                }
                container = container.parentElement;
            }

            if (foundMarker && container) {
                const text = container.innerText;
                const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);

                // Usually: Title is one of the top lines, Company is another
                // We'll search for the most likely candidates
                let title = linkEl.innerText.trim().split('\n')[0];
                let company = "";

                // Heuristic: Company is often the line immediately after or before the title in plain text
                for (let i = 0; i < lines.length; i++) {
                    if (lines[i] === title && i + 1 < lines.length) {
                        company = lines[i + 1];
                        break;
                    }
                }

                // Fallback for company: Look for common company-related indicators or take the next non-empty line
                if (!company || company.includes('Posted') || company.includes('Applied') || company.length < 2) {
                    company = lines.find(l => l !== title && l.length > 2 && !l.includes('Posted') && !l.includes('Applied') && !l.includes('Apply'));
                }

                const href = linkEl.href;
                const idMatch = href.match(/\d{8,}/);
                const externalId = idMatch ? idMatch[0] : (title + company).replace(/[^a-zA-Z0-9]/g, '');

                if (title && company && title.length > 2) {
                    if (!jobs.find(j => j.externalId === externalId)) {
                        jobs.push({
                            title,
                            company,
                            link: href.split('?')[0],
                            externalId,
                            dateApplied: new Date().toISOString().split('T')[0],
                            source: 'LinkedIn',
                            status: 'applied'
                        });
                    }
                }
            }
        } catch (e) {
            console.error("Scrape error:", e);
        }
    });

    // Strategy 2: Absolute Fallback - Look for anything that looks like a job card structure
    if (jobs.length === 0) {
        console.log("JobPilot: Strategy 1 failed, trying absolute fallback...");
        const headings = document.querySelectorAll('h3, h4, .t-bold');
        headings.forEach(h => {
            const text = h.innerText.trim();
            if (text.length > 3) {
                let parent = h.parentElement;
                for (let i = 0; i < 4; i++) {
                    if (parent && (parent.innerText.includes('Posted') || parent.innerText.includes('Applied'))) {
                        // Found a possible job card
                        const company = parent.innerText.split(text)[1]?.trim().split('\n')[0];
                        if (company && company.length > 1) {
                            jobs.push({
                                title: text,
                                company: company,
                                externalId: (text + company).replace(/[^a-zA-Z0-9]/g, ''),
                                dateApplied: new Date().toISOString().split('T')[0],
                                source: 'LinkedIn',
                                status: 'applied'
                            });
                        }
                        break;
                    }
                    parent = parent?.parentElement;
                }
            }
        });
    }

    return jobs;
}

function scrapeNaukri() {
    const jobs = [];
    const rows = document.querySelectorAll('.applied-job-row, .app-history-card, .job-item, [class*="job-item"]');

    rows.forEach(row => {
        try {
            const title = row.querySelector('.job-title, .title, [class*="title"]')?.innerText.trim();
            const company = row.querySelector('.company-name, .company, [class*="company"]')?.innerText.trim();
            const externalId = row.getAttribute('id') || row.getAttribute('data-id') || (title + company).replace(/[^a-zA-Z0-9]/g, '');

            if (title && company) {
                jobs.push({
                    title,
                    company,
                    externalId,
                    dateApplied: new Date().toISOString().split('T')[0],
                    source: 'Naukri',
                    status: 'applied'
                });
            }
        } catch (e) {
            console.error("JobPilot: Naukri scrape error", e);
        }
    });

    return jobs;
}

async function performSync(silent = false) {
    console.log("JobPilot: Sync triggering...");

    if (typeof chrome === 'undefined' || !chrome.runtime || !chrome.runtime.id) {
        if (!silent) alert("Extension context lost. Please refresh the page (F5)!");
        return;
    }

    let jobs = [];
    let platform = '';

    const host = window.location.host;
    if (host.includes('linkedin.com')) {
        jobs = scrapeLinkedIn();
        platform = 'LinkedIn';
    } else if (host.includes('naukri.com')) {
        jobs = scrapeNaukri();
        platform = 'Naukri';
    }

    if (jobs.length === 0) {
        if (!silent) {
            alert("STILL NO JOBS DETECTED.\n\nPlease check your console (F12) and tell me if you see any errors. \n\nI have added a Strategy 2 fallback. Try refreshing one more time.");
        }
        return;
    }

    console.log("JobPilot: Detected " + jobs.length + " jobs. Communicating with background script...");
    const btn = document.getElementById('jobpilot-sync-btn');
    if (btn && !silent) btn.innerText = "Syncing " + jobs.length + "...";

    // Use a try-catch for the message send
    try {
        chrome.runtime.sendMessage({
            type: 'SYNC_JOBS',
            jobs,
            platform
        }, (response) => {
            if (chrome.runtime.lastError) {
                console.error("JobPilot Messaging Error:", chrome.runtime.lastError.message);
                if (!silent) alert("Sync Service Error: Please refresh Chrome Extensions and the page.");
                return;
            }

            if (response && response.success) {
                console.log("JobPilot: Sync Success!");
                if (btn && !silent) {
                    btn.innerText = `Synced ${response.count} Jobs!`;
                    btn.style.background = "#10b981";
                    setTimeout(() => {
                        btn.innerText = 'Sync with Job Board Assistant';
                        btn.style.background = "linear-gradient(135deg,#6366f1,#8b5cf6)";
                    }, 3000);
                }
            } else {
                if (!silent) alert("Sync Failed: The app might be offline. Please run start.bat");
            }
        });
    } catch (e) {
        console.error("Message send failed:", e);
        if (!silent) alert("Connection lost. Refresh the page.");
    }
}

function injectSyncButton() {
    if (document.getElementById('jobpilot-sync-btn')) return;
    const url = window.location.href;
    if (!url.includes('tracker') && !url.includes('history')) return;

    const btn = document.createElement('button');
    btn.id = 'jobpilot-sync-btn';
    btn.innerText = 'Sync with Job Board Assistant';
    btn.style.cssText = 'position:fixed;bottom:20px;right:20px;z-index:9999;padding:12px 24px;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:white;border:none;border-radius:12px;font-weight:600;cursor:pointer;box-shadow:0 4px 15px rgba(0,0,0,0.3);font-family:sans-serif;';

    btn.onclick = () => performSync(false);
    document.body.appendChild(btn);
    console.log("JobPilot: Sync button injected.");
}

setInterval(injectSyncButton, 2000);
setTimeout(() => performSync(true), 5000);
setInterval(() => performSync(true), 60000);
