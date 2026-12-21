export const guideCopy = {
  "hi": {
    "name": "हिंदी",
    "label": "ऐप की गाइड",
    "skip": "गाइड छोड़ें",
    "audio": "निर्देश सुनें",
    "mute": "आवाज़ बंद",
    "quiet": "बिना आवाज़ शुरू करें",
    "begin": "आवाज़ के साथ शुरू करें",
    "fill": "उदाहरण भरें",
    "done": "गाइड पूरी करें",
    "noAudio": "आवाज़ उपलब्ध नहीं है। नीचे लिखे निर्देश पढ़ें।",
    "hint": "सुनहरे घेरे वाले हिस्से पर दबाएँ।",
    "welcome": [
      "सुनो लिखो में स्वागत है!",
      "मिठू के साथ एक छोटा अभ्यास करें! यह उदाहरण आपकी असली प्रगति में नहीं जुड़ेगा।"
    ],
    "create": [
      "नई सूची बनाएँ",
      "बड़े यहाँ स्कूल के शब्द जोड़ सकते हैं। सुनहरे घेरे वाले Create a word list बटन पर दबाएँ।"
    ],
    "form": [
      "एक शब्द लिखें",
      "सूची का नाम और भाषा चुनें। Words में एक शब्द लिखें, या उदाहरण भरें। फिर Save word list दबाएँ। गाइड में सिर्फ पहला शब्द इस्तेमाल होगा।"
    ],
    "start": [
      "अभ्यास शुरू करें",
      "आपकी उदाहरण सूची तैयार है। हाइलाइट किए गए Start practice बटन पर दबाएँ।"
    ],
    "listen": [
      "शब्द ध्यान से सुनें",
      "स्पीकर दबाएँ। जो शब्द सुनें, उसे अपनी कॉपी में लिखें।"
    ],
    "next": [
      "अब अपना उत्तर जाँचें",
      "ज़रूरत हो तो शब्द दोबारा सुनें। लिखने के बाद Review answers दबाएँ।"
    ],
    "mark": [
      "कॉपी से उत्तर मिलाएँ",
      "सही शब्द देखें। सही लिखा है तो Correct दबाएँ, नहीं तो Retry दबाएँ।"
    ],
    "save": [
      "परिणाम देखें",
      "Save results दबाएँ। गाइड का स्कोर आपकी असली प्रगति में नहीं जुड़ेगा।"
    ],
    "result": [
      "बहुत बढ़िया!",
      "यह आपका उदाहरण परिणाम है। View progress दबाकर देखें कि असली अभ्यास की प्रगति कहाँ मिलती है।"
    ],
    "progress": [
      "आपने सीख लिया!",
      "यहाँ असली अभ्यास का स्कोर, स्ट्रीक और कठिन शब्द दिखेंगे। गाइड पूरी करें और अपना पाठ चुनें।"
    ]
  },
  "en": {
    "name": "English",
    "label": "Interactive guide",
    "skip": "Exit guide",
    "audio": "Listen to guide",
    "mute": "Mute",
    "quiet": "Start without audio",
    "begin": "Start with audio",
    "fill": "Fill example",
    "done": "Finish guide",
    "noAudio": "Audio is unavailable. Read the instructions below instead.",
    "hint": "Tap the control outlined in gold.",
    "welcome": [
      "Welcome to Suno Likho!",
      "Meet Mithu! Try one example lesson. Your guide score will not be saved."
    ],
    "create": [
      "Create a word list",
      "Grown-ups can add school words here. Tap the highlighted Create a word list button."
    ],
    "form": [
      "Enter one word",
      "Choose a list name and language. Type a word in the Words field or use Fill example, then tap Save word list. Only the first word is used in this guided practice."
    ],
    "start": [
      "Start your practice",
      "Your example list is ready. Tap its highlighted Start practice button."
    ],
    "listen": [
      "Listen to the word",
      "Tap the speaker and write the word you hear in your notebook."
    ],
    "next": [
      "Ready to check?",
      "Replay if you need to hear the word again. Once you have written it, tap Review answers."
    ],
    "mark": [
      "Check your notebook",
      "Compare your spelling with the answer. Tap Correct or Retry."
    ],
    "save": [
      "See your result",
      "Tap Save results. This example score will not be added to your real learning history."
    ],
    "result": [
      "Well done!",
      "This is your example result. Tap View progress to find out where real scores and revision words appear."
    ],
    "progress": [
      "You know the app now!",
      "Real practice scores, streaks and difficult words will appear here. Finish the guide and choose your own lesson."
    ]
  }
} as const;
export const guideSteps = ["create","form","start","listen","next","mark","save","result","progress"] as const;
export type GuideStep = "welcome" | typeof guideSteps[number];
export type GuideLanguage = keyof typeof guideCopy;
