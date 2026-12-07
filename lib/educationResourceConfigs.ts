import type { EducationResourceConfig } from "@/app/ui/components/Admin/Education/EducationResourceManager";
import { config as instruments } from "@/app/dashboard/instruments/config";
import { config as books } from "@/app/dashboard/books/config";
import { config as teacherInstruments } from "@/app/dashboard/teacher-instruments/config";
import { config as bookItems } from "@/app/dashboard/book-items/config";
import { config as classrooms } from "@/app/dashboard/classrooms/config";
import { config as teachingPlans } from "@/app/dashboard/teaching-plans/config";
import { config as lessonAssignments } from "@/app/dashboard/lesson-assignments/config";
import { config as lessonSessions } from "@/app/dashboard/lesson-sessions/config";
import { config as lessonContents } from "@/app/dashboard/lesson-contents/config";
import { config as attendance } from "@/app/dashboard/attendance/config";
import { config as practiceAssignments } from "@/app/dashboard/practice-assignments/config";
import { config as evaluations } from "@/app/dashboard/evaluations/config";
import { config as educationServices } from "@/app/dashboard/education-services/config";

export const educationResourceConfigs: Record<string, EducationResourceConfig> = {
  Instruments: instruments,
  Books: books,
  TeacherInstruments: teacherInstruments,
  BookItems: bookItems,
  Classrooms: classrooms,
  TeachingPlans: teachingPlans,
  LessonAssignments: lessonAssignments,
  LessonSessions: lessonSessions,
  LessonContents: lessonContents,
  Attendances: attendance,
  PracticeAssignments: practiceAssignments,
  Evaluations: evaluations,
  EducationServices: educationServices,
};
