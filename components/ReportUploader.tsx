
import React, { useRef, useState } from 'react';
import { Upload, FileText, Camera, X, Loader2 } from 'lucide-react';

interface ReportUploaderProps {
  onUpload: (base64: string) => void;
  isAnalyzing?: boolean;
}

const ReportUploader: React.FC<ReportUploaderProps> = ({ onUpload, isAnalyzing }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setPreview(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleConfirm = () => {
    if (preview) {
      const base64Data = preview.split(',')[1];
      onUpload(base64Data);
    }
  };

  const clear = () => {
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="w-full max-w-xl">
      {!preview ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-slate-300 rounded-3xl p-12 flex flex-col items-center justify-center space-y-4 hover:border-blue-500 hover:bg-blue-50 transition-all cursor-pointer group"
        >
          <div className="bg-slate-100 p-4 rounded-full group-hover:bg-blue-100 transition-colors">
            <Upload className="w-10 h-10 text-slate-400 group-hover:text-blue-600" />
          </div>
          <div className="text-center">
            <p className="text-lg font-semibold text-slate-700">Click to upload report</p>
            <p className="text-slate-500">Supports JPG, PNG, and HEIC (up to 10MB)</p>
          </div>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            className="hidden" 
          />
        </div>
      ) : (
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden relative">
          <div className="relative h-80 bg-slate-900 overflow-hidden flex items-center justify-center">
            <img 
              src={preview} 
              alt="Report preview" 
              className={`w-full h-full object-contain transition-opacity duration-700 ${isAnalyzing ? 'opacity-40 blur-sm' : 'opacity-100'}`} 
            />
            
            {/* Scanning Line Animation */}
            {isAnalyzing && (
              <div className="absolute inset-0 pointer-events-none">
                <div className="w-full h-0.5 bg-blue-400 shadow-[0_0_15px_#60a5fa] animate-[scan_2s_linear_infinite]" />
              </div>
            )}

            {!isAnalyzing && (
              <button 
                onClick={clear}
                className="absolute top-4 right-4 bg-white/80 backdrop-blur-sm p-1.5 rounded-full shadow-sm hover:bg-white transition-colors"
              >
                <X className="w-5 h-5 text-slate-700" />
              </button>
            )}
          </div>
          
          <div className="p-6 bg-white">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-2 bg-blue-50 rounded-lg">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="font-bold text-slate-800">Review Selection</p>
                <p className="text-sm text-slate-500">Document ready for AI clinical scan.</p>
              </div>
            </div>
            
            {!isAnalyzing && (
              <button 
                onClick={handleConfirm}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-2xl shadow-lg shadow-blue-200 transition-all transform hover:-translate-y-1 active:scale-95 flex items-center justify-center space-x-2"
              >
                <span>Confirm & Analyze</span>
              </button>
            )}

            {isAnalyzing && (
              <div className="flex items-center justify-center space-x-3 py-4 text-blue-600 font-bold">
                <Loader2 className="w-6 h-6 animate-spin" />
                <span className="animate-pulse">AI Scanning Document...</span>
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        @keyframes scan {
          0% { top: 0%; }
          100% { top: 100%; }
        }
      `}</style>
    </div>
  );
};

export default ReportUploader;
