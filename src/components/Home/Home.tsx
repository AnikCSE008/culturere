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
  const [activeTab, setActiveTab] = useState<"framework" | "prompts">("framework");

  const options: Option[] = countries.map((country) => ({
    label: country.name,
    value: country.code,
  }));

  const handleSelect = (option: Option) => {
    const selectedCulture = cultureData.find(
      (culture) => culture.code === option.value
    );
    if (selectedCulture) {
      setCulturesInfo(selectedCulture.culture);
      setCountryName(option.label);
    }else{
      setCulturesInfo([]);
      setCountryName("");
    }
  };

  return (
    <>
      <div className="p-4">
        <div className="mb-6 flex flex-wrap gap-2 border-b border-gray-300" role="tablist" aria-label="Tool sections" onKeyDown={(event) => {
          if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
            event.preventDefault();
            const next = event.key === "Home" ? "framework" : event.key === "End" ? "prompts" : activeTab === "framework" ? "prompts" : "framework";
            setActiveTab(next);
            document.getElementById(`${next}-tab`)?.focus();
          }
        }}>
          <button type="button" id="framework-tab" role="tab" aria-selected={activeTab === "framework"} aria-controls="framework-panel" tabIndex={activeTab === "framework" ? 0 : -1} onClick={() => setActiveTab("framework")} className={`rounded-t-md border-b-2 px-4 py-3 text-sm font-semibold sm:text-base ${activeTab === "framework" ? "border-blue-600 bg-white text-blue-700" : "border-transparent text-gray-600 hover:bg-gray-200"}`}>
            Cultural Framework
          </button>
          <button type="button" id="prompts-tab" role="tab" aria-selected={activeTab === "prompts"} aria-controls="prompts-panel" tabIndex={activeTab === "prompts" ? 0 : -1} onClick={() => setActiveTab("prompts")} className={`rounded-t-md border-b-2 px-4 py-3 text-sm font-semibold sm:text-base ${activeTab === "prompts" ? "border-blue-600 bg-white text-blue-700" : "border-transparent text-gray-600 hover:bg-gray-200"}`}>
            Recommended GenAI Prompts
          </button>
        </div>
        <div id="framework-panel" role="tabpanel" aria-labelledby="framework-tab" hidden={activeTab !== "framework"}>
          <h1 className="text-2xl mb-4 font-bold">Select a Country</h1>
          <SearchableSelect options={options} onSelect={handleSelect} />
          <div className="mt-6">
            {culturesInfo.length > 0 ? (
              <>
                <h1 className="text-2xl mb-4 font-bold">
                  Cultural Influences on RE activities for {countryName}
                </h1>
                <Table data={culturesInfo} country={countryName} />
              </>
            ) : "No data found. Please select a country."}
          </div>
        </div>
        <div id="prompts-panel" role="tabpanel" aria-labelledby="prompts-tab" hidden={activeTab !== "prompts"}>
          <GenAIPrompts />
        </div>
      </div>
    </>
  );
};

export default Home;

// Adapted templates based on Prompts 5 and 17 in Appendix I of the thesis.
const promptTask = `I have now been appointed to develop software for a company in [Target country]. I need to identify the national cultural influences of [Target country] that impact Requirements Engineering activities during my communication with stakeholders from [Target country]. Select the relevant cultural influences and briefly explain how each one may affect RE activities such as Elicitation, Analysis, Specification, Validation, and Management. For each identified cultural influence, provide supporting evidence from official sources and scholarly articles, and clearly indicate the source for each claim. If the evidence is indirect, weak, or not clearly specific to Requirements Engineering, mention that clearly. Do not include generic workplace advice unless it is clearly related to culture and RE-related tasks. Provide the outcome as a table with the following columns: Cultural Influence, Short Justification, RE Activity Impacted, and Source(s).`;

const recommendedPrompts = [
  {
    id: "general",
    title: "General cultural context",
    description: "Use when your country of origin and the target country are known.",
    template: `I am a requirements engineer from [Your country]. ${promptTask}`,
  },
  {
    id: "experience",
    title: "Prior cross-cultural experience",
    description: "Use when your previous experience working across cultures is relevant.",
    template: `I am a requirements engineer from [Your country] with [Number of years] years of experience working with [Previous cultural contexts]. ${promptTask}`,
  },
];

function GenAIPrompts() {
  const [feedback, setFeedback] = useState("");

  async function copyPrompt(template: string) {
    try {
      await navigator.clipboard.writeText(template);
      setFeedback("Prompt copied. Replace the placeholders before submitting it.");
    } catch {
      setFeedback("Please select the prompt text and copy it manually.");
    }
  }

  return (
    <section id="genai-prompts" className="rounded-lg border border-gray-200 bg-white p-4 text-gray-900 sm:p-6">
      <h2 className="text-2xl font-bold">Recommended GenAI Prompts</h2>
      <p className="mt-2 text-sm text-gray-700">The following prompts are recommended for use with Generative AI (GenAI) tools, such as ChatGPT, Claude, DeepSeek and Gemini, to complement the cultural framework. Choose the prompt that best suits your situation, replace the placeholders in square brackets with your own details, and submit it to your preferred GenAI tool.</p>
      <div className="mt-4 space-y-4">
        {recommendedPrompts.map(({ id, title, description, template }) => (
          <article key={id} className="rounded-lg border border-gray-200 p-4">
            <h3 className="text-lg font-semibold">{title}</h3>
            <p className="mt-1 text-sm text-gray-600">{description}</p>
            <p className="mt-3 whitespace-pre-wrap rounded-md bg-gray-50 p-3 text-sm leading-relaxed">{template}</p>
            <button type="button" onClick={() => copyPrompt(template)} className="mt-3 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">Copy Prompt</button>
          </article>
        ))}
      </div>
      <p role="status" className="mt-2 text-sm text-gray-700">{feedback}</p>
      <p className="mt-3 text-sm text-gray-600">These templates are adapted from prompts that performed comparatively well in our experiments in Australia and Bangladesh. Their performance in other countries and with newer models requires further evaluation. Verify the generated information and supporting evidence before use.</p>
    </section>
  );
}
