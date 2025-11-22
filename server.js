require('dotenv').config();
const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Create uploads directory if it doesn't exist
const uploadsDir = './uploads';
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// z.ai API integration
async function analyzeWithZAI(content, contentType) {
  const apiKey = process.env.ZAI_API_KEY;
  const apiUrl = process.env.ZAI_API_URL || 'https://api.zai.com/v1/chat/completions';

  if (!apiKey) {
    throw new Error('ZAI_API_KEY not configured');
  }

  let prompt = '';

  if (contentType === 'text') {
    prompt = `Analyze the following content for potential scams. Look for phishing attempts, fraudulent schemes, suspicious links, fake offers, or any other scam indicators. Provide a scam probability percentage (0-100%) and explain your reasoning.

Content to analyze:
${content}

Respond in JSON format:
{
  "isScam": true/false,
  "probability": <number 0-100>,
  "reasoning": "<detailed explanation>",
  "indicators": ["<indicator1>", "<indicator2>", ...]
}`;
  } else if (contentType === 'image') {
    prompt = `Analyze this image for potential scams. Look for:
- Phishing attempts or fake login pages
- Fraudulent offers or deals that seem too good to be true
- Fake payment requests or invoices
- Impersonation of legitimate brands or companies
- Suspicious QR codes or links
- Any other scam indicators

Provide a scam probability percentage (0-100%) and explain your reasoning.

Respond in JSON format:
{
  "isScam": true/false,
  "probability": <number 0-100>,
  "reasoning": "<detailed explanation>",
  "indicators": ["<indicator1>", "<indicator2>", ...]
}`;
  }

  try {
    const messages = [{
      role: 'user',
      content: contentType === 'image' ? [
        { type: 'text', text: prompt },
        { type: 'image_url', image_url: { url: content } }
      ] : prompt
    }];

    const response = await axios.post(apiUrl, {
      model: 'GLM-4.6',
      messages: messages,
      temperature: 0.3,
      max_tokens: 2000
    }, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    });

    const result = response.data.choices[0].message.content;

    // Try to parse JSON from the response
    let parsedResult;
    try {
      // Extract JSON from markdown code blocks if present
      const jsonMatch = result.match(/```json\n([\s\S]*?)\n```/) || result.match(/\{[\s\S]*\}/);
      parsedResult = JSON.parse(jsonMatch ? jsonMatch[1] || jsonMatch[0] : result);
    } catch (e) {
      // If parsing fails, create a structured response
      parsedResult = {
        isScam: false,
        probability: 0,
        reasoning: result,
        indicators: []
      };
    }

    return parsedResult;
  } catch (error) {
    console.error('Error calling z.ai API:', error.response?.data || error.message);
    throw new Error('Failed to analyze content with AI');
  }
}

// Convert image to base64
function imageToBase64(filePath) {
  const imageBuffer = fs.readFileSync(filePath);
  const base64Image = imageBuffer.toString('base64');
  const ext = path.extname(filePath).toLowerCase();
  const mimeTypes = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.webp': 'image/webp'
  };
  const mimeType = mimeTypes[ext] || 'image/jpeg';
  return `data:${mimeType};base64,${base64Image}`;
}

// Routes
app.post('/api/analyze-text', async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({ error: 'Content is required' });
    }

    const result = await analyzeWithZAI(content, 'text');

    res.json({
      success: true,
      result: result,
      threshold: 30
    });
  } catch (error) {
    console.error('Error analyzing text:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/analyze-image', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Image file is required' });
    }

    const base64Image = imageToBase64(req.file.path);
    const result = await analyzeWithZAI(base64Image, 'image');

    // Clean up uploaded file
    fs.unlinkSync(req.file.path);

    res.json({
      success: true,
      result: result,
      threshold: 30
    });
  } catch (error) {
    console.error('Error analyzing image:', error);

    // Clean up file on error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({ error: error.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', model: 'GLM-4.6' });
});

app.listen(PORT, () => {
  console.log(`🚀 Scam Detection Server running on http://localhost:${PORT}`);
  console.log(`📊 Using z.ai GLM-4.6 model`);
  console.log(`⚠️  Scam threshold: 30%`);
});
