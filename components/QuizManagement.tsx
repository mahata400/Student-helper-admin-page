
import React, { useState, useEffect } from 'react';
import { useMockData } from '../hooks/useMockData';
import Card from './ui/Card';
import Modal from './ui/Modal';
import { QuizQuestion } from '../types';
import { GoogleGenAI, Type } from "@google/genai";
import { SparklesIcon } from './icons/IconComponents';

const emptyQuiz: Omit<QuizQuestion, 'id'> = {
  question: '',
  options: ['', '', '', ''],
  correctAnswer: '',
  subject: '',
};

const QuizManagement: React.FC = () => {
  const { quizzes, addQuiz, updateQuiz, deleteQuiz } = useMockData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentQuiz, setCurrentQuiz] = useState<Omit<QuizQuestion, 'id'> | QuizQuestion>(emptyQuiz);
  const [isEditing, setIsEditing] = useState(false);

  // AI Generation State
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiTopic, setAiTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedQuiz, setGeneratedQuiz] = useState<Omit<QuizQuestion, 'id'> | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    if (!isModalOpen) {
      setCurrentQuiz(emptyQuiz);
      setIsEditing(false);
    }
  }, [isModalOpen]);

  const handleOpenModal = (quiz?: QuizQuestion) => {
    if (quiz) {
      setCurrentQuiz(quiz);
      setIsEditing(true);
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => setIsModalOpen(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setCurrentQuiz(prev => ({ ...prev, [name]: value }));
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...currentQuiz.options];
    newOptions[index] = value;
    setCurrentQuiz(prev => ({ ...prev, options: newOptions }));
  };

  const handleSubmit = () => {
    if (isEditing && 'id' in currentQuiz) {
      updateQuiz(currentQuiz);
    } else {
      addQuiz(currentQuiz);
    }
    handleCloseModal();
  };

  // AI Modal Handlers
  const handleOpenAiModal = () => {
    setAiTopic('');
    setGeneratedQuiz(null);
    setAiError(null);
    setIsGenerating(false);
    setIsAiModalOpen(true);
  };

  const handleCloseAiModal = () => setIsAiModalOpen(false);

  const handleGenerateQuiz = async () => {
    if (!aiTopic.trim()) {
      setAiError('Please enter a topic.');
      return;
    }
    setIsGenerating(true);
    setAiError(null);
    setGeneratedQuiz(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Generate a challenging multiple-choice quiz question suitable for 12th-grade and college-level students on the topic: "${aiTopic}".
The question should require critical thinking.
Provide exactly 4 options, where the incorrect options are plausible distractors to increase the difficulty.
One of the options must be the correct answer.
The 'subject' of the question should be the topic provided.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correctAnswer: { type: Type.STRING },
              subject: { type: Type.STRING },
            },
            required: ["question", "options", "correctAnswer", "subject"],
          },
        },
      });

      const jsonString = response.text.trim();
      const parsed = JSON.parse(jsonString) as Omit<QuizQuestion, 'id'>;

      if (parsed.options.length !== 4 || !parsed.options.includes(parsed.correctAnswer)) {
        throw new Error("AI generated an invalid question structure. Please try again.");
      }

      setGeneratedQuiz(parsed);
    } catch (e) {
      console.error(e);
      setAiError('Failed to generate question. The model might be busy or the topic too complex. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAddGeneratedQuiz = () => {
    if (generatedQuiz) {
      addQuiz(generatedQuiz);
      handleCloseAiModal();
    }
  };


  return (
    <Card>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-800">Quiz Management</h2>
        <div className="flex items-center space-x-2">
            <button onClick={handleOpenAiModal} className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 flex items-center space-x-2 transition-colors">
                <SparklesIcon />
                <span>Generate with AI</span>
            </button>
            <button onClick={() => handleOpenModal()} className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700">
            Add New Question
            </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Question</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Subject</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {quizzes.map(quiz => (
              <tr key={quiz.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 max-w-md truncate">{quiz.question}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{quiz.subject}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                  <button onClick={() => handleOpenModal(quiz)} className="px-3 py-1 text-sm font-medium text-primary-700 bg-primary-100 rounded-md hover:bg-primary-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition">Edit</button>
                  <button onClick={() => deleteQuiz(quiz.id)} className="px-3 py-1 text-sm font-medium text-red-700 bg-red-100 rounded-md hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Manual Add/Edit Modal */}
      <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={isEditing ? 'Edit Question' : 'Add New Question'}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium">Question</label>
            <input type="text" name="question" value={currentQuiz.question} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
          </div>
          {currentQuiz.options.map((option, index) => (
            <div key={index}>
              <label className="block text-sm font-medium">{`Option ${index + 1}`}</label>
              <input type="text" value={option} onChange={(e) => handleOptionChange(index, e.target.value)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
            </div>
          ))}
          <div>
            <label className="block text-sm font-medium">Correct Answer</label>
            <select name="correctAnswer" value={currentQuiz.correctAnswer} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm">
                <option value="">Select Correct Answer</option>
                {currentQuiz.options.map((opt, i) => opt && <option key={i} value={opt}>{opt}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium">Subject</label>
            <input type="text" name="subject" value={currentQuiz.subject} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
          </div>
          <div className="pt-4 flex justify-end space-x-3">
            <button onClick={handleCloseModal} className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
            <button onClick={handleSubmit} className="bg-primary-600 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-primary-700">Save</button>
          </div>
        </div>
      </Modal>

      {/* AI Generation Modal */}
      <Modal isOpen={isAiModalOpen} onClose={handleCloseAiModal} title="Generate Quiz with AI">
        <div className="space-y-4">
            {!generatedQuiz && (
                <div>
                    <label htmlFor="aiTopic" className="block text-sm font-medium text-gray-700">
                        Enter a topic
                    </label>
                    <div className="mt-1 flex space-x-2">
                        <input
                            type="text"
                            id="aiTopic"
                            value={aiTopic}
                            onChange={(e) => setAiTopic(e.target.value)}
                            placeholder="e.g., The Solar System"
                            disabled={isGenerating}
                            className="flex-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-100"
                        />
                         <button
                            onClick={handleGenerateQuiz}
                            disabled={isGenerating}
                            className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 disabled:bg-indigo-300 flex items-center justify-center min-w-[120px]"
                            >
                            {isGenerating ? (
                                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                            ) : (
                                'Generate'
                            )}
                        </button>
                    </div>
                </div>
            )}
            
            {aiError && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-md">{aiError}</p>}
            
            {generatedQuiz && (
                <div className="space-y-4 bg-gray-50 p-4 rounded-lg">
                    <div>
                        <p className="text-sm font-medium text-gray-500">Question:</p>
                        <p className="font-semibold text-gray-800">{generatedQuiz.question}</p>
                    </div>
                     <div>
                        <p className="text-sm font-medium text-gray-500">Options:</p>
                        <ul className="list-disc list-inside space-y-1 mt-1">
                            {generatedQuiz.options.map((opt, i) => (
                                <li key={i} className={`text-gray-700 ${opt === generatedQuiz.correctAnswer ? 'font-bold text-green-600' : ''}`}>
                                    {opt} {opt === generatedQuiz.correctAnswer && '(Correct)'}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="pt-4 flex justify-end space-x-3">
                        <button onClick={handleGenerateQuiz} disabled={isGenerating} className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:bg-gray-100">
                           {isGenerating ? 'Generating...' : 'Generate Another'}
                        </button>
                        <button onClick={handleAddGeneratedQuiz} className="bg-green-600 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-green-700">
                            Add to Quizzes
                        </button>
                    </div>
                </div>
            )}
        </div>
      </Modal>

    </Card>
  );
};

export default QuizManagement;
