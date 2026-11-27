import {
  FileSearch,
  History,
  Home,
  MessageSquareText,
  User,
} from 'lucide-react';
import { NavScreen } from '../../types/navigation';

interface BottomNavProps {
  activeScreen: NavScreen;
  onNavigate: (screen: NavScreen) => void;
}

const MOBILE_TABS: { id: NavScreen; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'analyzer', label: 'Analyze', icon: FileSearch },
  { id: 'history', label: 'History', icon: History },
  { id: 'chat', label: 'AI Assistant', icon: MessageSquareText },
  { id: 'profile', label: 'Profile', icon: User },
];

export function BottomNav({ activeScreen, onNavigate }: BottomNavProps) {
  const effectiveActive: NavScreen =
    activeScreen === 'results' ? 'analyzer' : activeScreen;

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      {MOBILE_TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = effectiveActive === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            className={`bottom-nav-item${isActive ? ' active' : ''}`}
            onClick={() => onNavigate(tab.id)}
            aria-current={isActive ? 'page' : undefined}
          >
            <Icon size={20} strokeWidth={isActive ? 2.3 : 1.85} />
            <span>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
