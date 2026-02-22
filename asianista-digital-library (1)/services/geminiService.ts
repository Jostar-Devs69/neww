
import { GoogleGenAI, Type } from "@google/genai";
import { Book } from '../types';

// Ensure you have the API_KEY in your environment variables
const apiKey = process.env.API_KEY;
if (!apiKey) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey });

const bookSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            title: { type: Type.STRING, description: "The title of the book." },
            author: { type: Type.STRING, description: "The author of the book." },
            summary: { type: Type.STRING, description: "A brief, one-sentence summary of the book." },
            year: { type: Type.INTEGER, description: "The publication year of the book." },
        },
        required: ["title", "author", "summary", "year"],
    },
};


export const searchBooks = async (query: string): Promise<Book[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Based on the query "${query}", provide a list of 5 fictional book recommendations. For each book, give me the title, author, a short one-sentence summary, and a fictional publication year.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: bookSchema,
      },
    });

    const jsonString = response.text.trim();
    return JSON.parse(jsonString);
  } catch (error) {
    console.error("Error searching books:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to fetch book recommendations: ${error.message}`);
    }
    throw new Error("An unknown error occurred while fetching book recommendations.");
  }
};

export const generateDetailedSummary = async (title: string, author: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Please provide a comprehensive and engaging summary for the book "${title}" by ${author}. The summary should be about 2-3 paragraphs long and cover the main plot, key characters, and major themes. Do not include any major spoilers.`
        });
        return response.text;
    } catch (error) {
        console.error("Error generating detailed summary:", error);
        throw new Error("Failed to generate detailed summary.");
    }
};

export const findSimilarBooks = async (title: string, author: string): Promise<Book[]> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `I enjoyed the book "${title}" by ${author}. Can you recommend 4 other books that are similar in theme, style, or genre? For each recommendation, provide the title, author, a one-sentence summary explaining why it's a good match, and a fictional publication year.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: bookSchema,
            }
        });
        const jsonString = response.text.trim();
        return JSON.parse(jsonString);
    } catch (error) {
        console.error("Error finding similar books:", error);
        throw new Error("Failed to find similar books.");
    }
};


export const answerBookQuestion = async (title: string, author: string, question: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `You are a literary expert with deep knowledge of the book "${title}" by ${author}. A user has a question about it. Please answer it accurately and concisely.\n\nQuestion: "${question}"`
        });
        return response.text;
    } catch (error) {
        console.error("Error answering book question:", error);
        throw new Error("Failed to answer the question.");
    }
};
