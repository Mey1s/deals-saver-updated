import mongoose, { Document, Model, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

export type UserRole = 'admin' | 'regular';

export interface IUser {
  _id?: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

interface UserDocument extends Document {
  email: string;
  name: string;
  role: UserRole;
  passwordHash: string;
  /** Incremented to revoke all sessions (password change, "sign out everywhere", removal). */
  sessionVersion: number;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

interface UserModel extends Model<UserDocument> {
  hashPassword(plainPassword: string): Promise<string>;
  findByEmail(email: string): Promise<UserDocument | null>;
}

const UserSchema = new Schema<UserDocument, UserModel>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      enum: ['admin', 'regular'],
      default: 'regular',
      required: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false, // never return by default
    },
    sessionVersion: { type: Number, default: 0 },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

UserSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

UserSchema.statics.hashPassword = async function (plainPassword: string): Promise<string> {
  const saltRounds = 12;
  return bcrypt.hash(plainPassword, saltRounds);
};

UserSchema.statics.findByEmail = function (email: string) {
  return this.findOne({ email: email.toLowerCase().trim() });
};

const UserModel = (mongoose.models.User as UserModel) ||
  mongoose.model<UserDocument, UserModel>('User', UserSchema, 'users');

export default UserModel;
export type { UserDocument, UserModel };


