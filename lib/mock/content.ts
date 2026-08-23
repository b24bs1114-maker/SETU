/**
 * SETU — Mock learning content bank (DEMO CONTENT ONLY)
 * ------------------------------------------------------------------------
 * Bilingual (en/hi) explanations, quick checks, and practice questions for each
 * demo concept. This is the content the mock tutor/practice endpoints serve when
 * the app runs without a backend.
 *
 * ⚠ Illustrative demo content. Explanations are simplified for Class 7 and are
 *   grounded in the citation fixtures in data.ts. In production this content is
 *   generated and grounded by the backend — the frontend never authors it.
 *
 * Authoring shape → contract shape: content is stored bilingually here, then the
 * getters below emit single-language, contract-shaped objects (ExplanationStep,
 * QuickCheck, PracticeQuestion) matching the requested `language`.
 */

import type {
  Citation,
  ExplanationStep,
  Language,
  MultipleChoiceItem,
  PracticeQuestion,
  QuickCheck,
} from "@/lib/types";
import { PRACTICE_QUESTION_COUNT } from "@/lib/types";
import { citations, primaryCitationByConcept } from "./data";

/* ----------------------------- authoring types ---------------------------- */

/** A string available in both supported languages. */
interface Bi {
  en: string;
  hi: string;
}
interface BankOption {
  id: string;
  text: Bi;
}
interface BankMCQ {
  id: string;
  prompt: Bi;
  options: BankOption[];
  correctOptionId: string;
  explanation?: Bi;
  citationId?: string;
  targetsMisconceptionId?: string;
}
interface BankStep {
  id: string;
  text: Bi;
  citationId?: string;
}
interface ConceptContent {
  intro: Bi;
  steps: BankStep[];
  quickCheck: BankMCQ;
  /** Exactly three practice questions (SETU spec). */
  practice: [BankMCQ, BankMCQ, BankMCQ];
}

/* ------------------------------- the bank --------------------------------- */

