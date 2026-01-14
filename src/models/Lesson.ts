import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const lessonSchema = new Schema(
  {
    unitId: { type: Schema.Types.ObjectId, ref: 'Unit', required: true, index: true },
    title: { type: String, required: true, trim: true },
    topic: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    points: { type: [String], default: [] },
    order: { type: Number, required: true },
  },
  { timestamps: true }
);

export type LessonDoc = InferSchemaType<typeof lessonSchema> & { _id: mongoose.Types.ObjectId };

export default mongoose.models.Lesson || mongoose.model('Lesson', lessonSchema);
