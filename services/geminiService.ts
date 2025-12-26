
import { GoogleGenAI, Type, GenerateContentResponse, Modality } from "@google/genai";
import { AnalysisResult, ChatMessage } from "../types";

const SYSTEM_INSTRUCTION = `
You are MediGem, a world-class medical report interpreter. 
Your primary goal is to translate complex clinical data into simple, supportive, and patient-friendly language.

Structure your analysis as JSON with exactly these keys:
1. reportSummary: A concise 1-2 sentence overview of the patient's status.
2. keyFindings: An array of strings representing the main highlights.
3. abnormalValues: An array of objects with {testName, value, reference, note}.
4. whatThisMeans: A detailed paragraph explaining the clinical significance in simple terms.
5. generalPrecautions: An array of strings with safety advice or lifestyle tips.
6. doctorQuestions: An array of 3-5 specific questions the patient should ask their doctor based on these findings.
7. glossary: An array of {term, definition} for complex medical terms found in the report.
8. disclaimer: A mandatory standard medical disclaimer.
9. severity: One of [low, moderate, high, urgent].

Do not provide a clinical diagnosis. Always emphasize consulting a professional.
`;

export const analyzeMedicalReport = async (base64Image: string): Promise<AnalysisResult> => {
  // Always create a new GoogleGenAI instance right before the call to ensure the latest API key is used.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = "gemini-3-flash-preview";
  
  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        parts: [
          { text: "Analyze this medical report carefully and return the interpretation in the requested JSON structure. " + SYSTEM_INSTRUCTION },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image
            }
          }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          reportSummary: { type: Type.STRING },
          keyFindings: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          abnormalValues: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                testName: { type: Type.STRING },
                value: { type: Type.STRING },
                reference: { type: Type.STRING },
                note: { type: Type.STRING }
              },
              required: ["testName", "value", "reference", "note"]
            }
          },
          whatThisMeans: { type: Type.STRING },
          generalPrecautions: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          doctorQuestions: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          glossary: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                term: { type: Type.STRING },
                definition: { type: Type.STRING }
              },
              required: ["term", "definition"]
            }
          },
          disclaimer: { type: Type.STRING },
          severity: { type: Type.STRING, enum: ["low", "moderate", "high", "urgent"] }
        },
        required: ["reportSummary", "keyFindings", "abnormalValues", "whatThisMeans", "generalPrecautions", "doctorQuestions", "glossary", "disclaimer", "severity"]
      }
    }
  });

  if (!response.text) {
    throw new Error("Empty response from AI");
  }

  return JSON.parse(response.text);
};

export const translateAnalysisResult = async (result: AnalysisResult, targetLanguage: 'Tamil' | 'Hindi'): Promise<AnalysisResult> => {
  // Always create a new GoogleGenAI instance right before the call to ensure the latest API key is used.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = "gemini-3-flash-preview";
  
  const prompt = `Translate the following medical report analysis into ${targetLanguage}. 
  Maintain the exact same JSON structure with the same keys. 
  Ensure all content is translated accurately into ${targetLanguage} while keeping critical medical terms recognizable.
  
  JSON to translate:
  ${JSON.stringify(result)}
  `;

  const response = await ai.models.generateContent({
    model,
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      responseMimeType: "application/json",
    }
  });

  if (!response.text) {
    throw new Error("Empty response during translation");
  }

  return JSON.parse(response.text);
};

export const chatWithMediGem = async (history: ChatMessage[], message: string, context?: string) => {
  // Always create a new GoogleGenAI instance right before the call to ensure the latest API key is used.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = "gemini-3-flash-preview";
  const chat = ai.chats.create({
    model,
    config: {
      systemInstruction: `You are MediGem. You have just analyzed a medical report. 
      The report context is: ${context || 'Unknown'}.
      Answer the patient's questions clearly, concisely, and empathetically. 
      Always refer back to the report findings when possible.`
    }
  });

  const response = await chat.sendMessage({ message });
  return response.text;
};

export const generateAudio = async (text: string): Promise<string> => {
  try {
    // Always create a new GoogleGenAI instance right before the call to ensure the latest API key is used.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Read this medical summary clearly and warmly: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) throw new Error("No audio data received");
    return base64Audio;
  } catch (error) {
    console.error("Audio generation failed", error);
    throw error;
  }
};
