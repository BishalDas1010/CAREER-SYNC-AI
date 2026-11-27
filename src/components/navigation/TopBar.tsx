import { ChevronRight, Plus, Sparkles } from 'lucide-react';
import { NavScreen } from '../../types/navigation';
import { Avatar } from '../common/Avatar';

interface TopBarProps {
  activeScreen: NavScreen;
  userName: string;
  onNavigate: (screen: NavScreen) => void;
}

const SCREEN_TITLES: Record<NavScreen, string> = {
  home: 'Dashboard',
  analyzer: 'Resume Analyzer',
  results: 'ATS Analysis Results',
  history: 'Resume History',
  chat: 'AI Follow-Up Assistant',
  profile: 'Profile & Settings',
};

export function TopBar({ activeScreen, userName, onNavigate }: TopBarProps) {
  const title = SCREEN_TITLES[activeScreen];

  return (
    <>
      <header className="mobile-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
          <div className="brand-mark" style={{ width: 30, height: 30 }} aria-hidden="true">
            <Sparkles size={16} />
          </div>
          <span
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: 15,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {activeScreen === 'home' ? 'Career-Sync-AI' : title}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('profile')}
          aria-label="Open profile"
          style={{
            border: 'none',
            background: 'transparent',
            padding: 2,
            cursor: 'pointer',
            borderRadius: '50%',
          }}
        >
          <Avatar name={userName} />
        </button>
      </header>

      <header className="desktop-topbar">
        <div className="breadcrumb-text">
          <span>Career-Sync-AI</span>
          <ChevronRight size={14} />
          <span className="breadcrumb-current">{title}</span>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onNavigate('analyzer')}
          style={{ minHeight: 38, padding: '8px 14px', fontSize: 13.5 }}
        >
          <Plus size={16} />
          New Analysis
        </button>
      </header>
    </>
  );
}
