import { EmploymentType, LoanType } from './types';

export const APP_NAME = "SmartLoan AI";
export const APP_VERSION = "1.0.0";

export const EMPLOYMENT_OPTIONS = [
  { value: EmploymentType.NONE, label: "Select Option" },
  { value: EmploymentType.SALARIED, label: "Salaried" },
  { value: EmploymentType.FREELANCER, label: "Freelancer" },
  { value: EmploymentType.BUSINESS, label: "Business Owner" },
  { value: EmploymentType.STUDENT, label: "Student" },
];

export const LOAN_OPTIONS = [
  { value: LoanType.NONE, label: "Select Option" },
  { value: LoanType.PERSONAL, label: "Personal Loan" },
  { value: LoanType.HOME, label: "Home Loan" },
  { value: LoanType.VEHICLE, label: "Vehicle Loan" },
  { value: LoanType.EDUCATION, label: "Education Loan" },
];

// Set numeric values to 0 to represent "empty" state in the UI
export const DEFAULT_FORM_DATA = {
  fullName: '',
  age: 0, 
  employmentType: EmploymentType.NONE,
  monthlyIncome: 0,
  monthlyExpenses: 0,
  existingEmis: 0,
  loanType: LoanType.NONE,
  desiredAmount: 0,
  loanTenure: 0,
};

export const MOCK_LOADING_MESSAGES = [
  "Analyzing cash flow patterns...",
  "Evaluating debt-to-income ratio...",
  "Running AI risk models...",
  "Comparing with lender policies...",
  "Generating personalized insights..."
];