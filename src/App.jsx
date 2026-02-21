import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Trello,
  Plus,
  Search,
  Briefcase,
  TrendingUp
} from 'lucide-react';
import { db, STATUSES } from './db/db';
import Dashboard from './components/Dashboard';
import KanbanBoard from './components/KanbanBoard';
import JobForm from './components/JobForm';
import SyncCenter from './components/SyncCenter';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);

  console.log("💎 App Component Rendering - Active Tab:", activeTab);

  const openAddModal = () => {
    setEditingJob(null);
    setIsModalOpen(true);
  };

  const openEditModal = (job) => {
    setEditingJob(job);
    setIsModalOpen(true);
  };

  return (
    <div className="app-container">
      <nav className="sidebar">
        <div className="logo-container" onClick={() => setActiveTab('dashboard')} style={{ cursor: 'pointer' }}>
          <Briefcase className="logo-icon" />
          <span className="logo-text">JobPilot</span>
        </div>

        <div className="sidebar-nav">
          <div
            className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </div>
          <div
            className={`nav-item ${activeTab === 'board' ? 'active' : ''}`}
            onClick={() => setActiveTab('board')}
          >
            <Trello size={20} />
            <span>Kanban Board</span>
          </div>
          <div
            className={`nav-item ${activeTab === 'sync' ? 'active' : ''}`}
            onClick={() => setActiveTab('sync')}
          >
            <TrendingUp size={20} />
            <span>Sync Center</span>
          </div>
        </div>

        <div style={{ marginTop: 'auto', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '16px' }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Today's Goal</p>
          <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', margin: '8px 0', overflow: 'hidden' }}>
            <div
              style={{ height: '100%', background: 'var(--accent-primary)', width: '60%' }}
            />
          </div>
          <p style={{ fontSize: '0.75rem' }}>Goal Tracking Active</p>
        </div>
      </nav>

      <main className="main-content">
        <header className="header">
          <div className="header-title">
            <h1>
              {activeTab === 'dashboard' ? 'Dashboard' :
                activeTab === 'board' ? 'Kanban Board' :
                  activeTab === 'sync' ? 'Sync Center' : 'Application Board'}
            </h1>
            <p>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
          </div>

          <div className="header-actions">
            {activeTab === 'board' && (
              <button className="btn-primary" onClick={openAddModal}>
                <Plus size={20} />
                Add Application
              </button>
            )}
          </div>
        </header>

        <div className="tab-content">
          {activeTab === 'dashboard' ? (
            <Dashboard openEditModal={openEditModal} />
          ) : activeTab === 'board' ? (
            <KanbanBoard openEditModal={openEditModal} />
          ) : (
            <SyncCenter />
          )}
        </div>
      </main>

      {isModalOpen && (
        <JobForm
          onClose={() => setIsModalOpen(false)}
          editingJob={editingJob}
        />
      )}
    </div>
  );
}

export default App;
