import { useState } from 'react';
import TopNav from '../components/layout/TopNav';
import { useData } from '../context/DataContext';

export default function SettingsPage() {
  const { loadSampleData, addToast } = useData();
  const [notifications, setNotifications] = useState(true);
  const [autoClean, setAutoClean] = useState(false);

  return (
    <>
      <TopNav pageName="Settings" />
      <main className="flex-1 p-6 max-w-2xl animate-fade-in overflow-y-auto min-h-0">
        <div className="space-y-6">
          <div className="card p-5">
            <h3 className="card-title mb-4 text-text-primary">General</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-text-primary text-sm">Push Notifications</p>
                  <p className="text-text-secondary text-xs">Receive alerts for new data uploads</p>
                </div>
                <button
                  type="button"
                  onClick={() => setNotifications(!notifications)}
                  className={`w-12 h-6 rounded-full transition-colors relative ${
                    notifications ? 'bg-accent-teal' : 'bg-border'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 w-5 h-5 rounded-full bg-navy-darkest transition-transform ${
                      notifications ? 'translate-x-6' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-text-primary text-sm">Auto-Clean on Upload</p>
                  <p className="text-text-secondary text-xs">Automatically fix data issues after upload</p>
                </div>
                <button
                  type="button"
                  onClick={() => setAutoClean(!autoClean)}
                  className={`w-12 h-6 rounded-full transition-colors relative ${
                    autoClean ? 'bg-accent-teal' : 'bg-border'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 w-5 h-5 rounded-full bg-navy-darkest transition-transform ${
                      autoClean ? 'translate-x-6' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          <div className="card p-5">
            <h3 className="card-title mb-4 text-text-primary">Data</h3>
            <div className="space-y-4">
              <button
                type="button"
                className="btn-secondary w-full"
                onClick={() => {
                  loadSampleData();
                }}
              >
                Load Sample Data
              </button>
              <button
                type="button"
                className="btn-secondary w-full"
                onClick={() => addToast('Export feature coming soon', 'info')}
              >
                Export Cleaned Data
              </button>
            </div>
          </div>

          <div className="card p-5">
            <h3 className="card-title mb-4 text-text-primary">About</h3>
            <div className="space-y-2 text-sm">
              <p className="text-text-secondary">
                <span className="text-text-primary">App:</span> Right Ads Smart Dashboard
              </p>
              <p className="text-text-secondary">
                <span className="text-text-primary">Version:</span> 1.0.0
              </p>
              <p className="text-text-secondary">
                <span className="text-text-primary">Processing:</span> Client-side (browser only)
              </p>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
