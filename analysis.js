const signalPatterns = [
  { name: "Urgency or pressure", pattern: /\b(urgent|immediately|right now|act fast|limited time|expires? (today|tonight)|within \d+\s*(minutes?|hours?)|don't wait)\b/i, weight: 16 },
  { name: "Prize or reward bait", pattern: /\b(you(?:'| a)?ve won|winner|prize|cash reward|claim (?:your )?(?:prize|reward)|free (?:money|gift|iphone|phone))\b/i, weight: 20 },
  { name: "Money-transfer request", pattern: /\b(send|wire|transfer|deposit|pay|payment|fee|processing fee|tax|gift cards?|crypto|bitcoin|gcash|remittance)\b/i, weight: 16 },
  { name: "Credential or security-code request", pattern: /\b(password|passcode|otp|one-time code|verification code|login (?:details|code)|bank pin|cvv)\b/i, weight: 24 },
  { name: "Account suspension threat", pattern: /\b(account (?:will be|is) (?:locked|suspended|deleted|closed)|verify (?:your )?account|confirm (?:your )?identity)\b/i, weight: 22 },
  { name: "Guaranteed investment return", pattern: /\b(guaranteed (?:profit|return)|double (?:your )?money|risk[- ]free|insider trading|100% (?:profit|return))\b/i, weight: 24 },
  { name: "Romance or emergency plea", pattern: /\b(medical emergency|stranded|hospital|send money for|fell (?:for you|in love)|love (?:of|you)|can't video call)\b/i, weight: 16 },
  { name: "Unusual link shortening", pattern: /\b(bit\.ly|tinyurl|t\.co|cutt\.ly|rb\.gy|short\.io)\b/i, weight: 14 },
  { name: "Suspicious domain extensions", pattern: /\.(?:xyz|top|click|icu|buzz|rest|country|loan)\b/i, weight: 10 },
  { name: "Impersonation language", pattern: /\b(official support|customer care|government benefit|hr department|bank representative|police officer)\b/i, weight: 12 },
];

function extractUrls(text) {
  return text.match(/https?:\/\/[^\s]+|(?:bit\.ly|tinyurl\.com|t\.co|cutt\.ly|rb\.gy|short\.io)\/[^\s]+/gi) || [];
}

export function analyzeText(text, platform = "Other") {
  const cleanText = text.trim();
  if (!cleanText) {
    return { score: 0, level: "safe", title: "Add a message to begin", signals: ["Paste the full post or message for a more useful check."] };
  }

  const signals = [];
  let score = 0;
  for (const item of signalPatterns) {
    if (item.pattern.test(cleanText)) {
      score += item.weight;
      signals.push(item.name);
    }
  }

  const urls = extractUrls(cleanText);
  if (urls.length > 2) {
    score += 8;
    signals.push("Multiple links");
  }
  if (/@[\w.-]+\.(\w{2,})/.test(cleanText) && /password|otp|code/i.test(cleanText)) {
    score += 8;
  }

  const lower = cleanText.toLowerCase();
  if ((platform === "Facebook" || platform === "Instagram" || platform === "TikTok") &&
      /\b(dm me|message me|text me|whatsapp|telegram)\b/i.test(cleanText) &&
      /\b(money|payment|job|investment|prize|gift)\b/i.test(cleanText)) {
    score += 12;
    signals.push("Move-to-private-chat request");
  }

  score = Math.min(100, score);
  if (score >= 55) {
    return { score, level: "high", title: "Strong scam indicators detected", signals: [...new Set(signals)].slice(0, 5) };
  }
  if (score >= 20) {
    return { score, level: "medium", title: "Some warning signs need attention", signals: [...new Set(signals)].slice(0, 5) };
  }
  return {
    score,
    level: "safe",
    title: "No common scam patterns found",
    signals: signals.length ? [...new Set(signals)].slice(0, 5) : ["No urgent request detected", "No obvious credential or payment request found"],
  };
}
