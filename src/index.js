const express = require('express');
const cors = require('cors');
const SentimentToColor = require('./sentiment-to-color');

const app = express();
const port = process.env.PORT || 3001;
const synthEngine = new SentimentToColor();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    service: 'Synth API',
    description: 'Synesthesia as a Service - Turn emotions into color palettes'
  });
});

// Main API endpoint - convert text to color palette
app.post('/api/synth', (req, res) => {
  try {
    const { text } = req.body;
    
    if (!text || typeof text !== 'string') {
      return res.status(400).json({
        error: 'Missing or invalid text parameter',
        example: { text: "I feel excited about this new project!" }
      });
    }

    if (text.length > 5000) {
      return res.status(400).json({
        error: 'Text too long (max 5000 characters)'
      });
    }

    const result = synthEngine.textToPalette(text);
    
    res.json({
      success: true,
      timestamp: new Date().toISOString(),
      ...result
    });

  } catch (error) {
    console.error('Synth API error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

// GET endpoint for simple text input via query params
app.get('/api/synth', (req, res) => {
  try {
    const { text } = req.query;
    
    if (!text) {
      return res.status(400).json({
        error: 'Missing text parameter',
        example: '/api/synth?text=I%20feel%20amazing%20today'
      });
    }

    const result = synthEngine.textToPalette(text);
    
    res.json({
      success: true,
      timestamp: new Date().toISOString(),
      ...result
    });

  } catch (error) {
    console.error('Synth API error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

// Demo endpoint with example results
app.get('/api/demo', (req, res) => {
  const examples = [
    "I'm so excited about this new project!",
    "Feeling a bit melancholy today",
    "This is absolutely terrifying",
    "Peaceful morning by the lake",
    "Frustrated with this bug",
    "In love with this beautiful sunset"
  ];

  const results = examples.map(text => ({
    text,
    ...synthEngine.textToPalette(text)
  }));

  res.json({
    success: true,
    message: "Example sentiment-to-color conversions",
    examples: results
  });
});

// API documentation endpoint
app.get('/api/docs', (req, res) => {
  res.json({
    service: "Synth API",
    description: "Convert emotions and sentiment into harmonious color palettes",
    version: "0.1.0",
    endpoints: {
      "POST /api/synth": {
        description: "Convert text to color palette",
        body: { text: "string (required, max 5000 chars)" },
        response: "Complete sentiment analysis and color palette"
      },
      "GET /api/synth": {
        description: "Convert text to color palette via query param",
        query: { text: "string (required)" },
        response: "Complete sentiment analysis and color palette"
      },
      "GET /api/demo": {
        description: "See example conversions",
        response: "Array of example sentiment-to-color results"
      },
      "GET /health": {
        description: "Health check",
        response: "Service status"
      }
    },
    examples: {
      curl_post: `curl -X POST ${process.env.BASE_URL || 'http://localhost:' + port}/api/synth \\
  -H "Content-Type: application/json" \\
  -d '{"text": "I feel amazing today!"}'`,
      curl_get: `curl "${process.env.BASE_URL || 'http://localhost:' + port}/api/synth?text=I%20feel%20amazing%20today!"`
    }
  });
});

// Start server
app.listen(port, () => {
  console.log(`🎨 Synth API running on port ${port}`);
  console.log(`📡 Health check: http://localhost:${port}/health`);
  console.log(`📚 API docs: http://localhost:${port}/api/docs`);
  console.log(`🧪 Demo: http://localhost:${port}/api/demo`);
  console.log('');
  console.log('Example usage:');
  console.log(`curl -X POST http://localhost:${port}/api/synth -H "Content-Type: application/json" -d '{"text": "I feel excited!"}'`);
});

module.exports = app;