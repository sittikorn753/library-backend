import mongoose, { Document, Schema } from 'mongoose'; 
 
// Interface สำหรับ TypeScript 
export interface IBook extends Document { 
  title: string; 
  author: string; 
  description?: string; 
  pages?: number; 
  status: 'available' | 'reserved' | 'borrowed'; //  เพิ่มใหม่ 
  createdAt: Date; 
  updatedAt: Date; 
} 
 
const BookSchema: Schema = new Schema( 
  { 
    title: { 
      type: String, 
      required: [true, 'กรุณากรอกชื่อหนังสือ'], 
      trim: true, 
      maxlength: [200, 'ชื่อหนังสือยาวเกินไป (สูงสุด 200 ตัวอักษร)'], 
    }, 
    author: { 
      type: String, 
      required: [true, 'กรุณากรอกชื่อผู้แต่ง'], 
      trim: true, 
      maxlength: [100, 'ชื่อผู้แต่งยาวเกินไป (สูงสุด 100 ตัวอักษร)'], 
    }, 
    description: { 
      type: String, 
      default: '', 
      maxlength: [1000, 'คำอธิบายยาวเกินไป (สูงสุด 1000 ตัวอักษร)'], 
    }, 
    pages: { 
      type: Number, 
      default: 0, 
      min: [0, 'จำนวนหน้าต้องไม่ติดลบ'], 
      max: [10000, 'จำนวนหน้ามากเกินไป'], 
    }, 
    // เพิ่มฟิลด์ใหม่ 
    status: { 
      type: String, 
      enum: ['available', 'reserved', 'borrowed'], 
      default: 'available', 
      required: true, 
    }, 
  }, 
  { 
    timestamps: true, 
  } 
); 
 
export default mongoose.model<IBook>('Book', BookSchema);