const CONTENT: Record<string, ConceptContent> = {
  /* ===================== Photosynthesis (star path) ===================== */
  "concept-photosynthesis": {
    intro: {
      en: "Great question — let's figure out where a plant's food actually comes from.",
      hi: "बहुत अच्छा प्रश्न — आइए मिलकर समझें कि पौधे का भोजन असल में कहाँ से आता है।",
    },
    steps: [
      {
        id: "s1",
        text: {
          en: "A plant does not take ready-made food from the soil. From the soil it mainly draws water and minerals.",
          hi: "पौधा मिट्टी से बना-बनाया भोजन नहीं लेता। मिट्टी से वह मुख्यतः जल और खनिज लेता है।",
        },
      },
      {
        id: "s2",
        text: {
          en: "The plant makes its own food in its green leaves.",
          hi: "पौधा अपना भोजन अपनी हरी पत्तियों में स्वयं बनाता है।",
        },
      },
      {
        id: "s3",
        text: {
          en: "The leaves use sunlight, carbon dioxide from the air, and water to make food. The green colour — chlorophyll — captures the sunlight.",
          hi: "पत्तियाँ सूर्य के प्रकाश, हवा की कार्बन डाइऑक्साइड और जल से भोजन बनाती हैं। हरा रंग — पर्णहरित — सूर्य के प्रकाश को ग्रहण करता है।",
        },
        citationId: "cite-photosynthesis",
      },
      {
        id: "s4",
        text: {
          en: "This food-making process is called photosynthesis.",
          hi: "भोजन बनाने की इस प्रक्रिया को प्रकाश संश्लेषण कहते हैं।",
        },
      },
    ],
    quickCheck: {
      id: "qc-photo",
      prompt: {
        en: "Where does a green plant mainly get the food it uses to grow?",
        hi: "हरा पौधा जिस भोजन से बढ़ता है, वह मुख्यतः कहाँ से पाता है?",
      },
      options: [
        { id: "qc-photo-a", text: { en: "Ready-made from the soil", hi: "मिट्टी से बना-बनाया" } },
        { id: "qc-photo-b", text: { en: "It makes its own food in its leaves", hi: "यह अपनी पत्तियों में स्वयं भोजन बनाता है" } },
        { id: "qc-photo-c", text: { en: "From water alone", hi: "केवल जल से" } },
      ],
      correctOptionId: "qc-photo-b",
      explanation: {
        en: "Right — plants make their own food in their leaves using sunlight, water and carbon dioxide.",
        hi: "सही — पौधे सूर्य के प्रकाश, जल और कार्बन डाइऑक्साइड से अपनी पत्तियों में स्वयं भोजन बनाते हैं।",
      },
      citationId: "cite-photosynthesis",
      targetsMisconceptionId: "misc-food-from-soil",
    },
    practice: [
      {
        id: "p-photo-1",
        prompt: { en: "What does a plant mainly take from the soil?", hi: "पौधा मिट्टी से मुख्यतः क्या लेता है?" },
        options: [
          { id: "p-photo-1-a", text: { en: "Water and minerals", hi: "जल और खनिज" } },
          { id: "p-photo-1-b", text: { en: "Ready-made food", hi: "बना-बनाया भोजन" } },
          { id: "p-photo-1-c", text: { en: "Sunlight", hi: "सूर्य का प्रकाश" } },
        ],
        correctOptionId: "p-photo-1-a",
        explanation: { en: "The soil provides water and minerals — not ready-made food.", hi: "मिट्टी जल और खनिज देती है — बना-बनाया भोजन नहीं।" },
        targetsMisconceptionId: "misc-food-from-soil",
      },
      {
        id: "p-photo-2",
        prompt: { en: "Which part of the plant makes most of its food?", hi: "पौधे का कौन-सा भाग उसका अधिकांश भोजन बनाता है?" },
        options: [
          { id: "p-photo-2-a", text: { en: "The roots", hi: "जड़ें" } },
          { id: "p-photo-2-b", text: { en: "The green leaves", hi: "हरी पत्तियाँ" } },
          { id: "p-photo-2-c", text: { en: "The stem", hi: "तना" } },
        ],
        correctOptionId: "p-photo-2-b",
        explanation: { en: "Food is made in the green leaves, where chlorophyll captures sunlight.", hi: "भोजन हरी पत्तियों में बनता है, जहाँ पर्णहरित सूर्य के प्रकाश को ग्रहण करता है।" },
        citationId: "cite-photosynthesis",
      },
      {
        id: "p-photo-3",
        prompt: { en: "Photosynthesis needs sunlight, water and what else?", hi: "प्रकाश संश्लेषण के लिए सूर्य का प्रकाश, जल और किसकी आवश्यकता होती है?" },
        options: [
          { id: "p-photo-3-a", text: { en: "Carbon dioxide", hi: "कार्बन डाइऑक्साइड" } },
          { id: "p-photo-3-b", text: { en: "Ready-made food from soil", hi: "मिट्टी से बना-बनाया भोजन" } },
          { id: "p-photo-3-c", text: { en: "Oxygen only", hi: "केवल ऑक्सीजन" } },
        ],
        correctOptionId: "p-photo-3-a",
        explanation: { en: "Plants take in carbon dioxide from the air to make food.", hi: "पौधे भोजन बनाने के लिए हवा से कार्बन डाइऑक्साइड लेते हैं।" },
      },
    ],
  },

  /* ========================= Chlorophyll & light ======================== */
  "concept-chlorophyll": {
    intro: {
      en: "Let's look at what the green colour in leaves actually does.",
      hi: "आइए देखें कि पत्तियों का हरा रंग असल में क्या काम करता है।",
    },
    steps: [
      {
        id: "s1",
        text: { en: "The green colour of a leaf comes from a pigment called chlorophyll.", hi: "पत्ती का हरा रंग पर्णहरित नामक वर्णक से आता है।" },
      },
      {
        id: "s2",
        text: { en: "Chlorophyll is not the food itself — its job is to capture the energy of sunlight.", hi: "पर्णहरित स्वयं भोजन नहीं है — इसका काम सूर्य के प्रकाश की ऊर्जा को ग्रहण करना है।" },
        citationId: "cite-chlorophyll",
      },
      {
        id: "s3",
        text: { en: "The leaf then uses that captured light energy to make food from water and carbon dioxide.", hi: "फिर पत्ती उस ग्रहण की गई प्रकाश ऊर्जा से जल और कार्बन डाइऑक्साइड से भोजन बनाती है।" },
      },
    ],
    quickCheck: {
      id: "qc-chloro",
      prompt: { en: "What is the main job of chlorophyll?", hi: "पर्णहरित का मुख्य काम क्या है?" },
      options: [
        { id: "qc-chloro-a", text: { en: "It captures sunlight", hi: "यह सूर्य के प्रकाश को ग्रहण करता है" } },
        { id: "qc-chloro-b", text: { en: "It is the plant's food", hi: "यह पौधे का भोजन है" } },
        { id: "qc-chloro-c", text: { en: "It stores water", hi: "यह जल संग्रह करता है" } },
      ],
      correctOptionId: "qc-chloro-a",
      explanation: { en: "Chlorophyll captures sunlight so the leaf can make food — it is not the food.", hi: "पर्णहरित सूर्य के प्रकाश को ग्रहण करता है ताकि पत्ती भोजन बना सके — यह भोजन नहीं है।" },
      citationId: "cite-chlorophyll",
      targetsMisconceptionId: "misc-green-is-food",
    },
    practice: [
      {
        id: "p-chloro-1",
        prompt: { en: "Chlorophyll gives leaves their…", hi: "पर्णहरित पत्तियों को उनका… देता है" },
        options: [
          { id: "p-chloro-1-a", text: { en: "Green colour", hi: "हरा रंग" } },
          { id: "p-chloro-1-b", text: { en: "Rough surface", hi: "खुरदरी सतह" } },
          { id: "p-chloro-1-c", text: { en: "Sweet taste", hi: "मीठा स्वाद" } },
        ],
        correctOptionId: "p-chloro-1-a",
        explanation: { en: "Chlorophyll is the green pigment in leaves.", hi: "पर्णहरित पत्तियों का हरा वर्णक है।" },
      },
      {
        id: "p-chloro-2",
        prompt: { en: "Chlorophyll helps the plant by capturing…", hi: "पर्णहरित किसे ग्रहण करके पौधे की मदद करता है?" },
        options: [
          { id: "p-chloro-2-a", text: { en: "Sunlight", hi: "सूर्य का प्रकाश" } },
          { id: "p-chloro-2-b", text: { en: "Soil", hi: "मिट्टी" } },
          { id: "p-chloro-2-c", text: { en: "Ready-made food", hi: "बना-बनाया भोजन" } },
        ],
        correctOptionId: "p-chloro-2-a",
        explanation: { en: "It captures the energy in sunlight.", hi: "यह सूर्य के प्रकाश की ऊर्जा को ग्रहण करता है।" },
        citationId: "cite-chlorophyll",
      },
      {
        id: "p-chloro-3",
        prompt: { en: "Is the green colour itself the plant's food?", hi: "क्या हरा रंग स्वयं पौधे का भोजन है?" },
        options: [
          { id: "p-chloro-3-a", text: { en: "No — it helps make food", hi: "नहीं — यह भोजन बनाने में मदद करता है" } },
          { id: "p-chloro-3-b", text: { en: "Yes — the colour is the food", hi: "हाँ — रंग ही भोजन है" } },
          { id: "p-chloro-3-c", text: { en: "Yes — plants eat the colour", hi: "हाँ — पौधे रंग खाते हैं" } },
        ],
        correctOptionId: "p-chloro-3-a",
        explanation: { en: "The colour comes from chlorophyll, which helps make food — it is not the food.", hi: "रंग पर्णहरित से आता है, जो भोजन बनाने में मदद करता है — यह भोजन नहीं है।" },
        targetsMisconceptionId: "misc-green-is-food",
      },
    ],
  },

  /* ======================= Stomata & gas exchange ======================= */
  "concept-stomata": {
    intro: { en: "Let's see how a leaf takes in and gives out gases.", hi: "आइए देखें कि पत्ती गैसों को कैसे अंदर लेती और बाहर छोड़ती है।" },
    steps: [
      { id: "s1", text: { en: "The surface of a leaf has many tiny pores called stomata.", hi: "पत्ती की सतह पर रंध्र नामक अनेक छोटे छिद्र होते हैं।" } },
      { id: "s2", text: { en: "Gases move in and out of the plant through these stomata.", hi: "गैसें इन्हीं रंध्रों से पौधे के अंदर और बाहर आती-जाती हैं।" }, citationId: "cite-stomata" },
      { id: "s3", text: { en: "So a leaf exchanges carbon dioxide and oxygen through stomata — not only through the roots.", hi: "इसलिए पत्ती रंध्रों के माध्यम से कार्बन डाइऑक्साइड और ऑक्सीजन का विनिमय करती है — केवल जड़ों से नहीं।" } },
    ],
    quickCheck: {
      id: "qc-stomata",
      prompt: { en: "How does a leaf mainly exchange gases with the air?", hi: "पत्ती हवा के साथ गैसों का विनिमय मुख्यतः कैसे करती है?" },
      options: [
        { id: "qc-stomata-a", text: { en: "Through tiny pores called stomata", hi: "रंध्र नामक छोटे छिद्रों से" } },
        { id: "qc-stomata-b", text: { en: "Only through the roots", hi: "केवल जड़ों से" } },
        { id: "qc-stomata-c", text: { en: "Through the stem bark", hi: "तने की छाल से" } },
      ],
      correctOptionId: "qc-stomata-a",
      explanation: { en: "Leaves exchange gases through stomata.", hi: "पत्तियाँ रंध्रों के माध्यम से गैसों का विनिमय करती हैं।" },
      citationId: "cite-stomata",
      targetsMisconceptionId: "misc-roots-breathe-air",
    },
    practice: [
      {
        id: "p-stomata-1",
        prompt: { en: "What are the tiny pores on a leaf's surface called?", hi: "पत्ती की सतह के छोटे छिद्रों को क्या कहते हैं?" },
        options: [
          { id: "p-stomata-1-a", text: { en: "Stomata", hi: "रंध्र" } },
          { id: "p-stomata-1-b", text: { en: "Roots", hi: "जड़ें" } },
          { id: "p-stomata-1-c", text: { en: "Veins", hi: "शिराएँ" } },
        ],
        correctOptionId: "p-stomata-1-a",
        explanation: { en: "They are called stomata.", hi: "इन्हें रंध्र कहते हैं।" },
        citationId: "cite-stomata",
      },
      {
        id: "p-stomata-2",
        prompt: { en: "Gases enter and leave the leaf mainly through the…", hi: "गैसें पत्ती में मुख्यतः किसके द्वारा आती-जाती हैं?" },
        options: [
          { id: "p-stomata-2-a", text: { en: "Stomata", hi: "रंध्र" } },
          { id: "p-stomata-2-b", text: { en: "Roots only", hi: "केवल जड़ें" } },
          { id: "p-stomata-2-c", text: { en: "Flowers", hi: "फूल" } },
        ],
        correctOptionId: "p-stomata-2-a",
        explanation: { en: "Through the stomata on the leaf.", hi: "पत्ती के रंध्रों के माध्यम से।" },
        targetsMisconceptionId: "misc-roots-breathe-air",
      },
      {
        id: "p-stomata-3",
        prompt: { en: "True or false: a leaf takes in air only through the roots.", hi: "सही या ग़लत: पत्ती केवल जड़ों से हवा लेती है।" },
        options: [
          { id: "p-stomata-3-a", text: { en: "False", hi: "ग़लत" } },
          { id: "p-stomata-3-b", text: { en: "True", hi: "सही" } },
        ],
        correctOptionId: "p-stomata-3-a",
        explanation: { en: "False — leaves take in gases through their own stomata.", hi: "ग़लत — पत्तियाँ अपने रंध्रों से गैसें लेती हैं।" },
        targetsMisconceptionId: "misc-roots-breathe-air",
      },
    ],
  },

  /* ==================== Raw materials (CO₂ & water) ===================== */
  "concept-raw-materials": {
    intro: { en: "Let's list what a plant needs to make its food.", hi: "आइए सूचीबद्ध करें कि पौधे को भोजन बनाने के लिए किन चीज़ों की आवश्यकता है।" },
    steps: [
      { id: "s1", text: { en: "To make food, a plant needs carbon dioxide, water and sunlight.", hi: "भोजन बनाने के लिए पौधे को कार्बन डाइऑक्साइड, जल और सूर्य के प्रकाश की आवश्यकता होती है।" } },
      { id: "s2", text: { en: "Carbon dioxide comes from the air, and water is taken up from the soil.", hi: "कार्बन डाइऑक्साइड हवा से आती है, और जल मिट्टी से लिया जाता है।" }, citationId: "cite-photosynthesis" },
      { id: "s3", text: { en: "So the soil's role is to provide water and minerals — not ready-made food.", hi: "इसलिए मिट्टी का काम जल और खनिज देना है — बना-बनाया भोजन नहीं।" } },
    ],
    quickCheck: {
      id: "qc-raw",
      prompt: { en: "Which of these does a plant take from the air to make food?", hi: "पौधा भोजन बनाने के लिए हवा से इनमें से क्या लेता है?" },
      options: [
        { id: "qc-raw-a", text: { en: "Carbon dioxide", hi: "कार्बन डाइऑक्साइड" } },
        { id: "qc-raw-b", text: { en: "Ready-made food", hi: "बना-बनाया भोजन" } },
        { id: "qc-raw-c", text: { en: "Minerals", hi: "खनिज" } },
      ],
      correctOptionId: "qc-raw-a",
      explanation: { en: "Carbon dioxide is taken from the air.", hi: "कार्बन डाइऑक्साइड हवा से ली जाती है।" },
      targetsMisconceptionId: "misc-food-from-soil",
    },
    practice: [
      {
        id: "p-raw-1",
        prompt: { en: "Which three things does a plant need to make food?", hi: "पौधे को भोजन बनाने के लिए किन तीन चीज़ों की आवश्यकता है?" },
        options: [
          { id: "p-raw-1-a", text: { en: "Carbon dioxide, water, sunlight", hi: "कार्बन डाइऑक्साइड, जल, सूर्य का प्रकाश" } },
          { id: "p-raw-1-b", text: { en: "Ready-made food, soil, air", hi: "बना-बनाया भोजन, मिट्टी, हवा" } },
          { id: "p-raw-1-c", text: { en: "Only sunlight", hi: "केवल सूर्य का प्रकाश" } },
        ],
        correctOptionId: "p-raw-1-a",
        explanation: { en: "Carbon dioxide, water and sunlight.", hi: "कार्बन डाइऑक्साइड, जल और सूर्य का प्रकाश।" },
      },
      {
        id: "p-raw-2",
        prompt: { en: "Where does the water for food-making come from?", hi: "भोजन बनाने के लिए जल कहाँ से आता है?" },
        options: [
          { id: "p-raw-2-a", text: { en: "The soil", hi: "मिट्टी" } },
          { id: "p-raw-2-b", text: { en: "The air", hi: "हवा" } },
          { id: "p-raw-2-c", text: { en: "Sunlight", hi: "सूर्य का प्रकाश" } },
        ],
        correctOptionId: "p-raw-2-a",
        explanation: { en: "Water is taken up from the soil.", hi: "जल मिट्टी से लिया जाता है।" },
      },
      {
        id: "p-raw-3",
        prompt: { en: "The soil mainly provides the plant with…", hi: "मिट्टी पौधे को मुख्यतः क्या देती है?" },
        options: [
          { id: "p-raw-3-a", text: { en: "Water and minerals", hi: "जल और खनिज" } },
          { id: "p-raw-3-b", text: { en: "Ready-made food", hi: "बना-बनाया भोजन" } },
          { id: "p-raw-3-c", text: { en: "Carbon dioxide", hi: "कार्बन डाइऑक्साइड" } },
        ],
        correctOptionId: "p-raw-3-a",
        explanation: { en: "Water and minerals — not ready-made food.", hi: "जल और खनिज — बना-बनाया भोजन नहीं।" },
        targetsMisconceptionId: "misc-food-from-soil",
      },
    ],
  },

  /* ======================= Autotrophic nutrition ======================= */
  "concept-autotrophs": {
    intro: { en: "Let's name the two ways living things get their food.", hi: "आइए जीवों के भोजन पाने के दो तरीकों के नाम जानें।" },
    steps: [
      { id: "s1", text: { en: "Organisms that make their own food are called autotrophs.", hi: "जो जीव अपना भोजन स्वयं बनाते हैं, उन्हें स्वपोषी कहते हैं।" }, citationId: "cite-modes-of-nutrition" },
      { id: "s2", text: { en: "Green plants are autotrophs — they make food by photosynthesis.", hi: "हरे पौधे स्वपोषी हैं — वे प्रकाश संश्लेषण द्वारा भोजन बनाते हैं।" } },
    ],
    quickCheck: {
      id: "qc-auto",
      prompt: { en: "What do we call organisms that make their own food?", hi: "अपना भोजन स्वयं बनाने वाले जीवों को क्या कहते हैं?" },
      options: [
        { id: "qc-auto-a", text: { en: "Autotrophs", hi: "स्वपोषी" } },
        { id: "qc-auto-b", text: { en: "Heterotrophs", hi: "विषमपोषी" } },
        { id: "qc-auto-c", text: { en: "Minerals", hi: "खनिज" } },
      ],
      correctOptionId: "qc-auto-a",
      explanation: { en: "Autotrophs make their own food.", hi: "स्वपोषी अपना भोजन स्वयं बनाते हैं।" },
      citationId: "cite-modes-of-nutrition",
    },
    practice: [
      {
        id: "p-auto-1",
        prompt: { en: "Green plants are examples of…", hi: "हरे पौधे किसके उदाहरण हैं?" },
        options: [
          { id: "p-auto-1-a", text: { en: "Autotrophs", hi: "स्वपोषी" } },
          { id: "p-auto-1-b", text: { en: "Heterotrophs", hi: "विषमपोषी" } },
          { id: "p-auto-1-c", text: { en: "Minerals", hi: "खनिज" } },
        ],
        correctOptionId: "p-auto-1-a",
        explanation: { en: "Green plants make their own food, so they are autotrophs.", hi: "हरे पौधे अपना भोजन स्वयं बनाते हैं, इसलिए वे स्वपोषी हैं।" },
      },
      {
        id: "p-auto-2",
        prompt: { en: "Autotrophs make their food using…", hi: "स्वपोषी अपना भोजन किसकी सहायता से बनाते हैं?" },
        options: [
          { id: "p-auto-2-a", text: { en: "Photosynthesis", hi: "प्रकाश संश्लेषण" } },
          { id: "p-auto-2-b", text: { en: "Eating other plants", hi: "अन्य पौधों को खाकर" } },
          { id: "p-auto-2-c", text: { en: "Drinking milk", hi: "दूध पीकर" } },
        ],
        correctOptionId: "p-auto-2-a",
        explanation: { en: "They use photosynthesis.", hi: "वे प्रकाश संश्लेषण का उपयोग करते हैं।" },
      },
      {
        id: "p-auto-3",
        prompt: { en: "The word 'auto' in autotroph hints that they feed…", hi: "स्वपोषी में 'स्व' का अर्थ है कि वे भोजन कैसे पाते हैं?" },
        options: [
          { id: "p-auto-3-a", text: { en: "By themselves", hi: "स्वयं" } },
          { id: "p-auto-3-b", text: { en: "From others", hi: "दूसरों से" } },
          { id: "p-auto-3-c", text: { en: "From the shop", hi: "दुकान से" } },
        ],
        correctOptionId: "p-auto-3-a",
        explanation: { en: "'Auto' means self — they make food by themselves.", hi: "'स्व' का अर्थ है स्वयं — वे भोजन स्वयं बनाते हैं।" },
      },
    ],
  },

  /* ====================== Heterotrophic nutrition ======================= */
  "concept-heterotrophs": {
    intro: { en: "Do all living things make their own food? Let's check.", hi: "क्या सभी जीव अपना भोजन स्वयं बनाते हैं? आइए जाँचें।" },
    steps: [
      { id: "s1", text: { en: "Organisms that take food made by others are called heterotrophs.", hi: "जो जीव दूसरों के बनाए भोजन को लेते हैं, उन्हें विषमपोषी कहते हैं।" }, citationId: "cite-modes-of-nutrition" },
      { id: "s2", text: { en: "Animals are heterotrophs. Some plants, like the parasite amarbel (Cuscuta), are heterotrophic too — they take food from other plants.", hi: "जंतु विषमपोषी हैं। कुछ पौधे, जैसे परजीवी अमरबेल, भी विषमपोषी होते हैं — वे अन्य पौधों से भोजन लेते हैं।" } },
    ],
    quickCheck: {
      id: "qc-hetero",
      prompt: { en: "Which of these does NOT make all of its own food?", hi: "इनमें से कौन अपना पूरा भोजन स्वयं नहीं बनाता?" },
      options: [
        { id: "qc-hetero-a", text: { en: "The parasite amarbel (Cuscuta)", hi: "परजीवी अमरबेल" } },
        { id: "qc-hetero-b", text: { en: "A mango tree", hi: "आम का पेड़" } },
        { id: "qc-hetero-c", text: { en: "Grass", hi: "घास" } },
      ],
      correctOptionId: "qc-hetero-a",
      explanation: { en: "Amarbel is a parasite — it takes food from another plant.", hi: "अमरबेल एक परजीवी है — यह दूसरे पौधे से भोजन लेता है।" },
      citationId: "cite-modes-of-nutrition",
      targetsMisconceptionId: "misc-all-plants-autotrophs",
    },
    practice: [
      {
        id: "p-hetero-1",
        prompt: { en: "Organisms that depend on others for food are called…", hi: "भोजन के लिए दूसरों पर निर्भर जीवों को क्या कहते हैं?" },
        options: [
          { id: "p-hetero-1-a", text: { en: "Heterotrophs", hi: "विषमपोषी" } },
          { id: "p-hetero-1-b", text: { en: "Autotrophs", hi: "स्वपोषी" } },
          { id: "p-hetero-1-c", text: { en: "Minerals", hi: "खनिज" } },
        ],
        correctOptionId: "p-hetero-1-a",
        explanation: { en: "They are heterotrophs.", hi: "वे विषमपोषी हैं।" },
        citationId: "cite-modes-of-nutrition",
      },
      {
        id: "p-hetero-2",
        prompt: { en: "Amarbel (Cuscuta) is an example of a…", hi: "अमरबेल किसका उदाहरण है?" },
        options: [
          { id: "p-hetero-2-a", text: { en: "Parasitic plant", hi: "परजीवी पौधा" } },
          { id: "p-hetero-2-b", text: { en: "Plant that makes all its own food", hi: "अपना पूरा भोजन स्वयं बनाने वाला पौधा" } },
          { id: "p-hetero-2-c", text: { en: "Type of animal", hi: "एक प्रकार का जंतु" } },
        ],
        correctOptionId: "p-hetero-2-a",
        explanation: { en: "Amarbel is a parasitic plant that takes food from a host plant.", hi: "अमरबेल एक परजीवी पौधा है जो पोषक पौधे से भोजन लेता है।" },
        targetsMisconceptionId: "misc-all-plants-autotrophs",
      },
      {
        id: "p-hetero-3",
        prompt: { en: "Is it true that every plant makes all of its own food?", hi: "क्या यह सही है कि हर पौधा अपना पूरा भोजन स्वयं बनाता है?" },
        options: [
          { id: "p-hetero-3-a", text: { en: "No — some are parasites", hi: "नहीं — कुछ परजीवी होते हैं" } },
          { id: "p-hetero-3-b", text: { en: "Yes — all plants do", hi: "हाँ — सभी पौधे बनाते हैं" } },
          { id: "p-hetero-3-c", text: { en: "Yes — plants never depend on others", hi: "हाँ — पौधे कभी दूसरों पर निर्भर नहीं होते" } },
        ],
        correctOptionId: "p-hetero-3-a",
        explanation: { en: "Most plants do, but parasites like amarbel do not.", hi: "अधिकांश पौधे बनाते हैं, पर अमरबेल जैसे परजीवी नहीं बनाते।" },
        targetsMisconceptionId: "misc-all-plants-autotrophs",
      },
    ],
  },
};

