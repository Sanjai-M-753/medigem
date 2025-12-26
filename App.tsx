
import React, { useState, useCallback, useRef } from 'react';
import Header from './components/Header';
import ReportUploader from './components/ReportUploader';
import InterpretationDisplay from './components/InterpretationDisplay';
import ChatBox from './components/ChatBox';
import Disclaimer from './components/Disclaimer';
import { analyzeMedicalReport, generateAudio, translateAnalysisResult } from './services/geminiService';
import { AnalysisResult, AppState, ChatMessage } from './types';
import { AlertCircle, Loader2, Volume2, Languages, Printer, MessageSquare, Sparkles } from 'lucide-react';

type Language = 'English' | 'Tamil' | 'Hindi';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>('idle');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [originalResult, setOriginalResult] = useState<AnalysisResult | null>(null);
  const [translations, setTranslations] = useState<Partial<Record<Language, AnalysisResult>>>({});
  const [currentLang, setCurrentLang] = useState<Language>('English');
  const [isTranslating, setIsTranslating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAudioLoading, setIsAudioLoading] = useState(false);

  const handleFileUpload = useCallback(async (base64: string) => {
    setSelectedImage(`data:image/jpeg;base64,${base64}`);
    setState('analyzing');
    setError(null);
    setCurrentLang('English');
    setTranslations({});
    try {
      const analysis = await analyzeMedicalReport(base64);
      setResult(analysis);
      setOriginalResult(analysis);
      setTranslations({ 'English': analysis });
      setState('completed');
    } catch (err: any) {
      console.error(err);
      setError("Analysis failed. Please ensure the image is a clear medical report or lab result.");
      setState('error');
    }
  }, []);

  const handleLanguageChange = async (lang: Language) => {
    if (lang === currentLang || !originalResult) return;
    
    if (translations[lang]) {
      setResult(translations[lang]!);
      setCurrentLang(lang);
      return;
    }

    setIsTranslating(true);
    try {
      const translated = await translateAnalysisResult(originalResult, lang as 'Tamil' | 'Hindi');
      setTranslations(prev => ({ ...prev, [lang]: translated }));
      setResult(translated);
      setCurrentLang(lang);
    } catch (err) {
      alert("Failed to translate the report. Please try again.");
    } finally {
      setIsTranslating(false);
    }
  };

  const handlePlayAudio = async () => {
    if (!result) return;
    setIsAudioLoading(true);
    try {
      await generateAudio(result.reportSummary);
      alert("Audio generation successful. (PCM streaming would play here in production)");
    } catch (e) {
      alert("Could not generate audio.");
    } finally {
      setIsAudioLoading(false);
    }
  };

  const reset = () => {
    setState('idle');
    setResult(null);
    setOriginalResult(null);
    setTranslations({});
    setSelectedImage(null);
    setError(null);
    setCurrentLang('English');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/50">
      <Header onReset={reset} />
      
      <main className="flex-grow container mx-auto px-4 py-8 max-w-6xl">
        <Disclaimer />

        {state === 'idle' && (
          <div className="mt-8 flex flex-col items-center animate-in fade-in zoom-in duration-500">
            <div className="text-center mb-10">
              <div className="inline-flex items-center space-x-2 bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-4 border border-blue-100">
                <Sparkles className="w-3 h-3" />
                <span>AI-Powered Medical Insights</span>
              </div>
              <h2 className="text-4xl font-extrabold text-slate-800 mb-4 tracking-tight">Decipher Your Reports</h2>
              <p className="text-slate-500 max-w-xl text-lg">
                Understand blood tests, X-rays, and clinical summaries in plain language. 
                Scan once, understand forever.
              </p>
            </div>
            {/* Fix: Directly pass false for isAnalyzing as the state is narrowed to 'idle' here, avoiding a TS error. */}
            <ReportUploader onUpload={handleFileUpload} isAnalyzing={false} />
          </div>
        )}

        {state === 'analyzing' && (
          <div className="mt-12 flex flex-col items-center justify-center space-y-6">
            <ReportUploader onUpload={() => {}} isAnalyzing={true} />
            <div className="text-center max-w-md">
              <h3 className="text-2xl font-bold text-slate-800 mb-2">Extracting Clinical Data</h3>
              <p className="text-slate-500 animate-pulse">Our AI is mapping test results to reference ranges and simplifying medical terminology...</p>
            </div>
          </div>
        )}

        {state === 'error' && (
          <div className="mt-8 bg-red-50 border border-red-200 rounded-3xl p-10 text-center max-w-2xl mx-auto shadow-sm">
            <div className="bg-red-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
            <h3 className="text-2xl font-bold text-red-900 mb-3">Something went wrong</h3>
            <p className="text-red-700 mb-8 text-lg">{error}</p>
            <button 
              onClick={reset}
              className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-10 rounded-xl transition shadow-lg shadow-red-200"
            >
              Try Another Image
            </button>
          </div>
        )}

        {state === 'completed' && result && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
            {/* Left Column: Detailed Analysis */}
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                  <div>
                    <div className="flex items-center space-x-2 mb-2">
                       <span className={`inline-block px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest ${
                        result.severity === 'urgent' ? 'bg-red-100 text-red-700' :
                        result.severity === 'high' ? 'bg-orange-100 text-orange-700' :
                        result.severity === 'moderate' ? 'bg-blue-100 text-blue-700' :
                        'bg-emerald-100 text-emerald-700'
                      }`}>
                        {result.severity} Priority
                      </span>
                      <span className="text-slate-300">|</span>
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Medical Analysis Report</span>
                    </div>
                    <h2 className="text-3xl font-black text-slate-800 leading-tight">Summary Overview</h2>
                  </div>
                  
                  <div className="flex space-x-2 self-start md:self-center">
                    <button 
                      onClick={handlePlayAudio}
                      disabled={isAudioLoading}
                      className="flex items-center space-x-2 px-4 py-2 bg-slate-50 text-slate-700 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-all border border-slate-100 font-bold text-sm"
                    >
                      {isAudioLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Volume2 className="w-4 h-4" />}
                      <span>{isAudioLoading ? 'Loading...' : 'Listen'}</span>
                    </button>
                    <button onClick={() => window.print()} className="p-2.5 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-colors border border-transparent">
                      <Printer className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <div className="relative">
                  {isTranslating && (
                    <div className="absolute inset-0 bg-white/70 backdrop-blur-[2px] z-50 flex items-center justify-center rounded-2xl border-2 border-blue-100 border-dashed">
                      <div className="flex items-center space-x-3 text-blue-700 font-black bg-white px-6 py-3 rounded-full shadow-xl">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span className="uppercase tracking-widest text-sm">Translating Clinical Data...</span>
                      </div>
                    </div>
                  )}
                  <p className="text-slate-700 text-xl leading-relaxed font-medium bg-slate-50/50 p-6 rounded-2xl border border-slate-100">
                    {result.reportSummary}
                  </p>
                </div>
              </div>

              {/* Language Selection Bar */}
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center space-x-3">
                  <div className="bg-blue-100 p-2 rounded-lg">
                    <Languages className="w-5 h-5 text-blue-600" />
                  </div>
                  <p className="text-sm font-bold text-slate-700">Would you like this explanation in Tamil or Hindi?</p>
                </div>
                <div className="flex bg-slate-100 p-1 rounded-xl">
                  {(['English', 'Tamil', 'Hindi'] as Language[]).map((lang) => (
                    <button
                      key={lang}
                      onClick={() => handleLanguageChange(lang)}
                      disabled={isTranslating}
                      className={`px-4 py-1.5 rounded-lg text-xs font-black transition-all uppercase tracking-tighter ${
                        currentLang === lang 
                          ? 'bg-white text-blue-600 shadow-sm' 
                          : 'text-slate-500 hover:text-slate-800'
                      } disabled:opacity-50`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              <InterpretationDisplay result={result} />
            </div>

            {/* Right Column: Assistant & Original Image */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-5 sticky top-24 overflow-hidden">
                <div className="flex items-center space-x-2 mb-4 pb-4 border-b border-slate-50">
                  <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-200">
                    <MessageSquare className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-800">MediGem AI</h3>
                    <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-widest">Active Assistant</p>
                  </div>
                </div>
                <ChatBox context={`Report analysis in ${currentLang}: ${JSON.stringify(result)}`} />
              </div>
              
              {selectedImage && (
                <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-5 group">
                   <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center space-x-2">
                     <span className="w-2 h-2 bg-slate-200 rounded-full" />
                     <span>Analyzed Image</span>
                   </h3>
                   <div className="rounded-2xl overflow-hidden border border-slate-100 bg-slate-50">
                     <img 
                        src={selectedImage} 
                        alt="Medical Report Source" 
                        className="w-full h-auto max-h-[400px] object-contain group-hover:scale-110 transition-transform duration-700 cursor-zoom-in" 
                      />
                   </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-slate-100 py-8 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p className="text-slate-400 text-xs font-bold uppercase tracking-[0.2em]">MediGem System &copy; {new Date().getFullYear()}</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
