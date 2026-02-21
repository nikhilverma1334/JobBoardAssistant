import React, { useState, useEffect } from 'react';
import { X, Save, Trash2 } from 'lucide-react';
import { db, STATUSES } from '../db/db';

const JobForm = ({ onClose, editingJob }) => {
    const [formData, setFormData] = useState({
        title: '',
        company: '',
        status: STATUSES.APPLIED,
        dateApplied: new Date().toISOString().split('T')[0],
        source: '',
        resumeUsed: '',
        notes: ''
    });

    useEffect(() => {
        if (editingJob) {
            setFormData(editingJob);
        }
    }, [editingJob]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (editingJob) {
            await db.jobs.update(editingJob.id, formData);
        } else {
            await db.jobs.add({
                ...formData,
                createdAt: new Date().toISOString()
            });
        }
        onClose();
    };

    const handleDelete = async () => {
        if (editingJob && window.confirm('Are you sure you want to delete this application?')) {
            await db.jobs.delete(editingJob.id);
            onClose();
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div
                className="modal-content"
                onClick={(e) => e.stopPropagation()}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>{editingJob ? 'Edit Application' : 'New Application'}</h2>
                    <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Job Title</label>
                        <input
                            required
                            className="form-input"
                            placeholder="e.g. Senior Frontend Engineer"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Company</label>
                        <input
                            required
                            className="form-input"
                            placeholder="e.g. Google, Remote, etc."
                            value={formData.company}
                            onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group">
                            <label className="form-label">Source / Link</label>
                            <input
                                className="form-input"
                                placeholder="LinkedIn, Referral, etc."
                                value={formData.source}
                                onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Status</label>
                            <select
                                className="form-input"
                                value={formData.status}
                                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                            >
                                <option value={STATUSES.WISH_LIST}>Wishlist</option>
                                <option value={STATUSES.APPLIED}>Applied</option>
                                <option value={STATUSES.INTERVIEWING}>Interviewing</option>
                                <option value={STATUSES.OFFER}>Offer</option>
                                <option value={STATUSES.REJECTED}>Rejected</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Resume Used</label>
                        <input
                            className="form-input"
                            placeholder="e.g. Software_Eng_Resume_2024.pdf"
                            value={formData.resumeUsed}
                            onChange={(e) => setFormData({ ...formData, resumeUsed: e.target.value })}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Date Applied</label>
                        <input
                            type="date"
                            className="form-input"
                            value={formData.dateApplied}
                            onChange={(e) => setFormData({ ...formData, dateApplied: e.target.value })}
                        />
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                        {editingJob && (
                            <button
                                type="button"
                                className="btn-primary"
                                style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', boxShadow: 'none' }}
                                onClick={handleDelete}
                            >
                                <Trash2 size={20} />
                            </button>
                        )}
                        <button type="submit" className="btn-primary" style={{ flex: 1 }}>
                            <Save size={20} />
                            {editingJob ? 'Save Changes' : 'Add Application'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default JobForm;
