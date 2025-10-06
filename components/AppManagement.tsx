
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
        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex space-x-8" aria-label="Tabs">
              <button onClick={() => setActiveTab('general')} className={`${activeTab === 'general' ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm focus:outline-none`}>
                  General Settings
              </button>
              <button onClick={() => setActiveTab('appoftheday')} className={`${activeTab === 'appoftheday' ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm focus:outline-none`}>
                  App of the Day
              </button>
          </nav>
        </div>

        {activeTab === 'general' && (
             <div className="max-w-4xl mx-auto space-y-6">
                <Card>
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">Notice Board</h2>
                    <div className="bg-primary-50 p-4 rounded-lg mb-4 border border-primary-200">
                    <h3 className="font-semibold text-gray-700">Current Notice:</h3>
                    <p className="text-gray-600 mt-1 italic">"{notice.message}"</p>
                    <p className="text-xs text-gray-400 mt-2 text-right">Last updated: {new Date(notice.lastUpdated).toLocaleString()}</p>
                    </div>
                    <div>
                    <label htmlFor="notice" className="block text-sm font-medium text-gray-700 mb-1">
                        Publish a New Notice
                    </label>
                    <textarea
                        id="notice"
                        rows={4}
                        className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md"
                        placeholder="Enter a message to display to all users in the app..."
                        value={newNotice}
                        onChange={(e) => setNewNotice(e.target.value)}
                    />
                    </div>
                    <div className="mt-4 flex justify-end items-center">
                        {isNoticeSaved && <span className="text-green-600 mr-4 text-sm font-medium">Notice published!</span>}
                        <button onClick={handlePublishNotice} className="bg-primary-600 text-white px-6 py-2 rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
                        Publish
                    </button>
                    </div>
                </Card>

                <Card>
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">App & Server Status</h2>
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div>
                            <h3 className="font-medium text-gray-800">Maintenance Mode</h3>
                            <p className="text-sm text-gray-500">When enabled, users will see a maintenance message but the app remains online.</p>
                        </div>
                        <div className="flex items-center">
                            {isStatusSaved && <span className="text-green-600 mr-4 text-sm font-medium">Saved!</span>}
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" checked={appStatus.maintenanceMode} onChange={handleToggleMaintenance} className="sr-only peer" />
                                <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-focus:ring-2 peer-focus:ring-primary-300 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                            </label>
                        </div>
                    </div>
                    
                    <hr className="my-4" />

                    <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg border border-red-200">
                        <div>
                            <h3 className="font-medium text-gray-800">App Server Status</h3>
                            <p className="text-sm text-gray-500">Turn the app server ON or OFF. When OFF, the app is completely unavailable.</p>
                        </div>
                        <div className="flex items-center">
                            {isServerStatusSaved && <span className="text-green-600 mr-4 text-sm font-medium">Saved!</span>}
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" checked={appStatus.serverOnline} onChange={handleToggleServer} className="sr-only peer" />
                                <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-focus:ring-2 peer-focus:ring-red-300 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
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
