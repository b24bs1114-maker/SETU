import type { Misconception } from "@/lib/types/backend";

export const misconceptions: Misconception[] = [
  {
    id: "plants_eat_soil",
    conceptId: "photosynthesis.matter_inputs",
    label: "Plants get their food from soil",
    studentFriendlyLabel: "Plants eat soil to grow",
    explanation:
      "Plants take water and minerals from soil, but make food using carbon dioxide, water and sunlight.",
  },
  {
    id: "plants_only_respire_at_night",
    conceptId: "photosynthesis.respiration",
    label: "Plants only respire at night",
    studentFriendlyLabel: "Plants breathe only at night",
    explanation:
      "Plants respire all the time. Photosynthesis mainly happens when there is light.",
  },
  {
    id: "chlorophyll_is_food",
    conceptId: "photosynthesis.chlorophyll",
    label: "Chlorophyll is plant food",
    studentFriendlyLabel: "Chlorophyll is the food inside a leaf",
    explanation:
      "Chlorophyll helps plants absorb light. It is not food.",
  },
];

export function findMisconception(id?: string) {
  return misconceptions.find((item) => item.id === id);
}
