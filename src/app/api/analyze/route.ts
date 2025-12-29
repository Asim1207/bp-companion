import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        console.log("DEBUG: API Key present?", !!apiKey);
        if (!apiKey) {
            return NextResponse.json(
                { error: "GEMINI_API_KEY is missing in process.env" },
                { status: 500 }
            );
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const body = await req.json();
        const { readings, medicationLogs, userProfile } = body;

        const last7DaysReadings = readings.slice(0, 20); // Limit context window
        const last7DaysMeds = medicationLogs.slice(0, 20);

        const prompt = `
      You are an expert medical assistant for a home blood pressure monitoring app. 
      Analyze the following data and provide a concise, friendly health summary.
      
      User Profile: ${JSON.stringify(userProfile)}
      Recent BP Readings (Systolic/Diastolic Pulse): ${JSON.stringify(last7DaysReadings)}
      Recent Medication Logs: ${JSON.stringify(last7DaysMeds)}

      Please provide:
      1. A brief summary of the user's BP trends (Stable, Rising, Improvements?).
      2. Identify any correlation with medication intake if visible.
      3. Three specific, actionable lifestyle or adherence suggestions.
      
      Format the output in clean Markdown. Keep it encouraging but professional. 
      If data is insufficient, give general healthy advice.
    `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        return NextResponse.json({ analysis: text });
    } catch (error: any) {
        console.error("AI Analysis Error Full:", error);
        return NextResponse.json(
            { error: error.message || "Failed to generate analysis." },
            { status: 500 }
        );
    }
}
