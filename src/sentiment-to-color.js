const Sentiment = require('sentiment');

class SentimentToColor {
  constructor() {
    this.sentiment = new Sentiment();
  }

  /**
   * Converts sentiment analysis to HSL color values
   * @param {Object} sentimentResult - Result from sentiment analysis
   * @returns {Object} HSL color object
   */
  sentimentToHSL(sentimentResult) {
    const { score, comparative } = sentimentResult;
    
    // Normalize sentiment score (-5 to 5 typical range) to 0-1
    const normalizedScore = Math.max(0, Math.min(1, (score + 5) / 10));
    const intensity = Math.abs(comparative);
    
    // Map sentiment to hue (0-360)
    // Negative: cool colors (blues, purples) 180-300
    // Neutral: greens/yellows 60-180  
    // Positive: warm colors (reds, oranges) 0-60, 300-360
    let hue;
    if (score > 1) {
      // Positive: warm colors
      hue = 30 + (normalizedScore * 30); // Orange to yellow range
    } else if (score < -1) {
      // Negative: cool colors  
      hue = 240 + ((1 - normalizedScore) * 60); // Blue to purple range
    } else {
      // Neutral: greens
      hue = 120 + (normalizedScore * 60); // Green to yellow-green range
    }
    
    // Map intensity to saturation (0-100)
    const saturation = Math.min(100, 40 + (intensity * 60));
    
    // Map sentiment polarity to lightness (20-80)
    const lightness = 50 + (score * 5); // Brighter for positive, darker for negative
    
    return {
      h: Math.round(hue),
      s: Math.round(saturation), 
      l: Math.round(Math.max(20, Math.min(80, lightness)))
    };
  }

  /**
   * Generate a harmonious color palette from base HSL
   * @param {Object} baseHSL - Base HSL color
   * @returns {Array} Array of HSL color objects
   */
  generatePalette(baseHSL) {
    const { h, s, l } = baseHSL;
    
    return [
      // Base color
      { h, s, l, name: 'primary' },
      
      // Complementary color
      { 
        h: (h + 180) % 360, 
        s: Math.max(20, s - 20), 
        l: Math.max(20, l - 10),
        name: 'complement'
      },
      
      // Analogous colors
      { 
        h: (h + 30) % 360, 
        s: Math.max(30, s - 10), 
        l: Math.min(80, l + 10),
        name: 'analogous_1'
      },
      { 
        h: (h - 30 + 360) % 360, 
        s: Math.max(30, s - 10), 
        l: Math.min(80, l + 10),
        name: 'analogous_2'
      },
      
      // Accent color (higher saturation)
      { 
        h: (h + 60) % 360, 
        s: Math.min(100, s + 20), 
        l: Math.max(30, l - 20),
        name: 'accent'
      }
    ];
  }

  /**
   * Convert HSL to CSS string
   * @param {Object} hsl - HSL color object
   * @returns {string} CSS HSL string
   */
  hslToCSS(hsl) {
    return `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
  }

  /**
   * Convert HSL to HEX
   * @param {Object} hsl - HSL color object  
   * @returns {string} HEX color string
   */
  hslToHex(hsl) {
    const { h, s, l } = hsl;
    const a = s * Math.min(l, 100 - l) / 100;
    const f = n => {
      const k = (n + h / 30) % 12;
      const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * color / 100).toString(16).padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`;
  }

  /**
   * Main method: convert text to color palette
   * @param {string} text - Input text to analyze
   * @returns {Object} Complete color analysis result
   */
  textToPalette(text) {
    // Analyze sentiment
    const sentimentResult = this.sentiment.analyze(text);
    
    // Convert to base HSL
    const baseHSL = this.sentimentToHSL(sentimentResult);
    
    // Generate palette
    const palette = this.generatePalette(baseHSL);
    
    // Add CSS and HEX representations
    const enrichedPalette = palette.map(color => ({
      ...color,
      css: this.hslToCSS(color),
      hex: this.hslToHex(color)
    }));
    
    return {
      text,
      sentiment: {
        score: sentimentResult.score,
        comparative: sentimentResult.comparative,
        calculation: sentimentResult.calculation,
        tokens: sentimentResult.tokens,
        words: sentimentResult.words,
        positive: sentimentResult.positive,
        negative: sentimentResult.negative
      },
      baseColor: {
        ...baseHSL,
        css: this.hslToCSS(baseHSL),
        hex: this.hslToHex(baseHSL)
      },
      palette: enrichedPalette,
      exports: {
        css: enrichedPalette.map(c => `--color-${c.name}: ${c.css};`).join('\n'),
        scss: enrichedPalette.map(c => `$color-${c.name}: ${c.hex};`).join('\n'),
        json: JSON.stringify(enrichedPalette.reduce((acc, c) => ({
          ...acc, 
          [c.name]: c.hex
        }), {}), null, 2)
      }
    };
  }
}

module.exports = SentimentToColor;