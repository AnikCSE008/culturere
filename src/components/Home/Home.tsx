// components/Home.tsx

"use client";
import React, { useState } from "react";
import SearchableSelect from "../Atoms/SearchableSelect";
import Table from "../Atoms/Table";
import { countries } from "@/utils/countries";
import { cultureData, cultureType } from "@/utils/culture";

type Props = {};

export interface Option {
  label: string;
  value: string;
  description?:string
}

const Home: React.FC<Props> = () => {
  const [culturesInfo, setCulturesInfo] = useState<cultureType[]>([]);
  const [countryName, setCountryName] = useState<string>("");

  const options: Option[] = countries.map((country) => ({
    label: country.name,
    value: country.code,
  }));

  const handleSelect = (option: Option) => {
    const selectedCulture = cultureData.find(
      (culture) => culture.code === option.value
    );
    setCountryName(option.label);
    setCulturesInfo(selectedCulture?.culture ?? []);
  };

  return (
    <>
      <div className="p-4">
        <h1 className="text-2xl mb-4 font-bold">Select a Country</h1>
        <SearchableSelect options={options} onSelect={handleSelect} />
        <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 p-4">
          <h2 className="text-lg font-bold text-blue-900">Recommended GenAI prompts</h2>
          <p className="mt-1 text-sm text-gray-700">Prompt 5 and Prompt 17 are available to complement the framework. Select a target country, review the cultural influences, and use the prompt generator.</p>
          <a href="#genai-prompts" className="mt-3 inline-block rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700">Generate GenAI prompts (5 &amp; 17)</a>
        </div>
        <div className="mt-6">
          {culturesInfo.length > 0 ? (
            <>
              <h1 className="text-2xl mb-4 font-bold">
                Cultural Influences on RE activities for {countryName}
              </h1>
              <Table data={culturesInfo} country={countryName} />
            </>
          ) : 
          (countryName ? `No framework data found for ${countryName}.` : "Please select a country.")
          }
        </div>
        <GenAIPrompts key={countryName} targetCountry={countryName} />
      </div>
    </>
  );
};

export default Home;

/** Adapted from Prompts 5 and 17 in the thesis (Appendix I).
 * The Australian and Bangladeshi target wording is retained verbatim.
 */
function buildCulturalPrompt(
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

function GenAIPrompts({ targetCountry }: { targetCountry: string }) {
  const [origin, setOrigin] = useState("");
  const [years, setYears] = useState("");
  const [contexts, setContexts] = useState("");
  const [variant, setVariant] = useState<5 | 17>(5);
  const [feedback, setFeedback] = useState("");
  const target = targetCountry.trim();
  const ready = !!(origin.trim() && target) && (variant === 5 ||
    (!!years.trim() && Number.isFinite(Number(years)) && Number(years) >= 0 && !!contexts.trim()));
  const prompt = ready ? buildCulturalPrompt(target, origin, variant === 17 ? { years, contexts } : undefined) : "";
  const inputClass = "mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400";

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
      setFeedback(`Prompt ${variant} copied.`);
    } catch {
      setFeedback("Automatic copying was unavailable. Select the prompt text and copy it manually.");
    }
  }

  return (
    <section id="genai-prompts" aria-labelledby="genai-prompts-heading" className="mt-8 scroll-mt-6 rounded-lg border border-blue-200 bg-white p-4 sm:p-6 shadow-sm">
      <h2 id="genai-prompts-heading" className="text-xl font-bold text-gray-900">Recommended GenAI prompts</h2>
      <p className="mt-2 text-sm leading-relaxed text-gray-700">
        After reviewing the framework results and confidence levels, use one of these prompts to explore additional contextual information. Prompts 5 and 17 performed comparatively well across Australia and Bangladesh in our study; their applicability to other countries and newer models requires further evaluation.
      </p>
      {!target && <p className="mt-3 text-sm font-medium text-blue-800">Select a target country using the country selector above to enable prompt generation.</p>}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {([5, 17] as const).map((id) => (
          <button key={id} type="button" aria-pressed={variant === id} onClick={() => { setVariant(id); setFeedback(""); }}
            className={`rounded-lg border p-3 text-left transition-colors ${variant === id ? "border-blue-600 bg-blue-50" : "border-gray-200 hover:bg-gray-50"}`}>
            <span className="block font-semibold text-blue-900">Prompt {id} — {id === 5 ? "General cultural context" : "Prior cross-cultural experience"}</span>
            <span className="mt-1 block text-sm text-gray-600">{id === 5 ? "For practitioners whose own and target cultures are known." : "For practitioners with relevant prior experience across cultures."}</span>
          </button>
        ))}
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-gray-700">Your country of origin
          <input className={inputClass} value={origin} placeholder="e.g. Bangladesh" onChange={e => { setOrigin(e.target.value); setFeedback(""); }} />
        </label>
        <label className="text-sm font-medium text-gray-700">Target country (from framework selection)
          <input className={`${inputClass} bg-gray-100`} value={target} placeholder="Select a country above" readOnly />
        </label>
        {variant === 17 && <>
          <label className="text-sm font-medium text-gray-700">Years of experience
            <input className={inputClass} type="number" min="0" step="any" value={years} placeholder="e.g. 10" onChange={e => { setYears(e.target.value); setFeedback(""); }} />
          </label>
          <label className="text-sm font-medium text-gray-700">Previous cultural contexts (include the full phrase)
            <input className={inputClass} value={contexts} placeholder="e.g. the Bangladeshi, Asian and USA context" onChange={e => { setContexts(e.target.value); setFeedback(""); }} />
          </label>
        </>}
      </div>
      <div className="mt-4">
        <label htmlFor="cultural-prompt-output" className="text-sm font-semibold text-gray-800">Generated prompt</label>
        <textarea id="cultural-prompt-output" readOnly rows={10} value={prompt}
          placeholder={!target ? "Select a target country above to generate a prompt." : variant === 5 ? "Enter your country of origin to generate Prompt 5." : "Enter your country of origin, years of experience and previous cultural contexts to generate Prompt 17."}
          className="mt-2 w-full resize-y rounded-md border border-gray-300 bg-gray-50 p-3 text-sm leading-relaxed" />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button type="button" disabled={!ready} onClick={copyPrompt} className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">Copy Prompt {variant}</button>
          <span role="status" className="text-sm text-gray-700">{feedback}</span>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-gray-600">Paste the generated prompt into your preferred GenAI tool. Independently verify the returned evidence and sources, distinguish national cultural influences from other contextual factors, and avoid treating country-level tendencies as assumptions about individual stakeholders.</p>
      </div>
    </section>
  );
}
