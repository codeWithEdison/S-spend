import { GoogleGenAI, Type, GenerateContentResponse, Chat, LiveSession, LiveServerMessage, Modality, FunctionDeclaration } from "@google/genai";

// Ensure API_KEY is available in the environment
if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const tools: FunctionDeclaration[] = [
  {
    name: 'addTransaction',
    parameters: {
      type: Type.OBJECT,
      description: 'Records a new financial transaction, either an income or an expense.',
      properties: {
        description: { type: Type.STRING, description: 'A brief description of the transaction, e.g., "Lunch at Cafe" or "Monthly Salary".' },
        amount: { type: Type.NUMBER, description: 'The monetary value of the transaction. Must be a positive number.' },
        type: { type: Type.STRING, enum: ['income', 'expense'], description: 'The type of transaction.' },
        category: { type: Type.STRING, description: 'A category for the transaction, e.g., "Food", "Transport", "Salary".' },
        date: { type: Type.STRING, description: 'The date of the transaction in YYYY-MM-DD format. If not provided, use today.' },
      },
      required: ['description', 'amount', 'type', 'category'],
    },
  },
  {
    name: 'addLoan',
    parameters: {
      type: Type.OBJECT,
      description: 'Records a new loan, either money lent to someone or money borrowed from someone.',
      properties: {
        name: { type: Type.STRING, description: 'A name for the loan, e.g., "Car Loan" or "Loan to Jane".' },
        totalAmount: { type: Type.NUMBER, description: 'The total principal amount of the loan.' },
        person: { type: Type.STRING, description: 'The name of the person who is the other party in the loan.' },
        type: { type: Type.STRING, enum: ['lent', 'borrowed'], description: 'Specifies if the user is lending money or borrowing money.' },
        dueDate: { type: Type.STRING, description: 'The due date for the loan repayment in YYYY-MM-DD format.' },
      },
      required: ['name', 'totalAmount', 'person', 'type', 'dueDate'],
    },
  },
  {
    name: 'addGoal',
    parameters: {
      type: Type.OBJECT,
      description: 'Sets a new financial savings goal for the user.',
      properties: {
        name: { type: Type.STRING, description: 'The name of the financial goal, e.g., "Save for Vacation".' },
        targetAmount: { type: Type.NUMBER, description: 'The total amount of money the user wants to save for this goal.' },
      },
      required: ['name', 'targetAmount'],
    },
  },
];

export const analyzeFinancialImage = async (imageDataBase64: string, mimeType: string): Promise<{type: 'transaction' | 'loan' | 'goal', data: any}> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              data: imageDataBase64,
              mimeType: mimeType,
            },
          },
          { text: "Analyze this image. Determine if it represents a financial transaction (like a receipt), a loan (like an IOU), or a financial goal (an item to save for). Extract all relevant details. For transactions, get amount, category, date, and description. For loans, get a name, amount, the other person's name, and a due date. For goals, get a name for the goal and a target amount." },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            type: { type: Type.STRING, enum: ['transaction', 'loan', 'goal'], description: "The identified type of the financial item." },
            // Transaction fields
            description: { type: Type.STRING, description: "Transaction description or merchant name.", nullable: true },
            amount: { type: Type.NUMBER, description: "Transaction amount.", nullable: true },
            category: { type: Type.STRING, description: "Suggested expense category.", nullable: true },
            date: { type: Type.STRING, description: "Transaction date (YYYY-MM-DD).", nullable: true },
            // Loan fields
            name: { type: Type.STRING, description: "A name for the loan.", nullable: true },
            totalAmount: { type: Type.NUMBER, description: "The principal amount of the loan.", nullable: true },
            person: { type: Type.STRING, description: "The name of the other person in the loan.", nullable: true },
            dueDate: { type: Type.STRING, description: "The loan's due date (YYYY-MM-DD).", nullable: true },
            // Goal fields
            targetAmount: { type: Type.NUMBER, description: "The target amount for the savings goal.", nullable: true },
          },
          required: ["type"],
        },
      },
    });
    const jsonText = response.text.trim();
    const parsedJson = JSON.parse(jsonText);
    return { type: parsedJson.type, data: parsedJson };
  } catch (error) {
    console.error("Error analyzing image:", error);
    throw new Error("Failed to analyze image. Please try again.");
  }
};

export const startChat = (): Chat => {
  return ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: "You are 'S-Spend', a friendly and helpful AI personal finance assistant. Analyze the user's financial data to provide insights and answer questions clearly and concisely. You can use tools to add transactions, loans, and goals on the user's behalf. Always confirm the action after performing it.",
      tools: [{ functionDeclarations: tools }],
    },
  });
};

export const connectToLiveApi = (callbacks: {
    onopen: () => void;
    onmessage: (message: LiveServerMessage) => Promise<void>;
    onerror: (e: ErrorEvent) => void;
    onclose: (e: CloseEvent) => void;
  }): Promise<LiveSession> => {

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  return ai.live.connect({
      model: 'gemini-2.5-flash-native-audio-preview-09-2025',
      callbacks,
      config: {
        responseModalities: [Modality.AUDIO],
        outputAudioTranscription: {},
        inputAudioTranscription: {},
        tools: [{ functionDeclarations: tools }],
        speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
        },
        systemInstruction: 'You are S-Spend, a friendly voice assistant for managing personal finances. Keep your responses brief and conversational. You can add transactions, loans, and goals. Ask for clarification if needed before using a tool. Confirm the action after using a tool.',
      },
  });
};
