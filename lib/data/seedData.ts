import type { Concept, Student } from "@/lib/types/backend";

export const demoClass = {
  id: "class-8b",
  name: "Class 8-B",
  grade: 8,
  subject: "Science",
  chapter: "Photosynthesis",
};

export const concepts: Concept[] = [
  { id: "photosynthesis.matter_inputs", label: "Inputs for photosynthesis", chapter: "Photosynthesis", displayOrder: 1 },
  { id: "photosynthesis.respiration", label: "Plant respiration", chapter: "Photosynthesis", displayOrder: 2 },
  { id: "photosynthesis.chlorophyll", label: "Role of chlorophyll", chapter: "Photosynthesis", displayOrder: 3 },
];

const names = [
  "Asha Sharma", "Ravi Kumar", "Meena Verma", "Arjun Singh", "Ishita Gupta",
  "Kabir Jain", "Ananya Mehta", "Rahul Yadav", "Priya Joshi", "Aditya Rao",
  "Neha Sharma", "Vivek Gupta", "Simran Kaur", "Rohan Singh", "Pooja Verma",
  "Manav Jain", "Diya Shah", "Kunal Mehta", "Sanya Joshi", "Aman Kumar",
  "Riya Singh", "Nikhil Sharma", "Tanya Gupta", "Dev Verma", "Ankit Rao",
  "Kavya Jain", "Harsh Yadav", "Mahi Singh", "Yash Mehta", "Sara Khan",
];

export const students: Student[] = names.map((name, index) => ({
  id: `student-${String(index + 1).padStart(2, "0")}`,
  name,
  initials: name.split(" ").map((part) => part[0]).join("").slice(0, 2),
  languagePreference: index % 3 === 0 ? "hi" : "en",
  grade: 8,
  classId: demoClass.id,
}));

export const outbreakStudentIds = students.slice(0, 4).map((student) => student.id);
