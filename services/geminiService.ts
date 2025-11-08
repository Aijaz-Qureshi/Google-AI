
import { GoogleGenAI, Type } from "@google/genai";
import { Transaction } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const transactionSchema = {
    type: Type.OBJECT,
    properties: {
        date: { type: Type.STRING, description: 'Transaction date in YYYY-MM-DD format.' },
        description: { type: Type.STRING, description: 'A brief description of the transaction.' },
        amount: { type: Type.NUMBER, description: 'Transaction amount. Negative for debits/expenses, positive for credits/deposits.' },
        category: { type: Type.STRING, description: 'A relevant category like "Groceries", "Dining", "Transport", "Salary", "Bills", "Shopping", or "Other".' },
        notes: { type: Type.STRING, description: 'Any additional notes. Can be an empty string.' },
    },
    required: ['date', 'description', 'amount', 'category']
};

const prompt = `You are an expert financial assistant specialized in extracting transaction data from bank statements. Your task is to analyze the provided image(s) of a bank statement and extract all individual transactions.

Follow these rules strictly:
1.  Extract the Date, Description, and Amount for each transaction.
2.  Format the Date as YYYY-MM-DD. If the year is not specified, infer it from any other dates on the statement or assume the most recent possible year.
3.  The Amount must be a number. Use a negative sign (-) for debits, withdrawals, payments, or expenses. Use a positive sign (+) for credits, deposits, or income.
4.  Based on the Description, determine a relevant Category (e.g., 'Groceries', 'Dining', 'Transport', 'Salary', 'Bills', 'Shopping', 'Entertainment', 'Other').
5.  The 'Notes' field can be left empty or used for any extra details you find.
6.  Ignore all non-transactional lines, such as headers, footers, summaries, opening/closing balances, and informational messages.
7.  Return the data in the exact JSON format specified by the schema. Do not include any introductory text, explanations, or markdown formatting. The output must be only the JSON array of transactions.`;


export const extractTransactions = async (base64Images: string[]): Promise<Transaction[]> => {
    try {
        const imageParts = base64Images.map(imgData => {
            // remove the "data:image/jpeg;base64," part
            const base64Data = imgData.split(',')[1];
            return {
                inlineData: {
                    data: base64Data,
                    mimeType: 'image/jpeg'
                }
            };
        });

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [{ text: prompt }, ...imageParts] },
            config: {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.ARRAY,
                    items: transactionSchema,
                },
            },
        });
        
        const jsonText = response.text.trim();
        const data = JSON.parse(jsonText);

        if (!Array.isArray(data)) {
            throw new Error('API did not return a valid array of transactions.');
        }

        // Optional: a final validation step
        return data.filter(item => item && typeof item.description === 'string' && typeof item.amount === 'number');

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to analyze the statement. The document might be unreadable or in an unsupported format.");
    }
};
