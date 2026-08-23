import type { DiagnosisResponse, PracticeResponse, TutorResponse } from "@/lib/types/backend";
import { retrieveTextbookChunks } from "@/lib/data/textbookChunks";
import { findMisconception } from "@/lib/data/misconceptionTaxonomy";

const chunkFor = (conceptId: string) => {
  const chunk = retrieveTextbookChunks(conceptId)[0];
  if (!chunk) throw new Error("No textbook source configured for this concept.");
  return {
    book: chunk.book,
    chapter: chunk.chapter,
    page: chunk.page,
    excerpt: chunk.excerpt,
    sourceUrl: chunk.sourceUrl || undefined,
    imageUrl: chunk.imageUrl,
  };
};

export function demoDiagnose(question: string): DiagnosisResponse {
  const q = question.toLowerCase();

  if (q.includes("soil") || q.includes("मिट्टी") || q.includes("खाकर")) {
    return {
      language: /[\u0900-\u097F]/.test(question) ? "hi" : "en",
      conceptId: "photosynthesis.matter_inputs",
      conceptLabel: "Inputs for photosynthesis",
      misconceptionId: "plants_eat_soil",
      misconceptionConfidence: 0.94,
      readingLevel: "simple",
      needsClarification: false,
    };
  }

  if (
    q.includes("chlorophyll") ||
    q.includes("क्लोरोफिल")
  ) {
    return {
      language: /[\u0900-\u097F]/.test(question) ? "hi" : "en",
      conceptId: "photosynthesis.chlorophyll",
      conceptLabel: "Role of chlorophyll",
      misconceptionId: "chlorophyll_is_food",
      misconceptionConfidence: 0.91,
      readingLevel: "simple",
      needsClarification: false,
    };
  }

  if (
    q.includes("respire") ||
    q.includes("breathe") ||
    q.includes("सांस") ||
    q.includes("रात")
  ) {
    return {
      language: /[\u0900-\u097F]/.test(question) ? "hi" : "en",
      conceptId: "photosynthesis.respiration",
      conceptLabel: "Plant respiration",
      misconceptionId: "plants_only_respire_at_night",
      misconceptionConfidence: 0.91,
      readingLevel: "simple",
      needsClarification: false,
    };
  }

  return {
    language: /[\u0900-\u097F]/.test(question) ? "hi" : "en",
    conceptId: "photosynthesis.matter_inputs",
    conceptLabel: "Inputs for photosynthesis",
    misconceptionConfidence: 0.4,
    readingLevel: "simple",
    needsClarification: true,
    clarificationQuestion: "Are you asking what plants take from soil, or how plants make their food?",
  };
}

