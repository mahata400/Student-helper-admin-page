
import React, { useState } from 'react';
import Card from './ui/Card';
import { useMockData } from '../hooks/useMockData';

const Settings: React.FC = () => {
  const { settings, updateSettings } = useMockData();
  const [quizTimer, setQuizTimer] = useState(settings.quizTimer);
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = () => {
    updateSettings({ quizTimer });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };
    
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Quiz Settings</h2>
        <div className="space-y-4">
          <div>
            <label htmlFor="quizTimer" className="block text-sm font-medium text-gray-700">
              Quiz Timer (seconds per question)
            </label>
            <input
              type="number"
              id="quizTimer"
              value={quizTimer}
              onChange={(e) => setQuizTimer(parseInt(e.target.value))}
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
            />
             <p className="mt-2 text-sm text-gray-500">Default: 30 seconds. This can be changed by the admin.</p>
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Anti-Cheating Measures</h2>
        <div className="space-y-4">
            <div className="flex items-start">
                <div className="flex items-center h-5">
                <input id="randomQuestions" name="randomQuestions" type="checkbox" defaultChecked className="focus:ring-primary-500 h-4 w-4 text-primary-600 border-gray-300 rounded" />
                </div>
                <div className="ml-3 text-sm">
                <label htmlFor="randomQuestions" className="font-medium text-gray-700">Randomize Question Order</label>
                <p className="text-gray-500">Select questions randomly for each quiz attempt.</p>
                </div>
            </div>
            <div className="flex items-start">
                <div className="flex items-center h-5">
                <input id="oneDevice" name="oneDevice" type="checkbox" defaultChecked className="focus:ring-primary-500 h-4 w-4 text-primary-600 border-gray-300 rounded" />
                </div>
                <div className="ml-3 text-sm">
                <label htmlFor="oneDevice" className="font-medium text-gray-700">One Device Login</label>
                <p className="text-gray-500">Allow users to be logged in on only one device at a time.</p>
                </div>
            </div>
             <div className="flex items-start">
                <div className="flex items-center h-5">
                <input id="disableCopy" name="disableCopy" type="checkbox" className="focus:ring-primary-500 h-4 w-4 text-primary-600 border-gray-300 rounded" />
                </div>
                <div className="ml-3 text-sm">
                <label htmlFor="disableCopy" className="font-medium text-gray-700">Disable Copy/Paste & Screenshots</label>
                <p className="text-gray-500">Prevent users from copying text or taking screenshots during a quiz (App-level setting).</p>
                </div>
            </div>
        </div>
      </Card>
       <div className="flex justify-end items-center">
            {isSaved && <span className="text-green-600 mr-4">Settings saved!</span>}
            <button onClick={handleSave} className="bg-primary-600 text-white px-6 py-2 rounded-md hover:bg-primary-700">
                Save Settings
            </button>
       </div>
    </div>
  );
};

export default Settings;
