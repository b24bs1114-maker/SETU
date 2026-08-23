import type { ExitTicketRequest, ExitTicketResponse } from "@/lib/types/backend";
import { findMisconception } from "@/lib/data/misconceptionTaxonomy";

export async function generateExitTicket(input: ExitTicketRequest): Promise<ExitTicketResponse> {
  const misconception = findMisconception(input.misconceptionId);
  const hi = input.language === "hi";

  return {
    title: hi ? "कक्षा 8 विज्ञान — त्वरित निकास टिकट" : "Class 8 Science — Exit Ticket",
    misconception: misconception?.studentFriendlyLabel ?? "Target misconception",
    questions: [
      {
        question: hi ? "पौधे मिट्टी से क्या लेते हैं?" : "What do plants take from soil?",
        answer: hi ? "पानी और खनिज" : "Water and minerals",
      },
      {
        question: hi ? "पौधे अपना भोजन कहाँ बनाते हैं?" : "Where do plants make their food?",
        answer: hi ? "मुख्यतः पत्तियों में" : "Mainly in their leaves",
      },
      {
        question: hi ? "प्रकाश संश्लेषण में प्रकाश की क्या भूमिका है?" : "What role does light play in photosynthesis?",
        answer: hi ? "यह प्रकाश संश्लेषण के लिए ऊर्जा प्रदान करता है।" : "It provides energy for photosynthesis.",
      },
    ],
  };
}