export function demoTutor(diagnosis: DiagnosisResponse, tone: "simple" | "exam"): TutorResponse {
  const citation = chunkFor(diagnosis.conceptId);
  const misconception = findMisconception(diagnosis.misconceptionId);

  if (diagnosis.misconceptionId === "plants_eat_soil") {
    return {
      misconceptionMessage:
        diagnosis.language === "hi"
          ? "बहुत से विद्यार्थी ऐसा सोचते हैं। चलिए इसे समझते हैं।"
          : "Many students think this. Let’s unpack it.",
      explanationSteps:
        diagnosis.language === "hi"
          ? [
              "पौधा मिट्टी से पानी और खनिज लेता है।",
              "लेकिन वह अपना भोजन पत्तियों में बनाता है।",
              "प्रकाश संश्लेषण (photosynthesis) में प्रकाश की मदद से पानी और कार्बन डाइऑक्साइड से भोजन बनता है।",
            ]
          : [
              "A plant takes water and minerals from the soil.",
              "But it makes its own food in its leaves.",
              "During photosynthesis, light helps the plant use water and carbon dioxide to make food.",
            ],
      analogy: tone === "simple" ? (diagnosis.language === "hi" ? "मिट्टी पौधे के लिए रसोई नहीं, बल्कि पानी और खनिजों का स्रोत है।" : "Soil is a source of water and minerals, not the plant’s kitchen.") : undefined,
      checkQuestion:
        diagnosis.language === "hi"
          ? "पौधा मिट्टी से मुख्य रूप से क्या लेता है?"
          : "What does a plant mainly take from soil?",
      citation,
    };
  }

  if (diagnosis.misconceptionId === "chlorophyll_is_food") {
    return {
      misconceptionMessage:
        diagnosis.language === "hi"
          ? "क्लोरोफिल और भोजन एक ही चीज़ नहीं हैं।"
          : "Chlorophyll and food are not the same thing.",
      explanationSteps:
        diagnosis.language === "hi"
          ? [
              "क्लोरोफिल पत्तियों में पाया जाने वाला हरा पदार्थ है।",
              "यह प्रकाश को अवशोषित करने में मदद करता है।",
              "प्रकाश संश्लेषण में पौधा भोजन बनाता है।",
            ]
          : [
              "Chlorophyll is the green substance found in leaves.",
              "It helps absorb light.",
              "The plant makes food during photosynthesis.",
            ],
      checkQuestion:
        diagnosis.language === "hi"
          ? "क्लोरोफिल का मुख्य काम क्या है?"
          : "What is the main role of chlorophyll?",
      citation,
    };
  }

  return {
    misconceptionMessage:
      diagnosis.language === "hi"
        ? "पौधे रात में ही श्वसन नहीं करते।"
        : "Plants do not respire only at night.",
    explanationSteps:
      diagnosis.language === "hi"
        ? [
            "पौधे श्वसन लगातार करते हैं।",
            "प्रकाश में प्रकाश संश्लेषण भी होता है।",
            "इसलिए श्वसन और प्रकाश संश्लेषण को एक ही प्रक्रिया नहीं समझना चाहिए।",
          ]
        : [
            "Plants respire all the time.",
            "Photosynthesis also happens when there is light.",
            "So respiration and photosynthesis are different processes.",
          ],
    checkQuestion:
      diagnosis.language === "hi"
        ? "क्या पौधे केवल रात में श्वसन करते हैं?"
        : "Do plants respire only at night?",
    citation,
  };
}

