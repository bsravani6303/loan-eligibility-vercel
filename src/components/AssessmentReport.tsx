import React, { useState, useEffect } from 'react';
import { AssessmentResult, EligibilityStatus, FormData } from '../types';
import RiskGauge from './RiskGauge';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

interface AssessmentReportProps {
  data: AssessmentResult;
  inputData: FormData;
  onReset: () => void;
}

const AssessmentReport: React.FC<AssessmentReportProps> = ({ data, inputData, onReset }) => {
  // Simulator State
  const [simAmount, setSimAmount] = useState(inputData.desiredAmount);
  const [simTenure, setSimTenure] = useState(data.recommendedTenure || inputData.loanTenure);
  const [simEMI, setSimEMI] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);

  // Interest Rate Parsing (Naive parser for "10-12%" strings)
  const getInterestRate = (rateStr: string): number => {
    const match = rateStr.match(/(\d+(\.\d+)?)/);
    return match ? parseFloat(match[0]) : 12; // Default to 12% if unknown
  };

  const annualRate = getInterestRate(data.estimatedInterestRate);

  // EMI Calculation Helper
  const calculateEMI = (principal: number, months: number, rate: number) => {
    const r = rate / 12 / 100;
    if (r === 0) return principal / months;
    return (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
  };

  useEffect(() => {
    const emi = calculateEMI(simAmount, simTenure, annualRate);
    setSimEMI(Math.round(emi));
  }, [simAmount, simTenure, annualRate]);

  const handleDownload = () => {
    const element = document.getElementById('report-content');
    if (!element) return;
    
    setIsDownloading(true);
    html2canvas(element, { scale: 2 }).then((canvas) => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`SmartLoan_Assessment_${inputData.fullName.replace(/\s/g, '_')}.pdf`);
      setIsDownloading(false);
    }).catch(err => {
      console.error(err);
      setIsDownloading(false);
    });
  };

  const statusColor = 
    data.status === EligibilityStatus.APPROVED ? 'bg-green-100 text-green-800 border-green-200' :
    data.status === EligibilityStatus.PARTIALLY_APPROVED ? 'bg-amber-100 text-amber-800 border-amber-200' :
    'bg-red-100 text-red-800 border-red-200';

  const statusIcon = 
    data.status === EligibilityStatus.APPROVED ? (
      <svg className="w-8 h-8 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
    ) : data.status === EligibilityStatus.PARTIALLY_APPROVED ? (
      <svg className="w-8 h-8 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
    ) : (
      <svg className="w-8 h-8 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
    );

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <div>
           <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Assessment Report</h1>
           <p className="text-slate-500 dark:text-slate-400 text-sm">Generated for: <span className="font-medium text-slate-800 dark:text-slate-200">{inputData.fullName}</span></p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={onReset} 
            className="px-5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-600 dark:hover:bg-slate-700 transition-colors flex items-center shadow-sm"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
            New Check
          </button>
          <button 
            onClick={handleDownload} 
            disabled={isDownloading}
            className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors flex items-center shadow-lg shadow-blue-500/30 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isDownloading ? (
               <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                 <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                 <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
               </svg>
            ) : (
               <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
            )}
            {isDownloading ? 'Generating PDF...' : 'Download PDF'}
          </button>
        </div>
      </div>

      <div id="report-content" className="space-y-6 bg-white dark:bg-slate-900 p-2 sm:p-4 rounded-xl">
        
        {/* Eligibility Status Banner */}
        <div className={`p-6 rounded-2xl border ${statusColor} flex items-center justify-between`}>
          <div className="flex items-center">
            {statusIcon}
            <div>
              <h2 className="text-xl font-bold">{data.status}</h2>
              {data.status === EligibilityStatus.NOT_ELIGIBLE && (
                <p className="text-sm mt-1 opacity-90">This decision is based on current financial inputs and may change with improvements.</p>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Stats & Gauge */}
          <div className="lg:col-span-2 space-y-6">
             {/* Key Metrics Grid */}
             <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <MetricCard label="Max Amount" value={`₹${data.maxEligibleAmount.toLocaleString()}`} />
                <MetricCard label="Rec. Tenure" value={`${data.recommendedTenure} Mo`} />
                <MetricCard label="Est. Interest" value={data.estimatedInterestRate} />
                <MetricCard label="Safe EMI" value={`₹${Math.round(data.safeEmiLimit).toLocaleString()}`} highlight />
             </div>

             {/* AI Verdict */}
             <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
                <div className="flex items-center mb-4">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mr-3">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">AI Advisor Verdict</h3>
                </div>
                <h4 className="font-semibold text-slate-800 dark:text-slate-200 mb-2">{data.verdictTitle}</h4>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-sm">{data.verdictExplanation}</p>
             </div>

             {/* Factors Analysis */}
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FactorList title="Blocking Factors" items={data.blockingFactors} type="error" />
                <FactorList title="Risk Factors" items={data.riskFactors} type="warning" />
                <FactorList title="Positive Factors" items={data.positiveFactors} type="success" />
             </div>
          </div>

          {/* Right Column: Risk Gauge & Tips */}
          <div className="space-y-6">
            {/* Risk Gauge */}
            <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col items-center">
              <h3 className="text-slate-500 font-medium mb-4 text-sm uppercase tracking-wider">Risk Analysis</h3>
              <div className="w-full h-48">
                <RiskGauge score={data.riskScore} riskCategory={data.riskCategory} />
              </div>
              <p className="text-xs text-center text-slate-400 mt-2 px-4">
                Calculated using income stability, expenses, EMI burden, and credit behavior.
              </p>
            </div>

            {/* Improvement Tips */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-800/50 rounded-xl p-6 border border-blue-100 dark:border-slate-700">
              <h3 className="font-bold text-blue-900 dark:text-blue-100 mb-4 flex items-center">
                <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                Smart Improvement Tips
              </h3>
              <ul className="space-y-3">
                {data.improvementTips.map((tip, i) => (
                  <li key={i} className="flex items-start text-sm text-slate-700 dark:text-slate-300">
                    <span className="mr-2 text-green-500 mt-0.5">✓</span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* What-If Simulator */}
        <div className="bg-slate-900 text-white rounded-2xl p-8 shadow-xl mt-8">
          <div className="flex items-center justify-between mb-8 border-b border-slate-700 pb-4">
            <h3 className="text-xl font-bold">What-If Simulator</h3>
            <span className="text-xs bg-slate-800 px-3 py-1 rounded-full text-slate-400">Simulation does not guarantee approval</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="space-y-8">
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-slate-300 text-sm">Loan Amount</label>
                  <span className="font-bold text-blue-400">₹{simAmount.toLocaleString()}</span>
                </div>
                <input 
                  type="range" 
                  min="1000" 
                  max={Math.max(inputData.desiredAmount * 2, 100000)} 
                  step="1000"
                  value={simAmount}
                  onChange={(e) => setSimAmount(parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-slate-300 text-sm">Tenure (Months)</label>
                  <span className="font-bold text-blue-400">{simTenure} Months</span>
                </div>
                <input 
                  type="range" 
                  min="6" 
                  max="120" 
                  step="6"
                  value={simTenure}
                  onChange={(e) => setSimTenure(parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
              </div>
            </div>

            <div className="flex flex-col items-center justify-center bg-slate-800/50 rounded-xl p-6 border border-slate-700">
               <p className="text-slate-400 text-sm mb-2">Estimated Monthly EMI</p>
               <div className="text-4xl font-bold text-white mb-2">₹{simEMI.toLocaleString()}</div>
               <p className="text-xs text-slate-500">
                 @ ~{annualRate}% Interest Rate
               </p>
               {simEMI > data.safeEmiLimit && (
                 <div className="mt-4 px-3 py-1 bg-red-900/30 text-red-400 text-xs rounded border border-red-900/50">
                   ⚠️ Exceeds Safe Limit (₹{Math.round(data.safeEmiLimit)})
                 </div>
               )}
            </div>
          </div>
        </div>
      </div>
      
      <div className="mt-8 text-center text-xs text-slate-400">
        SmartLoan AI provides AI-based advisory insights. Final loan approval depends on specific lender policies.
      </div>
    </div>
  );
};

// Helper Components for Report
const MetricCard = ({ label, value, highlight = false }: { label: string, value: string | number, highlight?: boolean }) => (
  <div className={`bg-white dark:bg-slate-800 p-4 rounded-xl border ${highlight ? 'border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-900/10' : 'border-slate-200 dark:border-slate-700'}`}>
    <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">{label}</p>
    <p className={`font-bold text-lg ${highlight ? 'text-blue-600 dark:text-blue-400' : 'text-slate-900 dark:text-white'}`}>{value}</p>
  </div>
);

const FactorList = ({ title, items, type }: { title: string, items: string[], type: 'error' | 'warning' | 'success' }) => {
  if (!items || items.length === 0) return null;
  
  const colors = {
    error: 'text-red-600 bg-red-50 border-red-100',
    warning: 'text-amber-600 bg-amber-50 border-amber-100',
    success: 'text-green-600 bg-green-50 border-green-100'
  };
  
  const darkColors = {
    error: 'dark:text-red-400 dark:bg-red-900/20 dark:border-red-900/30',
    warning: 'dark:text-amber-400 dark:bg-amber-900/20 dark:border-amber-900/30',
    success: 'dark:text-green-400 dark:bg-green-900/20 dark:border-green-900/30'
  };

  const icons = {
    error: (
      <svg className="w-4 h-4 mr-2 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
    ),
    warning: (
      <svg className="w-4 h-4 mr-2 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
    ),
    success: (
      <svg className="w-4 h-4 mr-2 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
    )
  };

  return (
    <div className={`rounded-xl p-4 border ${colors[type]} ${darkColors[type]}`}>
      <h4 className="font-bold text-sm mb-3 flex items-center capitalize">
        {title}
      </h4>
      <ul className="space-y-2">
        {items.map((item, idx) => (
          <li key={idx} className="text-xs flex items-start leading-relaxed opacity-90">
             {icons[type]}
             <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default AssessmentReport;