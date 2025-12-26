
import React from 'react';
import { AlertTriangle } from 'lucide-react';

const Disclaimer: React.FC = () => {
  return (
    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-8 flex items-start space-x-3">
      <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
      <div>
        <h4 className="font-bold text-amber-900 text-sm">Medical Information Disclaimer</h4>
        <p className="text-amber-800 text-xs leading-relaxed mt-1">
          MediGem provides AI-generated interpretations of medical data for educational and informational purposes only. 
          <strong> It is NOT a clinical diagnosis and NOT a substitute for professional medical advice</strong>, diagnosis, or treatment. 
          Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition.
        </p>
      </div>
    </div>
  );
};

export default Disclaimer;