/* ------------------------------- getters ---------------------------------- */

const pick = (b: Bi, lang: Language): string => (lang === "hi" ? b.hi : b.en);

/** Fallback concept if an unknown id is requested (keeps the loop unbroken). */
const FALLBACK_CONCEPT_ID = "concept-photosynthesis";

function contentFor(conceptId: string): ConceptContent {
  return CONTENT[conceptId] ?? CONTENT[FALLBACK_CONCEPT_ID];
}

function toMCQ(m: BankMCQ, lang: Language): MultipleChoiceItem {
  return {
    id: m.id,
    prompt: pick(m.prompt, lang),
    options: m.options.map((o) => ({ id: o.id, text: pick(o.text, lang) })),
    correctOptionId: m.correctOptionId,
    ...(m.explanation ? { explanation: pick(m.explanation, lang) } : {}),
    ...(m.citationId ? { citationId: m.citationId } : {}),
    ...(m.targetsMisconceptionId ? { targetsMisconceptionId: m.targetsMisconceptionId } : {}),
  };
}

/** Returns the citations referenced by a concept's content (for the tutor response). */
function citationsFor(conceptId: string): Citation[] {
  const id = primaryCitationByConcept[conceptId] ?? primaryCitationByConcept[FALLBACK_CONCEPT_ID];
  const found = citations.find((c) => c.id === id);
  return found ? [found] : [];
}

