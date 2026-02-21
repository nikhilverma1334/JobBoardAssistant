chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    console.log("JobPilot Background: Incoming request:", request.type);

    if (request.type === 'SYNC_JOBS') {
        const url = 'http://127.0.0.1:5000/api/sync';
        console.log(`JobPilot Background: Syncing ${request.jobs.length} jobs to server...`);

        fetch(url, {
            method: 'POST',
            mode: 'cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                jobs: request.jobs,
                platform: request.platform
            })
        })
            .then(async response => {
                if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
                const data = await response.json();
                console.log("JobPilot Background: Sync completed successfully", data);
                sendResponse({ success: true, count: data.count || request.jobs.length });
            })
            .catch(error => {
                console.error('JobPilot Background: Sync failed:', error.message);
                sendResponse({ success: false, error: error.message });
            });

        return true; // Keep the message channel open for async response
    }
});

// Periodic self-test
console.log("JobPilot Background: Service Worker started at " + new Date().toLocaleTimeString());
