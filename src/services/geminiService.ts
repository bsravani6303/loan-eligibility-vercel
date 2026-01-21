import { AssessmentResult, FormData } from "../types";

export const analyzeLoanEligibility = async (
  formData: FormData
): Promise<AssessmentResult> => {

  const res = await fetch("/api/loanAdvisor", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(formData)
  });

  if (!res.ok) {
    throw new Error("AI service failed");
  }

  return res.json();
};