export function demoPractice(diagnosis: DiagnosisResponse): PracticeResponse {
  const citation = chunkFor(diagnosis.conceptId);
  const hi = diagnosis.language === "hi";

  if (diagnosis.misconceptionId === "plants_eat_soil") {
    return {
      questions: [
        {
          id: "practice-1",
          type: "recognition",
          question: hi ? "पौधा मिट्टी से क्या लेता है?" : "What does a plant take from soil?",
          options: hi ? ["पानी और खनिज", "तैयार भोजन", "सूर्य का प्रकाश"] : ["Water and minerals", "Ready-made food", "Sunlight"],
          answer: hi ? "पानी और खनिज" : "Water and minerals",
          explanation: hi ? "मिट्टी पानी और खनिज देती है; पौधा अपना भोजन स्वयं बनाता है।" : "Soil provides water and minerals; the plant makes its own food.",
          citation,
        },
        {
          id: "practice-2",
          type: "contrast",
          question: hi ? "इनमें से कौन-सा कथन सही है?" : "Which statement is correct?",
          options: hi ? ["पौधे मिट्टी को भोजन की तरह खाते हैं", "पौधे मिट्टी से पानी/खनिज लेते हैं और भोजन बनाते हैं", "पौधे केवल पानी से भोजन बनाते हैं"] : ["Plants eat soil as food", "Plants take water/minerals from soil and make food", "Plants make food from water alone"],
          answer: hi ? "पौधे मिट्टी से पानी/खनिज लेते हैं और भोजन बनाते हैं" : "Plants take water/minerals from soil and make food",
          explanation: hi ? "भोजन बनाने की प्रक्रिया प्रकाश संश्लेषण है।" : "The food-making process is photosynthesis.",
          citation,
        },
        {
          id: "practice-3",
          type: "application",
          question: hi ? "अगर मिट्टी में पानी और खनिज हों, लेकिन प्रकाश और कार्बन डाइऑक्साइड उपलब्ध न हों, तो क्या पौधा सामान्य रूप से प्रकाश संश्लेषण कर पाएगा?" : "If soil has water and minerals but light and carbon dioxide are unavailable, can the plant normally carry out photosynthesis?",
          answer: hi ? "नहीं" : "No",
          explanation: hi ? "प्रकाश संश्लेषण के लिए पानी, कार्बन डाइऑक्साइड और प्रकाश की आवश्यकता होती है।" : "Photosynthesis requires water, carbon dioxide and light.",
          citation,
        },
      ],
    };
  }

  if (diagnosis.misconceptionId === "chlorophyll_is_food") {
    return {
      questions: [
        {
          id: "practice-1",
          type: "recognition",
          question: hi ? "क्लोरोफिल क्या करता है?" : "What does chlorophyll do?",
          options: hi ? ["प्रकाश अवशोषित करने में मदद करता है", "मिट्टी बनाता है", "भोजन की तरह खाया जाता है"] : ["Helps absorb light", "Makes soil", "Is eaten as food"],
          answer: hi ? "प्रकाश अवशोषित करने में मदद करता है" : "Helps absorb light",
          explanation: hi ? "क्लोरोफिल प्रकाश को अवशोषित करने में मदद करता है।" : "Chlorophyll helps absorb light.",
          citation,
        },
        {
          id: "practice-2",
          type: "contrast",
          question: hi ? "भोजन और क्लोरोफिल में क्या अंतर है?" : "What is the difference between food and chlorophyll?",
          answer: hi ? "क्लोरोफिल प्रकाश अवशोषित करने में मदद करता है; भोजन प्रकाश संश्लेषण में बनता है।" : "Chlorophyll helps absorb light; food is made during photosynthesis.",
          explanation: hi ? "दोनों को एक ही चीज़ नहीं समझना चाहिए।" : "They should not be treated as the same thing.",
          citation,
        },
        {
          id: "practice-3",
          type: "application",
          question: hi ? "यदि किसी पत्ती में क्लोरोफिल न हो, तो प्रकाश संश्लेषण पर क्या प्रभाव पड़ सकता है?" : "What may happen to photosynthesis if a leaf lacks chlorophyll?",
          answer: hi ? "प्रकाश अवशोषण की क्षमता प्रभावित होगी।" : "Its ability to absorb light will be affected.",
          explanation: hi ? "क्लोरोफिल प्रकाश अवशोषण में महत्वपूर्ण भूमिका निभाता है।" : "Chlorophyll plays an important role in absorbing light.",
          citation,
        },
      ],
    };
  }

  return {
    questions: [
      {
        id: "practice-1",
        type: "recognition",
        question: hi ? "पौधे श्वसन कब करते हैं?" : "When do plants respire?",
        answer: hi ? "लगातार" : "All the time",
        explanation: hi ? "पौधे लगातार श्वसन करते हैं।" : "Plants respire all the time.",
        citation,
      },
      {
        id: "practice-2",
        type: "contrast",
        question: hi ? "श्वसन और प्रकाश संश्लेषण क्या एक ही प्रक्रिया हैं?" : "Are respiration and photosynthesis the same process?",
        answer: hi ? "नहीं" : "No",
        explanation: hi ? "दोनों अलग प्रक्रियाएँ हैं।" : "They are different processes.",
        citation,
      },
      {
        id: "practice-3",
        type: "application",
        question: hi ? "क्या प्रकाश में पौधे श्वसन कर सकते हैं?" : "Can plants respire in light?",
        answer: hi ? "हाँ" : "Yes",
        explanation: hi ? "पौधे श्वसन लगातार करते हैं।" : "Plants respire continuously.",
        citation,
      },
    ],
  };
}
