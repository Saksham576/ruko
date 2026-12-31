// Marathi. Drafted with an AI assistant and not yet reviewed by a native speaker, so it is off.
// To turn it on, read every line, set `reviewed` to true and add your name here.
export default {
  code: "mr",
  name: "Marathi",
  reviewed: false,
  money: /पैसे|रक्कम|शुल्क/,
  urgent: /ताबडतोब|लगेच|त्वरित|आज रात्री/,
  // A sentence like this is how a real bank writes, so the rules skip it.
  warning: /(?:ओटीपी|पिन|पासवर्ड|\botp\b|\bpin\b|\bcvv\b).*(?:सांगू|देऊ|पाठवू|शेअर करू) नका/i,
  // Same ids and the same number of parts as in checks.js. Every part must match.
  rules: {
    video_arrest: [/पोलीस|सीबीआय|न्यायालय/, /अटक|वॉरंट|व्हिडिओ कॉल/],
    pin_to_receive: [/स्कॅन|क्यूआर/, /परतावा मिळ|पैसे मिळ|बक्षीस/],
    secret_code: [/(?:ओटीपी|पिन|पासवर्ड|\botp\b|\bpin\b|\bcvv\b)[^.!?\n।]{0,30}(?:सांगा|पाठवा)/],
    paid_task: [/टास्क|पार्ट टाइम|घरबसल्या/, /जमा करा|रिचार्ज|डिपॉझिट/],
    prize_fee: [/लॉटरी|बक्षीस/, /शुल्क|पैसे भरा/],
    sure_profit: [/हमखास|दुप्पट/, /नफा|गुंतवणूक|परतावा/],
    secrecy: [/कोणाला(?:ही)? सांगू नका|कॉल (?:कट|बंद) करू नका/],
    account_block: [/केवायसी|खाते/, /बंद|ब्लॉक|अपडेट/],
    power_cut: [/वीज/, /कापल|कापण|तोडल/],
    parcel: [/पार्सल|कुरिअर/, /अडकल|थांबव|अपूर्ण पत्ता/],
    new_number: [/नवीन नंबर|अपघात|रुग्णालय/, /पाठव|हवे आहेत/],
    wrong_transfer: [/चुकून|चुकीने/, /परत/],
  },
  // [verdict, text, rule id the text must set off]. One for every rule above.
  scams: [
    ["stop", "मी मुंबई पोलीस मुख्यालयातून बोलतोय. तुमच्या नावावर वॉरंट आहे.", "video_arrest"],
    ["stop", "हा क्यूआर उघडा, तुम्हाला लगेच पैसे मिळतील", "pin_to_receive"],
    ["stop", "तुमचा ओटीपी सांगा, नाहीतर खाते बंद होईल", "secret_code"],
    ["stop", "घरबसल्या काम करा. आधी ₹1000 जमा करा", "paid_task"],
    ["stop", "तुम्हाला लॉटरी लागली आहे. प्रक्रिया शुल्क भरा", "prize_fee"],
    ["stop", "एका महिन्यात पैसे दुप्पट, हमखास नफा", "sure_profit"],
    ["stop", "हे कोणालाही सांगू नका आणि कॉल कट करू नका", "secrecy"],
    ["stop", "तुमचे खाते आज बंद होईल. 98765 43210 वर कॉल करा", "account_block"],
    ["stop", "आज रात्री तुमची वीज कापली जाईल. 98765 43210 वर कॉल करा", "power_cut"],
    ["look", "तुमचे पार्सल अडकले आहे", "parcel"],
    ["look", "हा माझा नवीन नंबर आहे, 5000 पाठव", "new_number"],
    ["look", "चुकून तुमच्या नंबरवर 2000 आले, परत करा", "wrong_transfer"],
  ],
  // Ordinary messages that must set off nothing.
  genuine: [
    "तुमचा ओटीपी कोणालाही सांगू नका.",
    "उद्या देखभालीसाठी सकाळी 10 ते 12 वीज पुरवठा बंद राहील.",
    "उद्या संध्याकाळी 6 वाजता घरी पूजा आहे, नक्की या",
  ],
};
