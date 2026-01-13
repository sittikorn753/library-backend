import mongoose, { Document, Schema } from 'mongoose';

// Interface สำหรับ TypeScript
export interface IReservation extends Document {
  bookId: mongoose.Types.ObjectId;
  userName: string;
  userEmail: string;
  phoneNumber: string;
  reservationDate: Date;
  status: 'active' | 'cancelled' | 'completed';
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ReservationSchema: Schema = new Schema(
  {
    bookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: [true, 'กรุณาระบุหนังสือที่ต้องการจอง'],
    },
    userName: {
      type: String,
      required: [true, 'กรุณากรอกชื่อผู้จอง'],
      trim: true,
      maxlength: [100, 'ชื่อยาวเกินไป'],
    },
    userEmail: {
      type: String,
      required: [true, 'กรุณากรอกอีเมล'],
      trim: true,
      lowercase: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'รูปแบบอีเมลไม่ถูกต้อง',
      ],
    },
    phoneNumber: {
      type: String,
      required: [true, 'กรุณากรอกเบอร์โทรศัพท์'],
      trim: true,
      match: [/^[0-9]{10}$/, 'เบอร์โทรศัพท์ต้องเป็นตัวเลข 10 หลัก'],
    },
    reservationDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['active', 'cancelled', 'completed'],
      default: 'active',
    },
    notes: {
      type: String,
      maxlength: [500, 'หมายเหตุยาวเกินไป'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IReservation>('Reservation', ReservationSchema);