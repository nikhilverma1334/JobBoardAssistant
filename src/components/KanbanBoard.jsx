import React from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, STATUSES, COLUMNS } from '../db/db';
import { Edit2, ExternalLink, Calendar, MapPin } from 'lucide-react';

const KanbanBoard = ({ openEditModal }) => {
    const jobs = useLiveQuery(() => db.jobs.toArray()) || [];

    const updateStatus = async (jobId, newStatus) => {
        await db.jobs.update(jobId, { status: newStatus });
    };

    const getJobsForStatus = (status) => jobs.filter(j => j.status === status);

    return (
        <div className="board">
            {COLUMNS.map((column) => (
                <div key={column.id} className="column">
                    <div className="column-header">
                        <div className="column-title">
                            <div className="column-dot" style={{ background: column.color }} />
                            {column.title}
                            <span style={{ marginLeft: '8px', opacity: 0.5, fontSize: '0.875rem' }}>
                                {getJobsForStatus(column.id).length}
                            </span>
                        </div>
                    </div>

                    <div className="job-list">
                        {getJobsForStatus(column.id).map((job) => (
                            <div
                                key={job.id}
                                className="job-card"
                                onClick={() => openEditModal(job)}
                            >
                                <div className="job-title">{job.title}</div>
                                <div className="job-company">{job.company}</div>

                                <div className="job-meta">
                                    <span className="badge">
                                        <MapPin size={12} style={{ marginRight: '4px' }} />
                                        {job.source}
                                    </span>
                                    <span className="badge">
                                        <Calendar size={12} style={{ marginRight: '4px' }} />
                                        {(() => {
                                            try {
                                                return job.dateApplied ? new Date(job.dateApplied).toLocaleDateString() : 'No date';
                                            } catch (e) { return 'Invalid date'; }
                                        })()}
                                    </span>
                                </div>

                                <div style={{ marginTop: '1rem', display: 'flex', gap: '8px' }}>
                                    {column.id !== STATUSES.REJECTED && column.id !== STATUSES.OFFER && (
                                        <select
                                            className="form-input status-select"
                                            value={job.status}
                                            onChange={(e) => {
                                                e.stopPropagation();
                                                updateStatus(job.id, e.target.value);
                                            }}
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            {COLUMNS.map(c => (
                                                <option key={c.id} value={c.id}>{c.title}</option>
                                            ))}
                                        </select>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default KanbanBoard;