export interface TutorContent {
  intro: string;
  steps: ExplanationStep[];
  citations: Citation[];
  quickCheck: QuickCheck;
}

export function getTutorContent(conceptId: string, language: Language): TutorContent {
  const c = contentFor(conceptId);
  return {
    intro: pick(c.intro, language),
    steps: c.steps.map((s) => ({
      id: s.id,
      text: pick(s.text, language),
      ...(s.citationId ? { citationId: s.citationId } : {}),
    })),
    citations: citationsFor(conceptId),
    quickCheck: toMCQ(c.quickCheck, language),
  };
}

export function getPracticeQuestions(conceptId: string, language: Language): PracticeQuestion[] {
  const c = contentFor(conceptId);
  const questions = c.practice.map((q) => toMCQ(q, language));
  // Guard the SETU spec at the mock boundary too.
  if (questions.length !== PRACTICE_QUESTION_COUNT) {
    throw new Error(
      `SETU: practice must have exactly ${PRACTICE_QUESTION_COUNT} questions (got ${questions.length} for ${conceptId})`,
    );
  }
  return questions;
}

/** Look up the correct option + explanation for a submitted question (any concept). */
export function findQuestionById(
  questionId: string,
  language: Language,
): { correctOptionId: string; explanation?: string } | null {
  for (const key of Object.keys(CONTENT)) {
    const c = CONTENT[key];
    const all: BankMCQ[] = [c.quickCheck, ...c.practice];
    const hit = all.find((q) => q.id === questionId);
    if (hit) {
      return {
        correctOptionId: hit.correctOptionId,
        ...(hit.explanation ? { explanation: pick(hit.explanation, language) } : {}),
      };
    }
  }
  return null;
}
