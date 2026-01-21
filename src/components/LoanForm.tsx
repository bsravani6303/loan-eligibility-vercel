import React, { useState } from 'react';
import { FormData, EmploymentType, LoanType } from '../types';
import { EMPLOYMENT_OPTIONS, LOAN_OPTIONS } from '../constants';

interface LoanFormProps {
  initialData: FormData;
  onSubmit: (data: FormData) => void;
  isLoading: boolean;
  loadingMessage: string;
}

interface InputFieldProps {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  helper?: string;
  value: string | number;
  error?: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
}

// Extracted InputField component to prevent re-mounting on every render
const InputField: React.FC<InputFieldProps> = ({ 
  label, 
  name, 
  type = "text", 
  placeholder, 
  helper, 
  value, 
  error,
  onChange
}) => (
  <div className="flex flex-col">
    <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
      {label}
    </label>
    <input
      type={type}
      name={name}
      inputMode={type === 'number' ? 'numeric' : 'text'}
      // If value is 0 (default) for number types, show empty string to show placeholder
      value={type === 'number' && value === 0 ? '' : value}
      onChange={onChange}
      className={`w-full px-4 py-3 rounded-lg border ${
        error ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-300 dark:border-slate-600'
      } bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all shadow-sm`}
      placeholder={placeholder}
    />
    {helper && <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{helper}</p>}
    {error && <p className="mt-1 text-xs font-medium text-red-500">{error}</p>}
  </div>
);

