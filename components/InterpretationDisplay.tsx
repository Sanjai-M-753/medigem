
import React from 'react';
import { AnalysisResult } from '../types';
import { 
  Info, 
  AlertTriangle, 
  Search, 
  Stethoscope, 
  ShieldCheck, 
  AlertOctagon,
  MessageCircleQuestion,
  BookOpen
} from 'lucide-react';

interface InterpretationDisplayProps {
  result: AnalysisResult;
}

const InterpretationDisplay: React.FC<InterpretationDisplayProps> = ({ result }) => {
  const { 
    keyFindings, 
    abnormalValues, 
    whatThisMeans, 
    generalPrecautions, 
    doctorQuestions, 
    glossary, 
    disclaimer 
  } = result;

  return (
    <div className="space-y-8">
      {/* Key Findings Section */}
      <section className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="bg-blue-50 border-b border-blue-100 px-6 py-4 flex items-center space-x-2">
          <Search className="w-5 h-5 text-blue-600" />
          <h3 className="font-bold text-blue-900">Summary Highlights</h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {keyFindings.map((finding, idx) => (
              <div key={idx} className="flex items-start space-x-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                <span className="text-slate-700 text-sm leading-relaxed">{finding}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Abnormal Values Section */}
      {abnormalValues && abnormalValues.length > 0 && (
        <section className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="bg-red-50 border-b border-red-100 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <h3 className="font-bold text-red-900">Abnormal Results</h3>
            </div>
            <span className="text-xs font-bold text-red-500 animate-pulse bg-red-100 px-2 py-0.5 rounded-full uppercase">Review Required</span>
          </div>
          <div className="p-0 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Test</th>
                  <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Result</th>
                  <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Range</th>
                  <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Simple Explanation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {abnormalValues.map((item, idx) => (
                  <tr key={idx} className="hover:bg-red-50/30 transition-colors">
                    <td className="px-6 py-4 text-sm font-semibold text-slate-800">{item.testName}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className="font-bold text-red-600 bg-red-50 px-2 py-1 rounded">{item.value}</span>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-400 font-mono">{item.reference}</td>
                    <td className="px-6 py-4 text-sm text-slate-600 italic">"{item.note}"</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* What This Means Section */}
      <section className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="bg-indigo-50 border-b border-indigo-100 px-6 py-4 flex items-center space-x-2">
          <Stethoscope className="w-5 h-5 text-indigo-600" />
          <h3 className="font-bold text-indigo-900">Clinical Significance</h3>
        </div>
        <div className="p-6">
          <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100">
            <p className="text-slate-700 leading-relaxed text-lg">
              {whatThisMeans}
            </p>
          </div>
        </div>
      </section>

      {/* Glossary & Doctor Questions Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Glossary */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="bg-amber-50 border-b border-amber-100 px-6 py-4 flex items-center space-x-2">
            <BookOpen className="w-5 h-5 text-amber-600" />
            <h3 className="font-bold text-amber-900">Term Glossary</h3>
          </div>
          <div className="p-4 space-y-3">
            {glossary.map((term, idx) => (
              <div key={idx} className="p-3 rounded-lg border border-slate-50 hover:border-amber-200 transition-all group">
                <span className="block font-bold text-slate-800 text-xs uppercase tracking-widest mb-1 group-hover:text-amber-700 transition-colors">{term.term}</span>
                <p className="text-slate-600 text-sm leading-snug">{term.definition}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Doctor Questions */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="bg-purple-50 border-b border-purple-100 px-6 py-4 flex items-center space-x-2">
            <MessageCircleQuestion className="w-5 h-5 text-purple-600" />
            <h3 className="font-bold text-purple-900">Ask Your Doctor</h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {doctorQuestions.map((q, idx) => (
                <div key={idx} className="flex items-center space-x-3 p-3 rounded-xl bg-purple-50/50 border border-purple-100">
                  <div className="flex-shrink-0 w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 text-xs font-bold">
                    {idx + 1}
                  </div>
                  <p className="text-slate-700 text-sm font-medium">"{q}"</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-slate-400 italic text-center">Take a screenshot or print this page to show your doctor.</p>
          </div>
        </section>
      </div>

      {/* General Precautions Section */}
      <section className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="bg-emerald-50 border-b border-emerald-100 px-6 py-4 flex items-center space-x-2">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          <h3 className="font-bold text-emerald-900">Safety & Precautions</h3>
        </div>
        <div className="p-6">
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {generalPrecautions.map((precaution, idx) => (
              <li key={idx} className="flex items-start space-x-3 text-slate-700 bg-slate-50 p-3 rounded-xl">
                <ShieldCheck className="w-4 h-4 text-emerald-500 mt-1 flex-shrink-0" />
                <span className="text-sm">{precaution}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Result Disclaimer Section */}
      <section className="bg-slate-50 rounded-2xl border border-slate-200 p-6 flex items-start space-x-3">
        <AlertOctagon className="w-6 h-6 text-slate-400 flex-shrink-0" />
        <div>
          <h4 className="text-xs font-bold text-slate-500 mb-1 uppercase tracking-tight">AI Interpretation Note</h4>
          <p className="text-slate-500 text-xs leading-relaxed italic">
            {disclaimer}
          </p>
        </div>
      </section>
    </div>
  );
};

export default InterpretationDisplay;
