import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const unitSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    order: { type: Number, required: true },
  },
  { timestamps: true }
);

export type UnitDoc = InferSchemaType<typeof unitSchema> & { _id: mongoose.Types.ObjectId };

export default mongoose.models.Unit || mongoose.model('Unit', unitSchema);
