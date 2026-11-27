import { useState } from 'react';
import {
  Bell,
  Edit3,
  Info,
  LogOut,
  Moon,
  Shield,
  Sliders,
  Sun,
} from 'lucide-react';
import { Avatar } from '../components/common/Avatar';
import { Modal } from '../components/common/Modal';
import { ToggleSwitch } from '../components/common/ToggleSwitch';
import { ToastVariant } from '../hooks/useToast';
import { UserProfileSettings } from '../types/navigation';

interface ProfilePageProps {
  profile: UserProfileSettings;
  onUpdateProfile: (next: UserProfileSettings) => void;
  onClearHistory: () => void;
  onLogout: () => void;
  onShowToast: (message: string, variant?: ToastVariant) => void;
}

export function ProfilePage({
  profile,
  onUpdateProfile,
  onClearHistory,
  onLogout,
  onShowToast,
}: ProfilePageProps) {
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [aboutModalOpen, setAboutModalOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const [draftName, setDraftName] = useState(profile.name);
  const [draftEmail, setDraftEmail] = useState(profile.email);
  const [draftRole, setDraftRole] = useState(profile.roleTitle);
  const [draftLocation, setDraftLocation] = useState(profile.location);

  const openEditModal = () => {
    setDraftName(profile.name);
    setDraftEmail(profile.email);
    setDraftRole(profile.roleTitle);
    setDraftLocation(profile.location);
    setEditModalOpen(true);
  };

  const handleSaveAccount = () => {
    if (!draftName.trim() || !draftEmail.trim()) {
      onShowToast('Name and email cannot be empty.', 'warning');
      return;
    }
    onUpdateProfile({
      ...profile,
      name: draftName.trim(),
      email: draftEmail.trim(),
      roleTitle: draftRole.trim() || profile.roleTitle,
      location: draftLocation.trim() || profile.location,
    });
    setEditModalOpen(false);
    onShowToast('Profile details updated locally', 'success');
  };

  const updateSetting = <K extends keyof UserProfileSettings>(
    key: K,
    value: UserProfileSettings[K],
    toastMessage?: string,
  ) => {
    onUpdateProfile({ ...profile, [key]: value });
    if (toastMessage) {
      onShowToast(toastMessage, 'info');
    }
  };

  return (
    <div className="stack-lg">
      <div>
        <h1 style={{ fontSize: 'clamp(1.35rem, 2.3vw, 1.7rem)', fontWeight: 700 }}>
          Profile &amp; Settings
        </h1>
        <p style={{ fontSize: 14, color: 'var(--text-muted)', marginTop: 3 }}>
          Manage your account details, resume preferences, and workspace appearance.
        </p>
      </div>

      {/* User Profile Card */}
      <section
        className="card"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Avatar name={profile.name} size="lg" />
          <div>
            <h2 style={{ fontSize: 19, fontWeight: 700 }}>{profile.name}</h2>
            <div style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 2 }}>
              {profile.email}
            </div>
            <div
              style={{
                fontSize: 12.5,
                color: 'var(--text-muted)',
                marginTop: 4,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                flexWrap: 'wrap',
              }}
            >
              <span>{profile.roleTitle}</span>
              <span aria-hidden="true">·</span>
              <span>{profile.location}</span>
            </div>
          </div>
        </div>

        <button type="button" className="btn btn-secondary" onClick={openEditModal}>
          <Edit3 size={15} />
          Edit Account
        </button>
      </section>

      <div className="two-col-grid">
        {/* Resume Preferences */}
        <section className="card stack-md">
          <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sliders size={17} color="var(--primary)" />
            Resume Preferences
          </h3>

          <div>
            <label htmlFor="seniority-select" className="field-label">
              Target Experience Level
            </label>
            <select
              id="seniority-select"
              className="input-control"
              value={profile.targetSeniority}
              onChange={(e) =>
                updateSetting(
                  'targetSeniority',
                  e.target.value as UserProfileSettings['targetSeniority'],
                  `Target level set to ${e.target.value}`,
                )
              }
            >
              <option value="Entry-Level">Entry-Level</option>
              <option value="Mid-Level">Mid-Level</option>
              <option value="Senior">Senior</option>
              <option value="Lead">Lead</option>
            </select>
          </div>

          <div className="list-row">
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>Auto-save analyses to history</div>
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                Keep every ATS scan accessible from History
              </div>
            </div>
            <ToggleSwitch
              checked={profile.autoSaveHistory}
              onChange={(val) => updateSetting('autoSaveHistory', val)}
              ariaLabel="Toggle auto-save analyses"
            />
          </div>

          <div className="list-row">
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>Highlight missing keywords</div>
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                Emphasize unmet JD keywords in results
              </div>
            </div>
            <ToggleSwitch
              checked={profile.highlightMissingKeywords}
              onChange={(val) => updateSetting('highlightMissingKeywords', val)}
              ariaLabel="Toggle highlight missing keywords"
            />
          </div>
        </section>

        {/* Theme & Notification Settings */}
        <section className="card stack-md">
          <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Bell size={17} color="var(--accent)" />
            Appearance &amp; Notifications
          </h3>

          <div>
            <div className="field-label">Theme Settings</div>
            <div className="segmented-control" role="radiogroup" aria-label="Theme mode">
              <button
                type="button"
                className={`segmented-btn${profile.theme === 'light' ? ' active' : ''}`}
                onClick={() => updateSetting('theme', 'light', 'Light theme active')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <Sun size={14} />
                Light
              </button>
              <button
                type="button"
                className={`segmented-btn${profile.theme === 'dark' ? ' active' : ''}`}
                onClick={() => updateSetting('theme', 'dark', 'Dark theme active')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <Moon size={14} />
                Dark
              </button>
            </div>
          </div>

          <div className="list-row">
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>ATS Analysis Alerts</div>
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                Show completion banners after scans
              </div>
            </div>
            <ToggleSwitch
              checked={profile.emailAlerts}
              onChange={(val) => updateSetting('emailAlerts', val)}
              ariaLabel="Toggle ATS analysis alerts"
            />
          </div>

          <div className="list-row">
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>Upskill Plan Reminders</div>
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                Weekly focus prompts for top skill gaps
              </div>
            </div>
            <ToggleSwitch
              checked={profile.upskillReminders}
              onChange={(val) => updateSetting('upskillReminders', val)}
              ariaLabel="Toggle upskill reminders"
            />
          </div>
        </section>
      </div>

      {/* Privacy, Account & About */}
      <div className="two-col-grid">
        <section className="card stack-md">
          <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Shield size={17} color="var(--success)" />
            Privacy Settings
          </h3>

          <div className="list-row">
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>Anonymize resume previews</div>
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                Mask personal contact headers in shared views
              </div>
            </div>
            <ToggleSwitch
              checked={profile.anonymizeExports}
              onChange={(val) => updateSetting('anonymizeExports', val)}
              ariaLabel="Toggle anonymize resume previews"
            />
          </div>

          <div className="list-row">
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>Retain local session state</div>
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                Keep uploaded mock analyses in memory
              </div>
            </div>
            <ToggleSwitch
              checked={profile.retainLocalSession}
              onChange={(val) => updateSetting('retainLocalSession', val)}
              ariaLabel="Toggle retain local session state"
            />
          </div>

          <div style={{ paddingTop: 4 }}>
            <button
              type="button"
              className="btn btn-danger-ghost"
              onClick={onClearHistory}
              style={{ paddingLeft: 10, paddingRight: 10 }}
            >
              Clear Local Analysis History
            </button>
          </div>
        </section>

        <section className="card stack-md">
          <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Info size={17} color="var(--primary)" />
            Account &amp; About Career-Sync-AI
          </h3>

          <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            Career-Sync-AI helps job seekers evaluate ATS compatibility, surface missing
            skills, and build structured upskill plans. This frontend workspace runs entirely
            with local mock services and is structured for future Python FastAPI backend
            integration.
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setAboutModalOpen(true)}
            >
              About Career-Sync-AI
            </button>
            <button
              type="button"
              className="btn btn-danger-ghost"
              onClick={() => setLogoutModalOpen(true)}
            >
              <LogOut size={16} />
              Log Out
            </button>
          </div>
        </section>
      </div>

      {/* Edit Account Modal */}
      <Modal
        open={editModalOpen}
        title="Edit Account Details"
        onClose={() => setEditModalOpen(false)}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setEditModalOpen(false)}
            >
              Cancel
            </button>
            <button type="button" className="btn btn-primary" onClick={handleSaveAccount}>
              Save Changes
            </button>
          </>
        }
      >
        <div className="stack-md">
          <div>
            <label htmlFor="edit-name" className="field-label">
              Full Name
            </label>
            <input
              id="edit-name"
              type="text"
              className="input-control"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="edit-email" className="field-label">
              Email Address
            </label>
            <input
              id="edit-email"
              type="email"
              className="input-control"
              value={draftEmail}
              onChange={(e) => setDraftEmail(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="edit-role" className="field-label">
              Current / Target Role
            </label>
            <input
              id="edit-role"
              type="text"
              className="input-control"
              value={draftRole}
              onChange={(e) => setDraftRole(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="edit-location" className="field-label">
              Location
            </label>
            <input
              id="edit-location"
              type="text"
              className="input-control"
              value={draftLocation}
              onChange={(e) => setDraftLocation(e.target.value)}
            />
          </div>
        </div>
      </Modal>

      {/* About Modal */}
      <Modal
        open={aboutModalOpen}
        title="About Career-Sync-AI"
        onClose={() => setAboutModalOpen(false)}
        footer={
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setAboutModalOpen(false)}
          >
            Close
          </button>
        }
      >
        <div className="stack-sm">
          <p>
            <strong>Career-Sync-AI</strong> is an ATS resume analysis and career readiness
            interface designed for mobile Android and desktop browsers.
          </p>
          <p>
            Service modules under <code>src/services/</code> isolate document parsing, ATS
            scoring, and follow-up coaching so your Python backend can be connected without
            rewriting UI components.
          </p>
        </div>
      </Modal>

      {/* Logout Confirmation Modal */}
      <Modal
        open={logoutModalOpen}
        title="Log Out of Career-Sync-AI?"
        onClose={() => setLogoutModalOpen(false)}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setLogoutModalOpen(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              style={{ backgroundColor: 'var(--error)' }}
              onClick={() => {
                setLogoutModalOpen(false);
                onLogout();
              }}
            >
              Log Out
            </button>
          </>
        }
      >
        <p>
          You will be returned to the Career-Sync-AI sign-in screen. Your local workspace
          analyses will remain available when you sign back in.
        </p>
      </Modal>
    </div>
  );
}
