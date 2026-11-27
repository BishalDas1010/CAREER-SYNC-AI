import {
  FileSearch,
  History,
  Home,
  MessageSquareText,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  User,
} from 'lucide-react';
import { NavScreen } from '../../types/navigation';
import { Avatar } from '../common/Avatar';

interface SidebarProps {
  activeScreen: NavScreen;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onNavigate: (screen: NavScreen) => void;
  userName: string;
  userRole: string;
}

const NAV_ITEMS: { id: NavScreen; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'analyzer', label: 'Analyze', icon: FileSearch },
  { id: 'history', label: 'History', icon: History },
  { id: 'chat', label: 'AI Assistant', icon: MessageSquareText },
  { id: 'profile', label: 'Profile', icon: User },
];

export function Sidebar({
  activeScreen,
  collapsed,
  onToggleCollapse,
  onNavigate,
  userName,
  userRole,
}: SidebarProps) {
  const effectiveActive: NavScreen =
    activeScreen === 'results' ? 'analyzer' : activeScreen;

  return (
    <aside className={`desktop-sidebar${collapsed ? ' collapsed' : ''}`}>
      <div className="sidebar-brand-row">
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true">
            <Sparkles size={18} />
          </div>
          {!collapsed && <span className="brand-name">Career-Sync-AI</span>}
        </div>
        <button
          type="button"
          className="collapse-btn"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
        </button>
      </div>

      <nav className="sidebar-nav" aria-label="Primary navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = effectiveActive === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`sidebar-nav-btn${isActive ? ' active' : ''}`}
              onClick={() => onNavigate(item.id)}
              title={collapsed ? item.label : undefined}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon size={18} strokeWidth={isActive ? 2.2 : 1.9} />
              {!collapsed && <span>{item.label}</span>}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <button
          type="button"
          className="sidebar-user-btn"
          onClick={() => onNavigate('profile')}
          title={collapsed ? userName : undefined}
        >
          <Avatar name={userName} />
          {!collapsed && (
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: 13.5,
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {userName}
              </div>
              <div
                style={{
                  fontSize: 12,
                  color: 'var(--text-muted)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {userRole}
              </div>
            </div>
          )}
        </button>
      </div>
    </aside>
  );
}
