
import { GoogleGenAI } from "@google/genai";
import { type FeeRecord } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // In a real app, you'd handle this more gracefully.
  // For this example, we'll log an error. The UI will disable the feature.
  console.error("Gemini API key not found. AI features will be disabled.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const generatePersonalizedMessage = async (record: FeeRecord): Promise<string> => {
  if (!API_KEY) {
    return "AI features are disabled. Please configure your API key.";
  }
  
  const prompt = `
    You are an assistant for a school's administrative office.
    Your task is to generate a polite and professional WhatsApp fee reminder message.
    The message should be friendly but clear.
    Use the following details to craft the message:
    - Parent's Name: ${record.parentName}
    - Student's Name: ${record.studentName}
    - Fee Amount: ₹${record.amount}
    - Due Date: ${new Date(record.dueDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
    - School Name: Dr. Amrit Lal Ishrat Memorial Sunbeam School (DALIMSS)

    The message should start with "Dear ${record.parentName}," and end with "Thank you.".
    Keep the message concise and suitable for WhatsApp.
  `;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    return response.text.trim();
  } catch (error) {
    console.error("Error generating message with Gemini:", error);
    return "There was an error generating the message. Please try again.";
  }
};