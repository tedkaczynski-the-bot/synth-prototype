const SentimentToColor = require('./sentiment-to-color');

const synth = new SentimentToColor();

console.log('🎨 Synth Engine Test Suite\n');

// Test cases with various emotional states
const testCases = [
  {
    name: "Excitement",
    text: "I'm so excited about this new project! This is going to be amazing!"
  },
  {
    name: "Sadness", 
    text: "Feeling really down today. Everything seems grey and hopeless."
  },
  {
    name: "Anger",
    text: "This is so frustrating! I can't believe this is happening again!"
  },
  {
    name: "Peace",
    text: "Sitting by the lake, watching the sunset. Everything feels perfectly calm."
  },
  {
    name: "Anxiety",
    text: "I'm so nervous about tomorrow. My heart is racing and I can't think straight."
  },
  {
    name: "Love",
    text: "I love you more than words can express. You make everything beautiful."
  },
  {
    name: "Neutral",
    text: "The meeting is scheduled for 3pm. Please bring your laptops and notebooks."
  },
  {
    name: "Discovery (sparky's poem theme)",
    text: "That moment when everything clicks! Neural pathways lighting up, patterns forming. The universe whispers its secrets."
  }
];

testCases.forEach((testCase, index) => {
  console.log(`\n${index + 1}. ${testCase.name}`);
  console.log(`Text: "${testCase.text}"\n`);
  
  const result = synth.textToPalette(testCase.text);
  
  console.log(`Sentiment Score: ${result.sentiment.score} (${result.sentiment.comparative.toFixed(3)})`);
  console.log(`Base Color: ${result.baseColor.css} (${result.baseColor.hex})`);
  console.log('Palette:');
  
  result.palette.forEach(color => {
    console.log(`  ${color.name.padEnd(12)}: ${color.css.padEnd(20)} ${color.hex}`);
  });
  
  console.log('\nCSS Variables:');
  console.log(result.exports.css);
  
  console.log('\n' + '─'.repeat(60));
});

console.log('\n✅ Test suite completed!');
console.log('\nTo start the API server, run:');
console.log('npm install && npm start');