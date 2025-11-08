
import React from 'react';
import { AppProvider, useAppContext } from './context/AppContext';
import AuthScreen from './screens/AuthScreen';
import DashboardScreen from './screens/DashboardScreen';
import SettingsScreen from './screens/SettingsScreen';
import { Screen } from './types';
import { SettingsIcon, LogoutIcon, DashboardIcon } from './components/Icons';

const AppContent: React.FC = () => {
    const { isAuthenticated, currentScreen, setScreen, logout } = useAppContext();

    if (!isAuthenticated) {
        return <AuthScreen />;
    }

    const renderScreen = () => {
        switch (currentScreen) {
            case 'DASHBOARD':
                return <DashboardScreen />;
            case 'SETTINGS':
                return <SettingsScreen />;
            default:
                return <DashboardScreen />;
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col">
            <main className="flex-grow pb-20">
                {renderScreen()}
            </main>
            <nav className="fixed bottom-0 left-0 right-0 bg-gray-800 border-t border-gray-700 flex justify-around p-2">
                <button 
                    onClick={() => setScreen('DASHBOARD')} 
                    className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-colors ${currentScreen === 'DASHBOARD' ? 'text-blue-400' : 'text-gray-400 hover:bg-gray-700'}`}
                >
                    <DashboardIcon className="w-6 h-6" />
                    <span className="text-xs">Dashboard</span>
                </button>
                <button 
                    onClick={() => setScreen('SETTINGS')} 
                    className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-colors ${currentScreen === 'SETTINGS' ? 'text-blue-400' : 'text-gray-400 hover:bg-gray-700'}`}
                >
                    <SettingsIcon className="w-6 h-6" />
                    <span className="text-xs">Settings</span>
                </button>
                <button 
                    onClick={logout} 
                    className="flex flex-col items-center gap-1 p-2 rounded-lg text-gray-400 hover:bg-gray-700 transition-colors"
                >
                    <LogoutIcon className="w-6 h-6" />
                    <span className="text-xs">Logout</span>
                </button>
            </nav>
        </div>
    );
};


const App: React.FC = () => {
    return (
        <AppProvider>
            <AppContent />
        </AppProvider>
    );
};

export default App;
