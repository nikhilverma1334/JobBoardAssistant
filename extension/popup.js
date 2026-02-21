async function checkStatus() {
    const statusDiv = document.getElementById('status');
    const testBtn = document.getElementById('testBtn');

    try {
        const response = await fetch('http://127.0.0.1:5000/api/pending');
        if (response.ok) {
            statusDiv.innerText = 'App Connected';
            statusDiv.className = 'status online';
        } else {
            statusDiv.innerText = 'App Error (' + response.status + ')';
            statusDiv.className = 'status offline';
        }
    } catch (e) {
        statusDiv.innerText = 'App Offline';
        statusDiv.className = 'status offline';
    }
}

document.getElementById('testBtn').onclick = async () => {
    const btn = document.getElementById('testBtn');
    btn.innerText = 'Syncing...';

    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
        if (tabs[0]) {
            chrome.tabs.sendMessage(tabs[0].id, { type: "TRIGGER_SYNC" }, function (response) {
                if (chrome.runtime.lastError) {
                    alert("Please refresh the Job Tracker page first!");
                } else {
                    alert(response.message || "Sync triggered!");
                }
                btn.innerText = 'Manual Sync Check';
            });
        }
    });
};

checkStatus();
setInterval(checkStatus, 5000);
