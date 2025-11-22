# Is It a Scam? - AI Scam Detector

A simple, powerful web application that uses z.ai's GLM-4.6 AI model to detect potential scams in images, text, and links. The app analyzes content and provides a risk assessment with detailed reasoning.

## Features

- **Image Analysis**: Upload or paste images to detect scam indicators like fake login pages, fraudulent offers, and phishing attempts
- **Text & Link Analysis**: Paste suspicious messages, URLs, or text content for scam detection
- **AI-Powered**: Uses z.ai's advanced GLM-4.6 thinking model for accurate analysis
- **Risk Threshold**: Automatically flags content with >30% scam probability
- **User-Friendly**: Clean, modern interface with drag-and-drop support
- **Real-time Results**: Get instant analysis with detailed explanations

## Screenshots

The app features a modern, gradient interface with two main modes:
- Image Upload: Drag & drop or click to browse
- Text/Link Input: Paste suspicious content directly

## Installation

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- z.ai API key ([Get one here](https://z.ai))

### Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd is-it-a-scam
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
```

4. Edit `.env` and add your z.ai API key:
```env
ZAI_API_KEY=your_zai_api_key_here
ZAI_API_URL=https://api.zai.com/v1/chat/completions
PORT=3000
```

5. Start the server:
```bash
npm start
```

Or for development with auto-reload:
```bash
npm run dev
```

6. Open your browser and visit:
```
http://localhost:3000
```

## Usage

### Analyzing Images

1. Click the "Upload Image" tab
2. Either:
   - Drag and drop an image file
   - Click to browse and select a file
   - Paste an image from your clipboard (Ctrl+V / Cmd+V)
3. Click "Analyze Image"
4. View the results with risk percentage and detailed analysis

### Analyzing Text/Links

1. Click the "Text/Link" tab
2. Paste suspicious content:
   - URLs from emails or SMS
   - Social media messages
   - Payment requests
   - Any text that seems suspicious
3. Click "Analyze Text"
4. View the results with risk assessment

### Understanding Results

- **Safe (Green)**: <30% scam probability - Appears legitimate
- **Potential Scam (Yellow)**: 30-69% scam probability - Exercise caution
- **High Risk (Red)**: 70%+ scam probability - Likely a scam

Each result includes:
- Risk percentage
- Detailed reasoning
- List of scam indicators found

## API Endpoints

### `POST /api/analyze-image`
Analyzes an uploaded image for scam indicators.

**Request**: Multipart form data with `image` file
**Response**:
```json
{
  "success": true,
  "result": {
    "isScam": true/false,
    "probability": 0-100,
    "reasoning": "Detailed explanation",
    "indicators": ["indicator1", "indicator2"]
  },
  "threshold": 30
}
```

### `POST /api/analyze-text`
Analyzes text or links for scam indicators.

**Request**:
```json
{
  "content": "Text or link to analyze"
}
```

**Response**: Same as image analysis

### `GET /api/health`
Health check endpoint.

**Response**:
```json
{
  "status": "ok",
  "model": "GLM-4.6"
}
```

## Technology Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js, Express
- **AI Model**: z.ai GLM-4.6
- **File Upload**: Multer
- **HTTP Client**: Axios

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `ZAI_API_KEY` | Your z.ai API key | Required |
| `ZAI_API_URL` | z.ai API endpoint | `https://api.zai.com/v1/chat/completions` |
| `PORT` | Server port | `3000` |

### Scam Threshold

The default threshold is 30%. Content with a scam probability ≥30% will be flagged. This can be adjusted in `server.js` if needed.

## Security Considerations

- File uploads are limited to 10MB
- Uploaded files are deleted after analysis
- Only image files are accepted for image analysis
- API key is stored in environment variables, never exposed to frontend

## Common Scam Indicators Detected

The AI model looks for:
- Phishing attempts and fake login pages
- Fraudulent offers or "too good to be true" deals
- Fake payment requests or invoices
- Brand/company impersonation
- Suspicious URLs and QR codes
- Urgent or pressure tactics
- Poor grammar or spelling
- Mismatched sender information

## Limitations

- AI analysis is not 100% accurate - always use your judgment
- Requires internet connection for API calls
- Limited to z.ai API rate limits
- Image analysis depends on image quality

## Troubleshooting

### "ZAI_API_KEY not configured" error
Make sure you've created a `.env` file and added your z.ai API key.

### Image upload fails
- Check file size (must be <10MB)
- Ensure file is a valid image format (JPG, PNG, GIF, WEBP)

### API errors
- Verify your z.ai API key is valid
- Check your API rate limits
- Ensure you have internet connectivity

## Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## License

MIT License - feel free to use this project for any purpose.

## Disclaimer

This tool is powered by AI and should be used as a guide, not as definitive proof. Always:
- Use your best judgment
- Verify with official sources
- Report suspected scams to appropriate authorities
- Don't share sensitive information based solely on this tool's assessment

## Support

For issues or questions, please open an issue on GitHub.

---

Made with z.ai GLM-4.6
