import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import Header from './components/Header';
import Hero from './components/Hero';
import LoanForm from './components/LoanForm';
import AssessmentReport from './components/AssessmentReport';
import { ViewState, FormData, AssessmentResult } from './types';
import { DEFAULT_FORM_DATA, MOCK_LOADING_MESSAGES } from './constants';
import { analyzeLoanEligibility } from './services/geminiService';

const App = () => {
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [view, setView] = useState<ViewState>('landing');
  const [formData, setFormData] = useState<FormData>(DEFAULT_FORM_DATA);
  const [assessmentResult, setAssessmentResult] = useState<AssessmentResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState("");

  // Dark Mode Effect
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode(!darkMode);

  const handleStart = () => {
    // Ensure we start with a clean slate when clicking "Check Eligibility" from home
    setFormData(DEFAULT_FORM_DATA);
    setView('form');
    window.scrollTo(0, 0);
  };

  const goHome = () => {
    if (confirm("Go back to home? Your current progress will be lost.")) {
      setView('landing');
      setFormData(DEFAULT_FORM_DATA);
      setAssessmentResult(null);
      window.scrollTo(0, 0);
    }
  };

  const handleFormSubmit = async (data: FormData) => {
    setFormData(data);
    setIsLoading(true);
    
    // Cycle through loading messages
    let msgIdx = 0;
    setLoadingMsg(MOCK_LOADING_MESSAGES[0]);
    const interval = setInterval(() => {
      msgIdx = (msgIdx + 1) % MOCK_LOADING_MESSAGES.length;
      setLoadingMsg(MOCK_LOADING_MESSAGES[msgIdx]);
    }, 1500);

    try {
      const result = await analyzeLoanEligibility(data);
      setAssessmentResult(result);
      setView('report');
      window.scrollTo(0, 0);
    } catch (error) {
      console.error(error);
      alert("Something went wrong with the AI analysis. Please try again.");
    } finally {
      clearInterval(interval);
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    // Requirement: Erase all data, reset to clean state, return to home
    setAssessmentResult(null);
    setFormData(DEFAULT_FORM_DATA);
    setView('landing');
    window.scrollTo(0, 0);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300 font-sans">
      <Header 
        darkMode={darkMode} 
        toggleDarkMode={toggleDarkMode} 
        goHome={goHome} 
      />
      
      <main className="container mx-auto px-4">
        {view === 'landing' && <Hero onStart={handleStart} />}
        
        {view === 'form' && (
          <LoanForm 
            initialData={formData} 
            onSubmit={handleFormSubmit}
            isLoading={isLoading}
            loadingMessage={loadingMsg}
          />
        )}
        
        {view === 'report' && assessmentResult && (
          <AssessmentReport 
            data={assessmentResult}
            inputData={formData}
            onReset={handleReset}
          />
        )}
      </main>
    </div>
  );
};

export default App;