const LoanForm: React.FC<LoanFormProps> = ({ initialData, onSubmit, isLoading, loadingMessage }) => {
  const [formData, setFormData] = useState<FormData>(initialData);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    let val: any = value;

    if (type === 'number') {
      // Allow empty string for UI, convert to 0 for state logic if needed, 
      // but strictly we keep raw value to allow backspacing to empty.
      val = value === '' ? 0 : parseFloat(value);
      if (val < 0) val = 0; 
      if (isNaN(val)) val = 0; // Handle NaN cases gracefully
    }

    setFormData(prev => ({ ...prev, [name]: val }));
    
    // Clear error for field
    if (errors[name as keyof FormData]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof FormData, string>> = {};
    
    if (!formData.fullName.trim()) newErrors.fullName = "Full name is required";
    if (formData.age < 18 || formData.age > 75) newErrors.age = "Age must be between 18 and 75";
    if (formData.monthlyIncome <= 0) newErrors.monthlyIncome = "Valid monthly income is required";
    if (formData.monthlyExpenses > formData.monthlyIncome) newErrors.monthlyExpenses = "Expenses cannot exceed income";
    if (formData.desiredAmount < 1000) newErrors.desiredAmount = "Minimum loan amount is 1000";
    if (formData.loanTenure < 6) newErrors.loanTenure = "Minimum tenure is 6 months";
    
    // Validate Select Fields
    if (!formData.employmentType) newErrors.employmentType = "Please select employment type";
    if (!formData.loanType) newErrors.loanType = "Please select loan type";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(formData);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 animate-fade-in-up">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        
        {/* Header */}
        <div className="bg-white dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700 px-8 py-6">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Credit Eligibility Check</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Please provide accurate financial details for the AI assessment.</p>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center p-20 text-center min-h-[400px]">
            <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-6"></div>
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">Analyzing Profile</h3>
            <p className="text-slate-500 dark:text-slate-400 animate-pulse">{loadingMessage}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-8 space-y-10">
            
            {/* Personal Details */}
            <section>
              <h3 className="text-sm uppercase tracking-wider font-bold text-blue-600 dark:text-blue-400 mb-6">
                Personal Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <InputField 
                  label="Full Name"
                  name="fullName"
                  placeholder="e.g. Robert Smith"
                  helper="Enter your full legal name as it appears on your ID."
                  value={formData.fullName}
                  error={errors.fullName}
                  onChange={handleChange}
                />
                <InputField 
                  label="Age"
                  name="age"
                  type="number"
                  placeholder="e.g. 28"
                  helper="You must be at least 18 years old to apply."
                  value={formData.age}
                  error={errors.age}
                  onChange={handleChange}
                />
              </div>
            </section>

            {/* Financial Profile */}
            <section>
              <h3 className="text-sm uppercase tracking-wider font-bold text-blue-600 dark:text-blue-400 mb-6">
                Financial Profile
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">Employment Type</label>
                  <select
                    name="employmentType"
                    value={formData.employmentType}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 rounded-lg border ${
                      errors.employmentType ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-300 dark:border-slate-600'
                    } bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all shadow-sm`}
                  >
                    {EMPLOYMENT_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">Select your primary source of income.</p>
                  {errors.employmentType && <p className="mt-1 text-xs font-medium text-red-500">{errors.employmentType}</p>}
                </div>
                
                <InputField 
                  label="Monthly Income"
                  name="monthlyIncome"
                  type="number"
                  placeholder="e.g. 5000"
                  helper="Total income before tax deductions."
                  value={formData.monthlyIncome}
                  error={errors.monthlyIncome}
                  onChange={handleChange}
                />

                <InputField 
                  label="Monthly Expenses"
                  name="monthlyExpenses"
                  type="number"
                  placeholder="e.g. 2000"
                  helper="Average living costs (rent, food, utilities)."
                  value={formData.monthlyExpenses}
                  error={errors.monthlyExpenses}
                  onChange={handleChange}
                />

                <InputField 
                  label="Existing EMI Obligations"
                  name="existingEmis"
                  type="number"
                  placeholder="e.g. 500"
                  helper="Total monthly payments for other active loans."
                  value={formData.existingEmis}
                  onChange={handleChange}
                />
              </div>
            </section>

            {/* Credit History */}
            <section>
              <h3 className="text-sm uppercase tracking-wider font-bold text-blue-600 dark:text-blue-400 mb-6">
                Credit History
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <InputField 
                  label="Credit Score (Optional)"
                  name="creditScore"
                  type="number"
                  placeholder="e.g. 720"
                  helper="Leave blank if unknown. We will estimate based on cash flow."
                  value={formData.creditScore || ''}
                  onChange={handleChange}
                />
              </div>
            </section>

            {/* Loan Requirements */}
            <section>
              <h3 className="text-sm uppercase tracking-wider font-bold text-blue-600 dark:text-blue-400 mb-6">
                Loan Requirements
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-1">
                  <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">Loan Type</label>
                  <select
                    name="loanType"
                    value={formData.loanType}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 rounded-lg border ${
                      errors.loanType ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-300 dark:border-slate-600'
                    } bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all shadow-sm`}
                  >
                    {LOAN_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">The purpose of this loan.</p>
                  {errors.loanType && <p className="mt-1 text-xs font-medium text-red-500">{errors.loanType}</p>}
                </div>

                <div className="md:col-span-1">
                  <InputField 
                    label="Amount Needed"
                    name="desiredAmount"
                    type="number"
                    placeholder="e.g. 25000"
                    helper="How much do you wish to borrow?"
                    value={formData.desiredAmount}
                    error={errors.desiredAmount}
                    onChange={handleChange}
                  />
                </div>

                <div className="md:col-span-1">
                   <InputField 
                    label="Tenure (Months)"
                    name="loanTenure"
                    type="number"
                    placeholder="e.g. 24"
                    helper="Duration of repayment (6 to 120 months)."
                    value={formData.loanTenure}
                    error={errors.loanTenure}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </section>

            {/* Action */}
            <div className="pt-6 border-t border-slate-100 dark:border-slate-700">
              <button
                type="submit"
                className="w-full py-4 px-6 bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg rounded-xl shadow-lg shadow-blue-500/30 transform transition-all hover:scale-[1.01] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-800"
              >
                Analyze Eligibility
              </button>
              <p className="text-center text-xs text-slate-400 mt-4 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 mr-1.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                </svg>
                Bank-grade encryption. No personal data is permanently stored.
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default LoanForm;