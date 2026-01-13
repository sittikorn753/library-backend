import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  phone: string;
  role: 'user' | 'admin';
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(enteredPassword: string): Promise<boolean>;
  generateToken(): string;
}

const UserSchema: Schema = new Schema(
  {
    name: { type: String, required: [true, 'กรุณากรอกชื่อ'], trim: true },
    email: { 
        type: String, 
        required: [true, 'กรุณากรอกอีเมล'], 
        unique: true, 
        lowercase: true,
        match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'รูปแบบอีเมลไม่ถูกต้อง']
    },
    password: { 
        type: String, 
        required: [true, 'กรุณากรอกรหัสผ่าน'], 
        minlength: [6, 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'],
        select: false 
    },
    phone: { type: String, required: [true, 'กรุณากรอกเบอร์โทรศัพท์'] },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);


UserSchema.pre<IUser>('save', async function () {
  if (!this.isModified('password')) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

UserSchema.methods.comparePassword = async function (enteredPassword: string): Promise<boolean> {
  return await bcrypt.compare(enteredPassword, this.password);
};
UserSchema.methods.generateToken = function (): string {
  return jwt.sign(
    { id: this._id, role: this.role },
    process.env.JWT_SECRET as string,
    { expiresIn: (process.env.JWT_EXPIRE as any) || '7d' }
  );
};

export default mongoose.model<IUser>('User', UserSchema);