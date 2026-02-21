import React, { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, STATUSES } from '../db/db';
import { Target, TrendingUp, Clock, FileText, ChevronRight, Plus } from 'lucide-react';
import { format, subDays } from 'date-fns';

const Dashboard = ({ openEditModal }) => {
    console.log("📊 Dashboard Component Rendering");

    // Safety check for DB
    const jobs = useLiveQuery(() => db.jobs.toArray()) || [];
    const todayStr = format(new Date(), 'yyyy-MM-dd');
    const dailyStats = useLiveQuery(() => db.dailyStats.get(todayStr));
    const searchCount = dailyStats?.searchCount || 0;

    console.log(`📊 Dashboard Data: ${jobs.length} jobs found`);

    const stats = [
        {
            label: 'Applied Today',
            value: jobs.filter(j => {
                try {
                    return j.createdAt && format(new Date(j.createdAt), 'yyyy-MM-dd') === todayStr;
                } catch (e) { return false; }
            }).length,
            icon: <Target className="stat-icon" style={{ background: 'rgba(99, 102, 241, 0.1)', color: '#6366f1' }} />,
            change: 'Refreshed'
        },
        {
            label: 'Active Interviews',
            value: jobs.filter(j => j.status === STATUSES.INTERVIEWING).length,
            icon: <Clock className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }} />,
            change: 'Check Board'
        },
        {
            label: 'Daily Searches',
            value: searchCount,
            icon: <TrendingUp className="stat-icon" style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }} />,
            change: `${searchCount}/10`
        },
        {
            label: 'Total Applied',
            value: jobs.length,
            icon: <FileText className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }} />,
            change: 'Lifetime'
        }
    ];



    const recentJobs = [...jobs]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);

    return (
        <div className="dashboard-content">
            <div className="stats-grid">
                {stats.map((stat, i) => (
                    <div key={i} className="stat-card">
                        <div className="stat-header">
                            {stat.icon}
                            <span style={{ fontSize: '0.75rem', color: '#10b981' }}>{stat.change}</span>
                        </div>
                        <div className="stat-value">{stat.value}</div>
                        <div className="stat-label">{stat.label}</div>
                    </div>
                ))}
            </div>



            <div className="chart-container">
                <div className="chart-header">
                    <h3>Recent Applications</h3>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {recentJobs.length === 0 ? (
                        <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>No applications yet.</p>
                    ) : (
                        recentJobs.map(job => (
                            <div
                                key={job.id}
                                className="job-card"
                                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: 0, padding: '1rem' }}
                                onClick={() => openEditModal(job)}
                            >
                                <div>
                                    <div className="job-title" style={{ fontSize: '1rem' }}>{job.title}</div>
                                    <div className="job-company" style={{ marginBottom: 0 }}>{job.company} • {job.source}</div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                                    <span className="badge">
                                        {job.status.toUpperCase()}
                                    </span>
                                    <ChevronRight size={18} color="var(--text-secondary)" />
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
