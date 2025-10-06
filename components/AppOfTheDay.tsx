import React, { useState, useEffect } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import Card from './ui/Card';
import { useMockData } from '../hooks/useMockData';
import { AppOfTheDay as AppOfTheDayType } from '../types';

const AppOfTheDay: React.FC = () => {
  const { appOfTheDay, updateAppOfTheDay } = useMockData();

  const [formData, setFormData] = useState<AppOfTheDayType>({
    name: '',
    description: '',
    iconUrl: '',
    targetUrl: '',
  });

  const [aiTheme, setAiTheme] = useState('');
  const [aiSuggestion, setAiSuggestion] = useState<Partial<AppOfTheDayType> | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (appOfTheDay) {
      setFormData(appOfTheDay);
    }
  }, [appOfTheDay]);

  useEffect(() => {
    if (aiSuggestion) {
      setFormData(prev => ({
        ...prev,
        name: aiSuggestion.name || '',
        description: aiSuggestion.description || '',
        iconUrl: aiSuggestion.iconUrl || '',
      }));
    }
  }, [aiSuggestion]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleGenerateSuggestion = async () => {
    if (!aiTheme.trim()) {
      setError('Please enter a theme to get suggestions.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setAiSuggestion(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Suggest a real, popular mobile app based on the theme: "${aiTheme}". Provide the app name, a short, compelling description (under 150 characters), and a direct URL to a plausible square icon for the app.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              appName: { type: Type.STRING, description: 'The name of the suggested app.' },
              description: { type: Type.STRING, description: 'A short, compelling description for the app.' },
              iconUrl: { type: Type.STRING, description: 'A direct URL to an icon for the app.' },
            },
            required: ["appName", "description", "iconUrl"],
          },
        },
      });

      const jsonString = response.text.trim();
      const parsed = JSON.parse(jsonString);

      setAiSuggestion({
        name: parsed.appName,
        description: parsed.description,
        iconUrl: parsed.iconUrl,
      });

    } catch (e) {
      console.error(e);
      setError('Failed to get suggestion. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateAppOfTheDay(formData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card>
        <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4">Current App of the Day</h2>
        {appOfTheDay ? (
          <div className="flex items-center bg-slate-50 dark:bg-slate-800/50 p-4 rounded-lg">
            <img src={appOfTheDay.iconUrl} alt={appOfTheDay.name} className="w-20 h-20 rounded-lg mr-4 object-cover" />
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-200">{appOfTheDay.name}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{appOfTheDay.description}</p>
              <a href={appOfTheDay.targetUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-primary-600 dark:text-primary-400 hover:underline mt-2 inline-block">
                {appOfTheDay.targetUrl}
              </a>
            </div>
          </div>
        ) : (
          <p className="text-slate-500 dark:text-slate-400">No App of the Day is currently set.</p>
        )}
      </Card>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4">Get AI Suggestions</h2>
          <div className="space-y-4">
            <div>
              <label htmlFor="aiTheme" className="block text-sm font-medium text-slate-700 dark:text-slate-300">App Theme or Category</label>
              <input
                type="text"
                id="aiTheme"
                value={aiTheme}
                onChange={(e) => setAiTheme(e.target.value)}
                placeholder="e.g., 'Educational apps for kids'"
                className="mt-1 block w-full border-slate-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 dark:bg-slate-700 dark:border-slate-600 dark:text-white"
              />
            </div>
            <button
              onClick={handleGenerateSuggestion}
              disabled={isLoading}
              className="w-full bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 disabled:bg-primary-300 flex items-center justify-center shadow-sm"
            >
              {isLoading && (
                 <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              )}
              {isLoading ? 'Generating...' : 'Generate Suggestion'}
            </button>
            {error && <p className="text-sm text-red-600">{error}</p>}
            {aiSuggestion && !isLoading && (
              <div className="mt-4 p-4 border dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                <h4 className="font-semibold text-slate-800 dark:text-slate-200 mb-2">Suggestion:</h4>
                <div className="flex items-center">
                    {aiSuggestion.iconUrl && <img src={aiSuggestion.iconUrl} alt="Suggested Icon" className="w-12 h-12 rounded-lg mr-3"/>}
                    <div>
                        <p className="font-bold dark:text-slate-300">{aiSuggestion.name}</p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">{aiSuggestion.description}</p>
                    </div>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-500 mt-2">The form on the right has been updated with this suggestion.</p>
              </div>
            )}
          </div>
        </Card>

        <Card>
          <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4">Set App of the Day</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-slate-700 dark:text-slate-300">App Name</label>
              <input type="text" id="name" name="name" value={formData.name} onChange={handleInputChange} required className="mt-1 block w-full border-slate-300 rounded-md shadow-sm dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
            </div>
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Description</label>
              <textarea id="description" name="description" value={formData.description} onChange={handleInputChange} required rows={3} className="mt-1 block w-full border-slate-300 rounded-md shadow-sm dark:bg-slate-700 dark:border-slate-600 dark:text-white"></textarea>
            </div>
            <div>
              <label htmlFor="iconUrl" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Icon URL</label>
              <input type="url" id="iconUrl" name="iconUrl" value={formData.iconUrl} onChange={handleInputChange} required className="mt-1 block w-full border-slate-300 rounded-md shadow-sm dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
            </div>
            <div>
              <label htmlFor="targetUrl" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Target URL</label>
              <input type="url" id="targetUrl" name="targetUrl" value={formData.targetUrl} onChange={handleInputChange} required placeholder="https://play.google.com/..." className="mt-1 block w-full border-slate-300 rounded-md shadow-sm dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
            </div>
            <div className="flex justify-end items-center pt-2">
                {isSaved && <span className="text-green-600 dark:text-green-400 mr-4 text-sm font-medium">Saved!</span>}
                <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 shadow-sm">
                    Set as App of the Day
                </button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default AppOfTheDay;