import { dbConnect } from '@/lib/db';
import Unit from '@/models/Unit';
import Lesson from '@/models/Lesson';

export type LessonDTO = {
  id: string;
  title: string;
  topic: string;
  description: string;
  points: string[];
  unitId: string;
  unitTitle: string;
  order: number;
};

export type UnitDTO = {
  id: string;
  title: string;
  order: number;
  lessons: LessonDTO[];
};

export async function getUnitsWithLessons(): Promise<UnitDTO[]> {
  await dbConnect();

  const units = await Unit.find({}).sort({ order: 1 }).lean();
  const lessons = await Lesson.find({}).sort({ unitId: 1, order: 1 }).lean();

  const byUnit = new Map<string, UnitDTO>();

  for (const unit of units) {
    byUnit.set(String(unit._id), {
      id: String(unit._id),
      title: unit.title,
      order: unit.order,
      lessons: [],
    });
  }

  for (const lesson of lessons) {
    const unitId = String(lesson.unitId);
    const unit = byUnit.get(unitId);
    if (!unit) continue;

    unit.lessons.push({
      id: String(lesson._id),
      title: lesson.title,
      topic: lesson.topic,
      description: lesson.description,
      points: Array.isArray(lesson.points) ? lesson.points : [],
      unitId,
      unitTitle: unit.title,
      order: lesson.order,
    });
  }

  return Array.from(byUnit.values()).sort((a, b) => a.order - b.order);
}

export async function getLessonById(lessonId: string): Promise<LessonDTO | null> {
  await dbConnect();

  const lesson = await Lesson.findById(lessonId).lean();
  if (!lesson) return null;

  const unit = await Unit.findById(lesson.unitId).lean();
  if (!unit) return null;

  return {
    id: String(lesson._id),
    title: lesson.title,
    topic: lesson.topic,
    description: lesson.description,
    points: Array.isArray(lesson.points) ? lesson.points : [],
    unitId: String(unit._id),
    unitTitle: unit.title,
    order: lesson.order,
  };
}
