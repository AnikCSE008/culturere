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
        <h1 className="text-2xl mb-4 font-bold">Select a Country</h1>
        <SearchableSelect options={options} onSelect={handleSelect} />
        <a href="#genai-prompts" className="mt-3 inline-block text-sm font-medium text-blue-700 underline">View recommended GenAI prompts (5 and 17)</a>
        <div className="mt-6">
          {culturesInfo.length > 0 ? (
            <>
              <h1 className="text-2xl mb-4 font-bold">
                Cultural Influences on RE activities for {countryName}
              </h1>
              <Table data={culturesInfo} country={countryName} />
            </>
          ) : 
          "No data found. Please select a country."
          }
        </div>
        <GenAIPrompts />
      </div>
    </>
  );
};

export default Home;

// Adapted templates based on Prompts 5 and 17 in Appendix I of the thesis.
const promptTask = `I have now been appointed to develop software for a company in [Target country]. I need to identify the national cultural influences of [Target country] that impact Requirements Engineering activities during my communication with stakeholders from [Target country]. Select the relevant cultural influences and briefly explain how each one may affect RE activities such as Elicitation, Analysis, Specification, Validation, and Management. For each identified cultural influence, provide supporting evidence from official sources and scholarly articles, and clearly indicate the source for each claim. If the evidence is indirect, weak, or not clearly specific to Requirements Engineering, mention that clearly. Do not include generic workplace advice unless it is clearly related to culture and RE-related tasks. Provide the outcome as a table with the following columns: Cultural Influence, Short Justification, RE Activity Impacted, and Source(s).`;

const recommendedPrompts = [
  {
    id: 5,
    title: "General cultural context",
    description: "Use when your country of origin and the target country are known.",
    template: `I am a requirements engineer from [Your country]. ${promptTask}`,
  },
  {
    id: 17,
    title: "Prior cross-cultural experience",
    description: "Use when your previous experience working across cultures is relevant.",
    template: `I am a requirements engineer from [Your country] with [Number of years] years of experience working with [Previous cultural contexts]. ${promptTask}`,
  },
];

function GenAIPrompts() {
  const [feedback, setFeedback] = useState("");

  async function copyPrompt(id: number, template: string) {
    try {
      await navigator.clipboard.writeText(template);
      setFeedback(`Prompt ${id} copied. Replace the placeholders before submitting it.`);
    } catch {
      setFeedback("Please select the prompt text and copy it manually.");
    }
  }

  return (
    <section id="genai-prompts" className="mt-8 scroll-mt-4 rounded-lg border border-gray-200 bg-white p-4 text-gray-900 sm:p-6">
      <h2 className="text-2xl font-bold">Recommended GenAI prompts</h2>
      <p className="mt-2 text-sm text-gray-700">After reviewing the framework results, choose the prompt that fits your situation. Copy it, replace the text in square brackets with your own details, and paste it into your preferred GenAI tool.</p>
      <div className="mt-4 space-y-4">
        {recommendedPrompts.map(({ id, title, description, template }) => (
          <article key={id} className="rounded-lg border border-gray-200 p-4">
            <h3 className="text-lg font-semibold">Prompt {id} — {title}</h3>
            <p className="mt-1 text-sm text-gray-600">{description}</p>
            <p className="mt-3 whitespace-pre-wrap rounded-md bg-gray-50 p-3 text-sm leading-relaxed">{template}</p>
            <button type="button" onClick={() => copyPrompt(id, template)} className="mt-3 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">Copy Prompt {id}</button>
          </article>
        ))}
      </div>
      <p role="status" className="mt-2 text-sm text-gray-700">{feedback}</p>
      <p className="mt-3 text-sm text-gray-600">These templates are adapted from Prompts 5 and 17, which performed comparatively well in Australia and Bangladesh. Their performance in other countries and with newer models requires further evaluation. Verify the generated information and supporting evidence before use.</p>
    </section>
  );
}
