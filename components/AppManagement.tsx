import React, { useState } from 'react';
import Card from './ui/Card';
import { useMockData } from '../hooks/useMockData';
import AppOfTheDay from './AppOfTheDay';

const AppManagement: React.FC = () => {
  const { notice, appStatus, updateNotice, updateAppStatus } = useMockData();
  const [newNotice, setNewNotice] = useState('');
  const [isNoticeSaved, setIsNoticeSaved] = useState(false);
  const [isStatusSaved, setIsStatusSaved] = useState(false);
  const [isServerStatusSaved, setIsServerStatusSaved] = useState(false);
  const [activeTab, setActiveTab] = useState('general');


  const handlePublishNotice = () => {
    if (newNotice.trim()) {
      updateNotice(newNotice.trim());
      setNewNotice('');
      setIsNoticeSaved(true);
      setTimeout(() => setIsNoticeSaved(false), 2500);
    }
  };
  
  const handleToggleMaintenance = () => {
    updateAppStatus({ maintenanceMode: !appStatus.maintenanceMode });
    setIsStatusSaved(true);
    setTimeout(() => setIsStatusSaved(false), 2500);
  };

  const handleToggleServer = () => {
    updateAppStatus({ serverOnline: !appStatus.serverOnline });
    setIsServerStatusSaved(true);
    setTimeout(() => setIsServerStatusSaved(false), 2500);
  };

  return (
    <div>
        <div className="border-b border-slate-200 dark:border-slate-700 mb-6">
          <nav className="-mb-px flex space-x-8" aria-label="Tabs">
              <button onClick={() => setActiveTab('general')} className={`${activeTab === 'general' ? 'border-primary-500 text-primary-600 dark:text-primary-400' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-300 dark:hover:border-slate-600'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm focus:outline-none`}>
                  General Settings
              </button>
              <button onClick={() => setActiveTab('appoftheday')} className={`${activeTab === 'appoftheday' ? 'border-primary-500 text-primary-600 dark:text-primary-400' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-300 dark:hover:border-slate-600'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm focus:outline-none`}>
                  App of the Day
              </button>
          </nav>
        </div>

        {activeTab === 'general' && (
             <div className="max-w-4xl mx-auto space-y-6">
                <Card>
                    <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4">Notice Board</h2>
                    <div className="bg-primary-50 dark:bg-primary-900/20 p-4 rounded-lg mb-4 border border-primary-200 dark:border-primary-800/50">
                    <h3 className="font-semibold text-slate-700 dark:text-slate-300">Current Notice:</h3>
                    <p className="text-slate-600 dark:text-slate-400 mt-1 italic">"{notice.message}"</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-2 text-right">Last updated: {new Date(notice.lastUpdated).toLocaleString()}</p>
                    </div>
                    <div>
                    <label htmlFor="notice" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Publish a New Notice
                    </label>
                    <textarea
                        id="notice"
                        rows={4}
                        className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-slate-300 rounded-md dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                        placeholder="Enter a message to display to all users in the app..."
                        value={newNotice}
                        onChange={(e) => setNewNotice(e.target.value)}
                    />
                    </div>
                    <div className="mt-4 flex justify-end items-center">
                        {isNoticeSaved && <span className="text-green-600 dark:text-green-400 mr-4 text-sm font-medium">Notice published!</span>}
                        <button onClick={handlePublishNotice} className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 shadow-sm">
                        Publish
                    </button>
                    </div>
                </Card>

                <Card>
                    <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4">App & Server Status</h2>
                    <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                        <div>
                            <h3 className="font-medium text-slate-800 dark:text-slate-200">Maintenance Mode</h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400">When enabled, users will see a maintenance message but the app remains online.</p>
                        </div>
                        <div className="flex items-center">
                            {isStatusSaved && <span className="text-green-600 dark:text-green-400 mr-4 text-sm font-medium">Saved!</span>}
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" checked={appStatus.maintenanceMode} onChange={handleToggleMaintenance} className="sr-only peer" />
                                <div className="w-11 h-6 bg-slate-200 dark:bg-slate-600 rounded-full peer peer-focus:ring-2 peer-focus:ring-primary-300 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                            </label>
                        </div>
                    </div>
                    
                    <hr className="my-4 dark:border-slate-700" />

                    <div className="flex items-center justify-between p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800/50">
                        <div>
                            <h3 className="font-medium text-slate-800 dark:text-slate-200">App Server Status</h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Turn the app server ON or OFF. When OFF, the app is completely unavailable.</p>
                        </div>
                        <div className="flex items-center">
                            {isServerStatusSaved && <span className="text-green-600 dark:text-green-400 mr-4 text-sm font-medium">Saved!</span>}
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" checked={appStatus.serverOnline} onChange={handleToggleServer} className="sr-only peer" />
                                <div className="w-11 h-6 bg-slate-200 dark:bg-slate-600 rounded-full peer peer-focus:ring-2 peer-focus:ring-red-300 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                            </label>
                        </div>
                    </div>
                </Card>
            </div>
        )}

        {activeTab === 'appoftheday' && (
            <AppOfTheDay />
        )}
    </div>
  );
};

export default AppManagement;