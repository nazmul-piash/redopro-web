import React, { useState } from 'react';
import { useApp, AppProvider } from './store';
import { Role } from './types';
import { LandingPage } from './components/LandingPage';
import { UserDashboard, CollectorDashboard } from './components/Dashboards';
import { SurveyPopupModal } from './components/SurveyPopupModal';
import { SurveyPage } from './components/SurveyPage';
import { LogOut, ClipboardList } from 'lucide-react';

// API key check temporarily disabled for the prototype web page.

const MainApp: React.FC = () => {
  const { currentUser, logout } = useApp();
  const [showSurveyPage, setShowSurveyPage] = useState(false);
  const [showSurveyPopup, setShowSurveyPopup] = useState(() => {
    try {
      return localStorage.getItem('peace_tree_survey_completed') !== 'true';
    } catch {
      return true;
    }
  });

  const handleOpenSurvey = () => {
    setShowSurveyPopup(false);
    setShowSurveyPage(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSurveyComplete = () => {
    try {
      localStorage.setItem('peace_tree_survey_completed', 'true');
    } catch {
      // Ignore storage errors
    }
  };

  if (showSurveyPage) {
    return (
      <SurveyPage
        onBack={() => setShowSurveyPage(false)}
        onComplete={handleSurveyComplete}
      />
    );
  }

  if (!currentUser) {
    return (
      <>
        <LandingPage onOpenSurvey={handleOpenSurvey} />
        <SurveyPopupModal
          isOpen={showSurveyPopup}
          onStartSurvey={handleOpenSurvey}
          onDismiss={() => setShowSurveyPopup(false)}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 font-sans selection:bg-emerald-100">
      <div className="w-full min-h-screen flex flex-col relative">
        {/* Header */}
        <header className="p-6 flex justify-between items-center bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-zinc-100">
          <div className="flex items-center gap-3 max-w-7xl mx-auto w-full">
            <div className="flex items-center gap-3 flex-1">
              <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-emerald-100">
                P
              </div>
              <div>
                <h1 className="text-lg font-black tracking-tighter leading-none">Peace Tree</h1>
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mt-1">
                  {currentUser.role === Role.USER ? 'Recycler' : 'Collector'} Profile
                </p>
              </div>
            </div>
            <button
              onClick={handleOpenSurvey}
              className="px-4 py-2.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-emerald-100 transition-all inline-flex items-center gap-2"
            >
              <ClipboardList className="w-4 h-4" />
              <span className="hidden sm:inline">Survey</span>
            </button>
            <button 
              onClick={logout}
              className="p-3 bg-zinc-100 text-zinc-400 rounded-xl hover:bg-red-50 hover:text-red-500 transition-all active:scale-90"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </header>
        <SurveyPopupModal
          isOpen={showSurveyPopup}
          onStartSurvey={handleOpenSurvey}
          onDismiss={() => setShowSurveyPopup(false)}
        />

        {/* Dashboard Content */}
        <main className="flex-1 p-6 overflow-y-auto max-w-7xl mx-auto w-full">
          {currentUser.role === Role.USER && <UserDashboard />}
          {currentUser.role === Role.COLLECTOR && <CollectorDashboard />}
        </main>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
};

export default App;
