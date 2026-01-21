
export enum EmploymentType {
  NONE = '',
  SALARIED = 'Salaried',
  FREELANCER = 'Freelancer',
  BUSINESS = 'Business Owner',
  STUDENT = 'Student',
}

export enum LoanType {
  NONE = '',
  PERSONAL = 'Personal Loan',
  EDUCATION = 'Education Loan',
  HOME = 'Home Loan',
  VEHICLE = 'Vehicle Loan',
}

export enum EligibilityStatus {
  APPROVED = 'Approved',
  PARTIALLY_APPROVED = 'Partially Approved',
  NOT_ELIGIBLE = 'Currently Not Eligible',
}

export interface FormData {
  fullName: string;
  age: number;
  employmentType: EmploymentType;
  monthlyIncome: number;
  monthlyExpenses: number;
  existingEmis: number;
  creditScore?: number; // Optional
  loanType: LoanType;
  desiredAmount: number;
  loanTenure: number; // In months
}

export interface AssessmentResult {
  status: EligibilityStatus;
  maxEligibleAmount: number;
  recommendedTenure: number;
  estimatedInterestRate: string; // Range string e.g. "10-12%"
  safeEmiLimit: number;
  riskScore: number; // 0-100
  riskCategory: 'Low' | 'Medium' | 'High';
  verdictTitle: string;
  verdictExplanation: string;
  blockingFactors: string[];
  riskFactors: string[];
  positiveFactors: string[];
  improvementTips: string[];
}

export type ViewState = 'landing' | 'form' | 'report';
