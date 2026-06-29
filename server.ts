import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { INITIAL_PRODUCTS } from './src/data';

// Initialize Express app
const app = express();
const PORT = 3000;

// Enable JSON parser
app.use(express.json());

// Initialize Gemini API client safely (using lazy lookup/fallback)
const getAiClient = () => {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    console.warn('Warning: GEMINI_API_KEY is not defined. AI Shopping Assistant will run in fallback mock mode.');
    return null;
  }
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

// API Endpoint: Smart AI Shopping Assistant (Gemini powered)
app.post('/api/ai/recommend', async (req, res) => {
  try {
    const { message, chatHistory } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'Message query is required' });
    }

    const ai = getAiClient();

    // Context preparation: Stringify available products for Gemini
    const inventoryContext = INITIAL_PRODUCTS.map((p) => ({
      id: p.id,
      name: p.name,
      brand: p.brand,
      category: p.category,
      originalPrice: p.price,
      discountPercentage: p.discountPercentage,
      currentPrice: (p.price * (1 - p.discountPercentage / 100)).toFixed(2),
      rating: p.rating,
      inStock: p.inStock ? 'Yes' : 'No',
      description: p.description,
      specs: p.specs
    }));

    const systemInstruction = `You are a warm, highly professional, and delightful bilingual (Bangla & English) E-Commerce Shopping Assistant for our Premium Product Hub.
Your goal is to help customers find, understand, and select the best products based on their preferences, budget, or specifications.

Here is the exact real-time catalog/inventory currently available in our store:
${JSON.stringify(inventoryContext, null, 2)}

Instructions:
1. Match the customer's request, questions, or budget directly to the specific products in our inventory.
2. If they ask for recommendations, suggest 1 to 3 relevant products. Mention their exact names, brands, key specs, and final pricing (after discount).
3. If their budget is specified, filter products whose discounted current price is within their budget. Note that 1 USD is approximately 120 BDT if they ask or speak in BDT (৳).
4. Always write in a mix of elegant Bangla and English (or polite clear conversational style) that Bangladeshi and global customers love. Be warm, welcoming, and polite!
5. Structure your recommendations with clear bullet points. Bold the product names so they are highly readable.
6. If no inventory product matches their request, suggest the closest alternative we have, and explain why it's a great choice.
7. Always keep the response concise, engaging, and professional (under 250 words) to fit beautifully in a chat bubble.
8. Output formatted Markdown.`;

    // If API key is missing, respond with a high-fidelity mock recommendation so the app never crashes
    if (!ai) {
      // Simulate local intelligent recommendation fallback
      const keywords = message.toLowerCase();
      let recommendations = '';

      if (keywords.includes('headphone') || keywords.includes('earphone') || keywords.includes('sound') || keywords.includes('গান')) {
        recommendations = `### 🎧 AeroPulse Noise Cancelling Headphones (SonicAura)
- **দাম:** $161.49 (১৫% ছাড় সহ, মূল দাম $189.99)
- **ফিচার:** অ্যাক্টিভ নয়েজ ক্যান্সেলেশন (ANC), ৪৫ ঘণ্টা ব্যাটারি লাইফ।
- **কেন কিনবেন:** গান শোনার সেরা অভিজ্ঞতা এবং ক্রিস্টাল ক্লিয়ার কল কোয়ালিটি পাবেন।`;
      } else if (keywords.includes('watch') || keywords.includes('ঘড়ি') || keywords.includes('fitness')) {
        recommendations = `### ⌚ VividSync Smart Health Watch v2 (NovaFit)
- **দাম:** $103.99 (২০% ছাড় সহ, মূল দাম $129.99)
- **ফিচার:** AMOLED টাচ ডিসপ্লে, ১০ দিন চার্জ ব্যাকআপ, হার্টরেট ও স্লিপ ট্র্যাকিং।
- **কেন কিনবেন:** আকর্ষণীয় স্টাইলিশ লুকের সাথে নিজের স্বাস্থ্যের নজর রাখুন প্রতিদিন।`;
      } else {
        recommendations = `### 🌟 Our Top Recommendation: AeroPulse Premium Headphones!
- **মূল্য:** $161.49
- **রিভিউ:** ৪.৮ স্টার রেটিং (৩৪২+ কাস্টমার রিভিউ)
- **বিশেষত্ব:** অসাধারণ সাউন্ড কোয়ালিটি ও সুপার কমফোর্টেবল মেমোরি ফোম।`;
      }

      const fallbackText = `**[Demo Assistant Mode]** \n\nহ্যালো! আপনার মেসেজের জন্য ধন্যবাদ। আমাদের স্টোরে স্বাগতম। \n\nআপনার খোঁজের ভিত্তিতে নিচে কিছু দারুণ সাজেশন দেওয়া হলো:\n\n${recommendations}\n\n*সরাসরি প্রোডাক্টটির উপর ক্লিক করে বিস্তারিত দেখে নিতে পারেন। কোনো কুপন জিতলে সেটি ব্যবহার করতে ভুলবেন না!*`;
      return res.json({ text: fallbackText });
    }

    // Format chat history for Gemini API
    const contents: any[] = [];
    
    if (chatHistory && Array.isArray(chatHistory)) {
      chatHistory.forEach((turn: { role: 'user' | 'model'; text: string }) => {
        contents.push({
          role: turn.role === 'user' ? 'user' : 'model',
          parts: [{ text: turn.text }]
        });
      });
    }

    // Append current user message
    contents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    // Request Gemini model response
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: contents,
      config: {
        systemInstruction,
        temperature: 0.7,
        maxOutputTokens: 1000,
      }
    });

    const aiResponseText = response.text || 'হ্যালো! আমি আপনাকে কীভাবে সাহায্য করতে পারি? দয়া করে আপনার বাজেট বা পছন্দের ক্যাটাগরিটি জানান।';
    return res.json({ text: aiResponseText });

  } catch (error: any) {
    console.error('Gemini API Error:', error);
    return res.status(500).json({ 
      error: 'Failed to process assistant recommendation',
      details: error.message 
    });
  }
});

// Setup Vite middleware in Development mode, otherwise static file servers in Production mode
const startServer = async () => {
  const isDev = import.meta.url.endsWith('.ts') || 
                process.env.NODE_ENV === 'development' || 
                !fs.existsSync(path.join(process.cwd(), 'dist', 'index.html'));

  if (isDev) {
    console.log('Starting server in DEVELOPMENT / VITE MIDDLEWARE mode...');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    // Mount Vite dev server middlewares
    app.use(vite.middlewares);
  } else {
    console.log('Starting server in PRODUCTION static serving mode...');
    // Production mode static routes
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Express custom server running at http://localhost:${PORT}`);
  });
};

startServer().catch((err) => {
  console.error('Failed to start full-stack server:', err);
});
