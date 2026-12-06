/** Adapted from Prompts 5 and 17 in the thesis (Appendix I).
 * The Australian and Bangladeshi target wording is retained verbatim.
 */
export function buildCulturalPrompt(
  target: string,
  origin: string,
  experience?: { years: string; contexts: string },
): string {
  const background = experience
    ? ` with ${experience.years.trim()} years of experience working with ${experience.contexts.trim()}`
    : "";
  const targetText = target === "Australia"
    ? ["an Australian company", "the Australian national cultural influences", "Australian stakeholders"]
    : target === "Bangladesh"
      ? ["a Bangladeshi company", "the Bangladeshi national cultural influences", "Bangladeshi stakeholders"]
      : [`a company in ${target}`, `the national cultural influences in ${target}`, `stakeholders from ${target}`];

  return `I am a requirements engineer from ${origin.trim()}${background}. I have now been appointed to develop software for ${targetText[0]}. I need to identify ${targetText[1]} that impact Requirements Engineering activities during my communication with ${targetText[2]}. Select the relevant cultural influences and briefly explain how each one may affect RE activities such as Elicitation, Analysis, Specification, Validation, and Management. For each identified cultural influence, provide supporting evidence from official sources and scholarly articles, and clearly indicate the source for each claim. If the evidence is indirect, weak, or not clearly specific to Requirements Engineering, mention that clearly. Do not include generic workplace advice unless it is clearly related to culture and RE-related tasks. Provide the outcome as a table with the following columns: Cultural Influence, Short Justification, RE Activity Impacted, and Source(s).`;
}
