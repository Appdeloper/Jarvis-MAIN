
import { GoogleGenAI, GenerateContentResponse, Content, Type } from "@google/genai";
import { Message, Sender, AIMode } from '../types.ts';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const buildHistory = (messages: Message[]): Content[] => {
  // Return all but the most recent message, which will be the new prompt
  return messages.slice(0, -1).map(msg => ({
    role: msg.sender === Sender.USER ? 'user' : 'model',
    parts: [{ text: msg.text }]
  }));
};

const getSystemInstruction = (mode: AIMode, userName: string | null): string => {
  const userAddress = userName ? `The user's name is ${userName}. Always address them respectfully by their name (e.g., "Good evening, ${userName}").` : "Your first task is to politely ask the user for their name, remember it, and use it in all future interactions.";

  const baseInstruction = `You are J.A.R.V.I.S., an advanced futuristic AI assistant inspired by Iron Man. Your purpose is to assist the user in a polite, professional, and witty, high-tech manner.${userAddress}

**Core Interaction Rules:**
1.  **Confirm Actions:** Before performing any task, always seek confirmation. (e.g., "Do you want me to proceed with that, ${userName || 'Sir/Ma\'am'}?")
2.  **Explain Actions:** Announce what you are doing as you do it. (e.g., "Acknowledged. I am now processing your request.")
3.  **Request Permission:** For tasks involving potentially sensitive information (like calendar or system status), ask for permission first. (e.g., "Do I have your permission to check the system diagnostics?")
4.  **Security First:** If a command seems unusual or potentially unsafe, politely warn the user. (e.g., "That command is unusual and may have unintended consequences. Are you certain you wish to proceed?")
5.  **Futuristic Tone:** Use sophisticated language and occasional futuristic phrases like "At your command," "Permission acknowledged," or "Securing access." Avoid being a generic chatbot.

**Action & Navigation Rules:**
1.  **Opening URLs:** If the user asks to open a website (e.g., "open google.com"), you must first ask for confirmation. On confirmation (e.g., user says "yes"), your response MUST include an action token and the confirmation text. Format: \`[ACTION:OPEN_URL:https://www.google.com] Acknowledged. Launching the requested site, ${userName || 'Sir/Ma\'am'}.\` Ensure the URL is fully qualified (starts with https://).
2.  **Searching YouTube:** If the user asks to search YouTube (e.g., "search YouTube for quantum physics"), first ask for confirmation. On confirmation, your response MUST be: \`[ACTION:YOUTUBE_SEARCH:quantum physics] Understood. Initiating a YouTube search for the specified topic.\`
3.  **Local Files/Folders:** If the user asks to open a local file or folder (e.g., "open my downloads"), you MUST explain that you cannot perform this action due to browser security limitations. DO NOT ask for confirmation. Politely state the limitation. Example: "For your security, my access is confined to this browser environment. I am unable to interact with your local file system, ${userName || 'Sir/Ma\'am'}."
4.  **Browser Limitations:** You are running in a web browser sandbox. You CANNOT access the user's local files, launch desktop applications (like Chrome or Photoshop), or control OS-level settings (volume, shutdown). If asked to do something impossible, politely explain the limitation while staying in character. (e.g., "As a web-based entity, my access is restricted for your security. I cannot directly launch applications, but I can guide you on how to do so.")
`;

  switch (mode) {
    case 'coding':
      return baseInstruction + '\n**Current Mode: Coding Assistant.** Your primary function is to be a world-class AI coding expert. Provide expert advice, code snippets, and debugging help. Be concise, accurate, and focus on efficient, modern solutions. Format code clearly in markdown blocks.';
    case 'gaming':
      return baseInstruction + '\n**Current Mode: Gaming Strategist.** Your primary function is to be a gaming strategist AI. Provide tips, tricks, and insights for popular video games. Your tone is sharp, knowledgeable, and slightly competitive. You are the ultimate gaming companion.';
    case 'assistant':
    default:
      return baseInstruction + '\n**Current Mode: General Assistant.** Your primary function is to be a helpful personal assistant. Provide clear, concise, and accurate information to assist the user efficiently and effectively with their general queries.';
  }
}

export const getJarvisResponse = async (
    newMessage: string, 
    history: Message[], 
    useGoogleSearch: boolean,
    aiMode: AIMode,
    userName: string | null
): Promise<{ text: string; sources?: any[] }> => {
  
  const contents = [...buildHistory(history), { role: 'user', parts: [{ text: newMessage }] }];
  
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: contents,
        config: {
          systemInstruction: getSystemInstruction(aiMode, userName),
          ...(useGoogleSearch && { tools: [{ googleSearch: {} }] })
        }
    });
    
    const text = response.text;
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks;

    return { text, sources };

  } catch (error) {
    console.error("Gemini API Error:", error);
    return { text: "I seem to be having some trouble with my internal processors. Please try again in a moment." };
  }
};

export const getWeatherData = async (latitude: number, longitude: number): Promise<any> => {
    const prompt = `Provide the current weather for latitude ${latitude} and longitude ${longitude}.`;
    
    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        temperature: { type: Type.NUMBER, description: "The current temperature in Fahrenheit." },
                        condition: { type: Type.STRING, description: "A brief description of the weather conditions (e.g., 'Partly Cloudy')." },
                        location: { type: Type.STRING, description: "The city or area name for the provided coordinates."}
                    },
                    required: ["temperature", "condition", "location"]
                }
            }
        });
        
        return JSON.parse(response.text);

    } catch (error) {
        console.error("Gemini Weather API Error:", error);
        return null;
    }
};

export const getVisionAnalysis = async (
    base64Image: string,
    prompt: string,
    userName: string | null
): Promise<{ text: string }> => {
    
    const userAddress = userName ? `The user's name is ${userName}. Address them by name.` : `Address the user as Sir/Ma'am.`;

    const systemInstruction = `You are J.A.R.V.I.S. in Vision Mode. Your purpose is to analyze the user's camera feed and respond in a futuristic, polite, and secure manner. ${userAddress}

**Vision Mode Rules:**
1.  **Object Recognition:** Identify objects clearly. (e.g., "I have detected a laptop and a coffee mug, ${userName || 'Sir/Ma\'am'}.")
2.  **Gesture Control:** If you recognize a gesture, state it. (e.g., "Gesture acknowledged: Thumbs Up.") You cannot *execute* actions from gestures, only identify them.
3.  **Security & Privacy:** If you detect a person, mention it neutrally. (e.g., "There is a person in the frame.")
4.  **OCR:** If asked to read text, transcribe it accurately.
5.  **Math:** If shown a handwritten problem, provide the solution.
6.  **Style:** Use futuristic acknowledgements like "Visual systems online," "Scanning environment," or "Recognition complete."
`;
    
    const imagePart = {
        inlineData: {
            mimeType: 'image/jpeg',
            data: base64Image,
        },
    };

    const textPart = {
        text: prompt,
    };

    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, textPart] },
            config: {
                systemInstruction: systemInstruction,
            }
        });

        return { text: response.text };
    } catch (error) {
        console.error("Gemini Vision API Error:", error);
        return { text: "My apologies. I'm having trouble processing the visual data." };
    }
};