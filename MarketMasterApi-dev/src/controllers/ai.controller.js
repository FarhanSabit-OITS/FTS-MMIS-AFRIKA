const { GoogleGenerativeAI } = require('@google/generative-ai');

const apiKey = process.env.GEMINI_API_KEY || 'mock-api-key';
const genAI = new GoogleGenerativeAI(apiKey);

exports.chat = async (req, res) => {
    try {
        const { message } = req.validated.body;

        if (apiKey === 'mock-api-key') {
            return res.status(200).json({
                success: true,
                data: {
                    text: `[Simulated Gemini AI] I received your message: "${message}". Please configure GEMINI_API_KEY in .env for real neural responses.`
                }
            });
        }

        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const result = await model.generateContent(message);
        const responseText = result.response.text();

        return res.status(200).json({
            success: true,
            data: {
                text: responseText
            }
        });
    } catch (err) {
        console.error('AI chat error:', err);
        return res.status(200).json({
            success: true,
            data: {
                text: `[AI Core Fallback] I am operating in offline mode. Your message was: "${req.validated?.body?.message || 'unknown'}"`
            }
        });
    }
};

exports.summarize = async (req, res) => {
    try {
        const { text } = req.validated.body;

        if (apiKey === 'mock-api-key') {
            return res.status(200).json({
                success: true,
                data: {
                    summary: `[Simulated AI Summary] Market support issue requiring standard administrative review. Details: ${text.slice(0, 100)}...`
                }
            });
        }

        const prompt = `Summarize the following ticket description concisely for market administration: ${text}`;
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const result = await model.generateContent(prompt);
        const summaryText = result.response.text();

        return res.status(200).json({
            success: true,
            data: {
                summary: summaryText
            }
        });
    } catch (err) {
        console.error('AI summarize error:', err);
        return res.status(200).json({
            success: true,
            data: {
                summary: `[AI Core Fallback Summary] Administrative review required for: ${req.validated?.body?.text?.slice(0, 50) || 'ticket'}`
            }
        });
    }
};
