import { useEffect, useState } from 'react';
import { ToastContainer } from './components/common/ToastContainer';
import { BottomNav } from './components/navigation/BottomNav';
import { Sidebar } from './components/navigation/Sidebar';
import { TopBar } from './components/navigation/TopBar';
import { DEFAULT_ATS_ANALYSIS } from './data/mockAnalysis';
import { INITIAL_CHAT_MESSAGES } from './data/mockChat';
import { MOCK_HISTORY_ITEMS } from './data/mockHistory';
import { DEFAULT_USER_PROFILE } from './data/mockProfile';
import { useToast } from './hooks/useToast';
import { AIChatPage } from './pages/AIChatPage';
import { AnalyzerPage } from './pages/AnalyzerPage';
import { AuthPage } from './pages/AuthPage';
import { HistoryPage } from './pages/HistoryPage';
import { HomePage } from './pages/HomePage';
import { ProfilePage } from './pages/ProfilePage';
import { ResultsPage } from './pages/ResultsPage';
import { AuthSessionUser, authService } from './services/authService';
import { ATSAnalysisResult, HistoryAnalysisItem } from './types/analysis';
import { ChatMessage } from './types/chat';
import { NavScreen, UserProfileSettings } from './types/navigation';

export function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeScreen, setActiveScreen] = useState<NavScreen>('home');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [profile, setProfile] = useState<UserProfileSettings>(DEFAULT_USER_PROFILE);
  const [history, setHistory] = useState<HistoryAnalysisItem[]>(MOCK_HISTORY_ITEMS);
  const [activeAnalysis, setActiveAnalysis] = useState<ATSAnalysisResult>(DEFAULT_ATS_ANALYSIS);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);

  const { toasts, showToast, dismissToast } = useToast();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', profile.theme);
  }, [profile.theme]);

  const handleNavigate = (screen: NavScreen) => {
    setActiveScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuthenticated = (user: AuthSessionUser) => {
    setProfile((prev) => ({
      ...prev,
      name: user.name,
      email: user.email,
    }));
    setIsAuthenticated(true);
    setActiveScreen('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    await authService.signOut();
    setIsAuthenticated(false);
    setActiveScreen('home');
    showToast('Signed out of Career-Sync-AI', 'info');
  };

  const handleAnalysisComplete = (result: ATSAnalysisResult) => {
    setActiveAnalysis(result);

    if (profile.autoSaveHistory) {
      const historyEntry: HistoryAnalysisItem = {
        id: result.id,
        jobTitle: result.jobTitle,
        companyName: result.companyName,
        resumeFileName: result.resumeFileName,
        atsScore: result.metrics.atsMatchScore,
        analyzedDate: 'Today',
        verdict: result.recommendation.verdict,
        result,
      };
      setHistory((prev) => [historyEntry, ...prev]);
    }

    setChatMessages([
      {
        id: `msg-intro-${result.id}`,
        sender: 'assistant',
        content: `Analysis complete for ${result.jobTitle} at ${result.companyName}. Your ATS compatibility score is ${result.metrics.atsMatchScore}% (${result.matchLabel}). Ask me how to close your ${result.missingSkills.length} missing skill gaps.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        highlights: [
          `ATS Match: ${result.metrics.atsMatchScore}%`,
          `Verdict: ${result.recommendation.verdict}`,
        ],
      },
    ]);

    handleNavigate('results');
  };

  const handleSelectHistoryItem = (item: HistoryAnalysisItem) => {
    setActiveAnalysis(item.result);
    handleNavigate('results');
  };

  const handleDeleteHistoryItem = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
    showToast('Analysis deleted from history', 'info');
  };

  const handleClearAllHistory = () => {
    setHistory([]);
    showToast('All local analysis history cleared', 'info');
  };

  if (!isAuthenticated) {
    return (
      <>
        <AuthPage onAuthenticated={handleAuthenticated} onShowToast={showToast} />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  return (
    <div className="app-layout">
      <Sidebar
        activeScreen={activeScreen}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        onNavigate={handleNavigate}
        userName={profile.name}
        userRole={profile.roleTitle}
      />

      <div className="main-wrapper">
        <TopBar
          activeScreen={activeScreen}
          userName={profile.name}
          onNavigate={handleNavigate}
        />

        <main className="page-container">
          {activeScreen === 'home' && (
            <HomePage
              profile={profile}
              history={history}
              onNavigate={handleNavigate}
              onSelectHistoryItem={handleSelectHistoryItem}
            />
          )}

          {activeScreen === 'analyzer' && (
            <AnalyzerPage
              onAnalysisComplete={handleAnalysisComplete}
              onShowToast={showToast}
            />
          )}

          {activeScreen === 'results' && (
            <ResultsPage result={activeAnalysis} onNavigate={handleNavigate} />
          )}

          {activeScreen === 'history' && (
            <HistoryPage
              history={history}
              onViewResults={handleSelectHistoryItem}
              onDeleteItem={handleDeleteHistoryItem}
              onNavigate={handleNavigate}
            />
          )}

          {activeScreen === 'chat' && (
            <AIChatPage
              activeAnalysis={activeAnalysis}
              messages={chatMessages}
              onMessagesChange={setChatMessages}
              onShowToast={showToast}
            />
          )}

          {activeScreen === 'profile' && (
            <ProfilePage
              profile={profile}
              onUpdateProfile={setProfile}
              onClearHistory={handleClearAllHistory}
              onLogout={() => void handleLogout()}
              onShowToast={showToast}
            />
          )}
        </main>
      </div>

      <BottomNav activeScreen={activeScreen} onNavigate={handleNavigate} />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
