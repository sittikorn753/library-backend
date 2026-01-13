import { Request, Response } from 'express';
import Book from '../models/Book';
import { count } from 'console';

export const getAllBooks = async (req: Request, res: Response) => {
  try {
    const books = await Book.find().sort({ createdAt: -1});
    res.status(200).json({
      success: true,
      count: books.length,
      data: books,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการดึงข้อมูลหนังสือ',
      error: error.message,
    });
  }
};

// @desc    ดึงหนังสือตาม ID
// @route   GET /api/books/:id
// @access  Public
export const getBookById = async (req: Request, res: Response) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: `ไม่พบหนังสือที่มี ID: ${req.params.id}`,
      });
    }
    res.status(200).json({
      success: true,
      data: book,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการดึงข้อมูลหนังสือ',
      error: error.message,
    });
  }
};

// @desc    สร้างหนังสือใหม่
// @route   POST /api/books
// @access  Public
export const createBook = async (req: Request, res: Response) => {
  try {
    const { title, author, description, pages } = req.body;
    // ตรวจสอบข้อมูล
    if (!title || !author) {
      return res.status(400).json({
        success: false,
        message: 'กรุณากรอกชื่อหนังสือและชื่อผู้แต่ง',
      });
    }
    // สร้างหนังสือใหม่
    const book = await Book.create({
      title,
      author,
      description: description || '',
      pages: pages || 0,
    });
    res.status(201).json({
      success: true,
      message: 'เพิ่มหนังสือสำเร็จ',
      data: book,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการสร้างหนังสือ',
      error: error.message,
    });
  }
};

// @desc    แก้ไขหนังสือ
// @route   PUT /api/books/:id
// @access  Public
export const updateBook = async (req: Request, res: Response) => {
  try {
    const book = await Book.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true, // คืนค่าข้อมูลที่อัปเดตแล้ว
        runValidators: true, // ตรวจสอบข้อมูลตาม Schema
      }
    );
    if (!book) {
      return res.status(404).json({
        success: false,
        message: `ไม่พบหนังสือที่มี ID: ${req.params.id}`,
      });
    }
    res.status(200).json({
      success: true,
      message: 'แก้ไขหนังสือสำเร็จ',
      data: book,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการแก้ไขหนังสือ',
      error: error.message,
    });
  }
};

// @desc    ลบหนังสือ
// @route   DELETE /api/books/:id
// @access  Public
export const deleteBook = async (req: Request, res: Response) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: `ไม่พบหนังสือที่มี ID: ${req.params.id}`,
      });
    }
    res.status(200).json({
      success: true,
      message: 'ลบหนังสือสำเร็จ',
      data: book,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการลบหนังสือ',
      error: error.message,
    });
  }
};