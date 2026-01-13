import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

// @desc ตรวจสอบว่า Login แล้วหรือไม่
export const protect = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    let token;

    // ตรวจสอบ Authorization header
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    // ถ้าไม่มี token
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'กรุณาเข้าสู่ระบบก่อนใช้งาน',
      });
    }

    // ตรวจสอบ token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET as string
    ) as any;

    // ดึงข้อมูลผู้ใช้
    req.user = await User.findById(decoded.id);

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'ไม่พบข้อมูลผู้ใช้',
      });
    }

    // ตรวจสอบสถานะผู้ใช้
    if (!req.user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'บัญชีของคุณถูกปิดการใช้งาน',
      });
    }

    next();
  } catch (error: any) {
    return res.status(401).json({
      success: false,
      message: 'Token ไม่ถูกต้องหรือหมดอายุ',
      error: error.message,
    });
  }
};

// @desc ตรวจสอบสิทธิ์ตาม role
export const authorize = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `คุณไม่มีสิทธิ์ใช้งานฟีเจอร์นี้ (ต้องการสิทธิ์: ${roles.join(', ')})`,
      });
    }
    next();
  };
};
