import { Request, Response } from 'express';
import Reservation from '../models/Reservation';
import Book from '../models/Book';

// @desc    สร้างการจองใหม่
// @route   POST /api/reservations
// @access  Public
export const createReservation = async (req: Request, res: Response) => {
  try {
    const { bookId, userName, userEmail, phoneNumber, notes } = req.body;

    // 1. ตรวจสอบว่ากรอกข้อมูลครบหรือไม่
    if (!bookId || !userName || !userEmail || !phoneNumber) {
      return res.status(400).json({
        success: false,
        message: 'กรุณากรอกข้อมูลให้ครบถ้วน',
      });
    }

    // 2. ตรวจสอบว่าหนังสือมีอยู่จริงหรือไม่
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบหนังสือที่ต้องการจอง',
      });
    }

    // 3. ตรวจสอบสถานะหนังสือ
    if (book.status !== 'available') {
      return res.status(400).json({
        success: false,
        message: `ไม่สามารถจองได้ หนังสือมีสถานะ: ${
          book.status === 'reserved' ? 'ถูกจองแล้ว' : 'ถูกยืมแล้ว'
        }`,
      });
    }

    // 4. สร้างการจอง
    const reservation = await Reservation.create({
      bookId,
      userName,
      userEmail,
      phoneNumber,
      notes: notes || '',
    });

    // 5. อัปเดตสถานะหนังสือเป็น reserved
    book.status = 'reserved';
    await book.save();

    // 6. ดึงข้อมูลการจองพร้อมข้อมูลหนังสือ
    const populatedReservation = await Reservation.findById(reservation._id)
      .populate('bookId', 'title author pages');

    res.status(201).json({
      success: true,
      message: 'จองหนังสือสำเร็จ',
      data: populatedReservation,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการจองหนังสือ',
      error: error.message,
    });
  }
};

// @desc    ดึงรายการจองทั้งหมด
// @route   GET /api/reservations
// @access  Public
export const getAllReservations = async (req: Request, res: Response) => {
  try {
    const reservations = await Reservation.find()
      .populate('bookId', 'title author status')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reservations.length,
      data: reservations,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการดึงข้อมูล',
      error: error.message,
    });
  }
};

// @desc    ดึงรายการจองตาม ID
// @route   GET /api/reservations/:id
// @access  Public
export const getReservationById = async (req: Request, res: Response) => {
  try {
    const reservation = await Reservation.findById(req.params.id)
      .populate('bookId', 'title author description pages status');

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบข้อมูลการจองนี้',
      });
    }

    res.status(200).json({
      success: true,
      data: reservation,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาด',
      error: error.message,
    });
  }
};

// @desc    ดึงรายการจองตามอีเมล
// @route   GET /api/reservations/user/:email
// @access  Public
export const getReservationsByEmail = async (req: Request, res: Response) => {
  try {
    const reservations = await Reservation.find({ 
      userEmail: req.params.email 
    })
      .populate('bookId', 'title author status')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reservations.length,
      data: reservations,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาด',
      error: error.message,
    });
  }
};

// @desc    ยกเลิกการจอง
// @route   PUT /api/reservations/:id/cancel
// @access  Public
export const cancelReservation = async (req: Request, res: Response) => {
  try {
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบข้อมูลการจองนี้',
      });
    }

    // ตรวจสอบว่ายกเลิกได้หรือไม่
    if (reservation.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: `ไม่สามารถยกเลิกได้ สถานะปัจจุบัน: ${reservation.status}`,
      });
    }

    // อัปเดตสถานะการจอง
    reservation.status = 'cancelled';
    await reservation.save();

    // คืนสถานะหนังสือเป็น available
    await Book.findByIdAndUpdate(reservation.bookId, {
      status: 'available',
    });

    const updatedReservation = await Reservation.findById(reservation._id)
      .populate('bookId', 'title author status');

    res.status(200).json({
      success: true,
      message: 'ยกเลิกการจองสำเร็จ',
      data: updatedReservation,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาด',
      error: error.message,
    });
  }
};

// @desc    ลบการจอง (Admin)
// @route   DELETE /api/reservations/:id
// @access  Public
export const deleteReservation = async (req: Request, res: Response) => {
  try {
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบข้อมูลการจองนี้',
      });
    }

    // ถ้าการจองยังเป็น active ให้คืนสถานะหนังสือ
    if (reservation.status === 'active') {
      await Book.findByIdAndUpdate(reservation.bookId, {
        status: 'available',
      });
    }

    await Reservation.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'ลบข้อมูลการจองสำเร็จ',
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาด',
      error: error.message,
    });
  }
};
