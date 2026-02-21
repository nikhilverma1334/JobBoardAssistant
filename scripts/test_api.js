
async function testSync() {
    console.log("🚀 Testing Sync Server...");
    const job = {
        platform: 'LinkedIn',
        jobs: [{
            title: 'Automated Test Job',
            company: 'DeepMind',
            externalId: 'test-' + Date.now(),
            status: 'applied'
        }]
    };

    try {
        const postResp = await fetch('http://127.0.0.1:5000/api/sync', {
            method: 'POST',
            body: JSON.stringify(job),
            headers: { 'Content-Type': 'application/json' }
        });
        const postData = await postResp.json();
        console.log("✅ POST result:", postData);

        const getResp = await fetch('http://127.0.0.1:5000/api/pending');
        const getData = await getResp.json();
        console.log("📋 Current Pending Jobs:", getData);
    } catch (e) {
        console.error("❌ Test failed:", e.message);
    }
}

testSync();
