import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },

    streak: { type: Number, default: 0 },
    stars: { type: Number, default: 0 },
    xp: { type: Number, default: 0 },

    completedLessonIds: { type: [String], default: [] },

    lastActiveDate: { type: String, default: null },
  },
  { timestamps: true }
);

export type UserDoc = InferSchemaType<typeof userSchema> & { _id: mongoose.Types.ObjectId };

export default mongoose.models.User || mongoose.model('User', userSchema);
