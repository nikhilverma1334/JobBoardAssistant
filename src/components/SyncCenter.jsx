import React, { useState, useEffect } from 'react';
import { db } from '../db/db';
import { RefreshCw, Download, Check, AlertCircle, ExternalLink } from 'lucide-react';

const SyncCenter = () => {
    const [pendingJobs, setPendingJobs] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState('idle'); // idle, loading, success, error
    const [isAutoImport, setIsAutoImport] = useState(true);

    const fetchPending = async () => {
        try {
            const response = await fetch('http://127.0.0.1:5000/api/pending');
            const data = await response.json();
            setPendingJobs(data);
            setStatus('idle');
            return data;
        } catch (error) {
            console.error("Failed to fetch pending jobs:", error);
            setStatus('error');
            return [];
        }
    };

    const importJobs = async (jobsToImport = pendingJobs) => {
        if (!jobsToImport || jobsToImport.length === 0) return;

        setIsLoading(true);
        try {
            let importedCount = 0;
            for (const job of jobsToImport) {
                // Check for duplicates
                const existing = await db.jobs.where('externalId').equals(job.externalId).first();
                if (!existing) {
                    await db.jobs.add({
                        title: job.title,
                        company: job.company,
                        status: 'applied',
                        dateApplied: job.dateApplied || new Date().toISOString().split('T')[0],
                        source: job.source,
                        platform: job.platform,
                        externalId: job.externalId,
                        createdAt: new Date().toISOString(),
                        resumeUsed: 'To be updated'
                    });
                    importedCount++;
                }
            }

            // Clear on server
            await fetch('http://127.0.0.1:5000/api/clear', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ids: jobsToImport.map(j => j.externalId) })
            });

            setPendingJobs([]);
            setStatus('success');
            setTimeout(() => setStatus('idle'), 3000);
        } catch (error) {
            console.error("Import failed:", error);
            setStatus('error');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        const runSync = async () => {
            const jobs = await fetchPending();
            if (isAutoImport && jobs.length > 0) {
                console.log("⚡ Auto-importing new jobs...");
                await importJobs(jobs);
            }
        };

        runSync();
        const interval = setInterval(runSync, 10000); // Check every 10s
        return () => clearInterval(interval);
    }, [isAutoImport]);

    return (
        <div className="sync-center">
            <div className="chart-container" style={{ padding: '2.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
                    <div>
                        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem' }}>Automated Sync Center</h2>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div
                                onClick={() => setIsAutoImport(!isAutoImport)}
                                style={{
                                    width: '40px',
                                    height: '20px',
                                    borderRadius: '10px',
                                    background: isAutoImport ? 'var(--accent-primary)' : 'rgba(255,255,255,0.1)',
                                    position: 'relative',
                                    cursor: 'pointer',
                                    transition: 'all 0.3s ease'
                                }}
                            >
                                <div style={{
                                    width: '16px',
                                    height: '16px',
                                    borderRadius: '50%',
                                    background: 'white',
                                    position: 'absolute',
                                    top: '2px',
                                    left: isAutoImport ? '22px' : '2px',
                                    transition: 'all 0.3s ease'
                                }} />
                            </div>
                            <span style={{ fontSize: '0.875rem', color: isAutoImport ? 'var(--accent-primary)' : 'var(--text-secondary)', fontWeight: 600 }}>
                                {isAutoImport ? 'Auto-Import ON' : 'Auto-Import OFF'}
                            </span>
                        </div>
                    </div>
                    <button
                        className="btn-primary"
                        onClick={fetchPending}
                        disabled={isLoading}
                        style={{ background: 'rgba(255,255,255,0.05)', boxShadow: 'none', color: 'white' }}
                    >
                        <RefreshCw size={18} className={isLoading ? 'spin' : ''} />
                        Refresh
                    </button>
                </div>

                {status === 'error' && (
                    <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '1rem', borderRadius: '12px', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <AlertCircle size={20} />
                        <span>Sync Server is not running. Please start the server to use automatic tracking.</span>
                    </div>
                )}

                {pendingJobs.length > 0 ? (
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', background: 'rgba(99, 102, 241, 0.1)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <Download size={24} color="var(--accent-primary)" />
                                <div>
                                    <h4 style={{ margin: 0 }}>{pendingJobs.length} New Applications Found</h4>
                                    <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Ready to be added to your board.</p>
                                </div>
                            </div>
                            <button className="btn-primary" onClick={importJobs} disabled={isLoading}>
                                <Check size={18} />
                                Import All to Board
                            </button>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {pendingJobs.map((job) => (
                                <div
                                    key={job.externalId}
                                    className="job-card"
                                    style={{ margin: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                                >
                                    <div>
                                        <div style={{ fontWeight: 700 }}>{job.title}</div>
                                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{job.company}</div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <span className="badge" style={{ background: job.source === 'LinkedIn' ? 'rgba(10, 102, 194, 0.1)' : 'rgba(255, 117, 0, 0.1)', color: job.source === 'LinkedIn' ? '#0a66c2' : '#ff7500' }}>
                                            {job.source}
                                        </span>
                                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{job.dateApplied}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div style={{ textAlign: 'center', padding: '4rem 2rem', border: '2px dashed var(--border-color)', borderRadius: '24px' }}>
                        <div style={{ width: '64px', height: '64px', background: 'rgba(255,255,255,0.02)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center', marginBottom: '1.5rem', margin: '0 auto' }}>
                            <RefreshCw size={32} color="var(--text-secondary)" />
                        </div>
                        <h3>No pending syncs</h3>
                        <p style={{ color: 'var(--text-secondary)', maxWidth: '400px', margin: '0 auto' }}>
                            Jobs you sync from LinkedIn or Naukri using the extension will appear here for review.
                        </p>
                        <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center', gap: '1rem' }}>
                            <a
                                href="https://www.linkedin.com/jobs/tracker/applied/"
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ textDecoration: 'none', color: 'inherit', flex: 1 }}
                            >
                                <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', textAlign: 'left', transition: 'background 0.2s', cursor: 'pointer', border: '1px solid var(--border-color)' }} className="sync-link-card">
                                    <div style={{ fontWeight: 700, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <ExternalLink size={16} /> LinkedIn
                                    </div>
                                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>Go to "Applied Jobs" tracker.</p>
                                </div>
                            </a>
                            <a
                                href="https://www.naukri.com/apply/history"
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ textDecoration: 'none', color: 'inherit', flex: 1 }}
                            >
                                <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', textAlign: 'left', transition: 'background 0.2s', cursor: 'pointer', border: '1px solid var(--border-color)' }} className="sync-link-card">
                                    <div style={{ fontWeight: 700, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <ExternalLink size={16} /> Naukri
                                    </div>
                                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>Go to "Apply History" page.</p>
                                </div>
                            </a>
                        </div>
                    </div>
                )}
            </div>

            <div className="chart-container" style={{ marginTop: '2rem', border: '1px solid rgba(16, 185, 129, 0.2)', background: 'rgba(16, 185, 129, 0.02)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1rem' }}>
                    <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 10px #10b981' }} />
                    <h3 style={{ margin: 0 }}>Automated Extension Active</h3>
                </div>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                    The JobPilot Sync extension is now automatically loaded when you start the app using <strong>start.bat</strong>.
                    No manual installation is required!
                </p>

                <details style={{ cursor: 'pointer' }}>
                    <summary style={{ fontSize: '0.875rem', color: 'var(--accent-primary)', fontWeight: 600 }}>
                        Show Manual Setup Steps (if needed)
                    </summary>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginTop: '1.5rem' }}>
                        {[
                            { step: 1, text: 'Open Chrome Extensions (chrome://extensions)' },
                            { step: 2, text: 'Enable "Developer mode" in the top right' },
                            { step: 3, text: 'Click "Load unpacked"' },
                            { step: 4, text: `Select the folder: .../extension` }
                        ].map((item) => (
                            <div key={item.step} style={{ display: 'flex', gap: '12px' }}>
                                <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--bg-card)', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, flexShrink: 0 }}>
                                    {item.step}
                                </div>
                                <p style={{ fontSize: '0.875rem', margin: 0 }}>{item.text}</p>
                            </div>
                        ))}
                    </div>
                </details>
            </div>

            <style>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                .spin {
                    animation: spin 1s linear infinite;
                }
            `}</style>
        </div>
    );
};

export default SyncCenter;
