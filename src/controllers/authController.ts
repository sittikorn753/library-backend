import { Request, Response } from 'express';
import User from '../models/User';

// @desc    สมัครสมาชิก
// @route   POST /api/auth/register
// @access  Public
export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password, phone } = req.body;

    // 1. ตรวจสอบข้อมูล
    if (!name || !email || !password || !phone) {
      return res.status(400).json({
        success: false,
        message: 'กรุณากรอกข้อมูลให้ครบถ้วน',
      });
    }

    // 2. ตรวจสอบว่าอีเมลซ้ำหรือไม่
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'อีเมลนี้มีผู้ใช้งานแล้ว',
      });
    }

    // 3. สร้างผู้ใช้ใหม่
    const user = await User.create({
      name,
      email,
      password, // จะถูกเข้ารหัสอัตโนมัติใน pre('save')
      phone,
      role: 'user', // สมัครครั้งแรกเป็น user
    });

    // 4. สร้าง Token
    const token = user.generateToken();

    // 5. ส่งข้อมูลกลับ (ไม่รวมรหัสผ่าน)
    res.status(201).json({
      success: true,
      message: 'สมัครสมาชิกสำเร็จ',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการสมัครสมาชิก',
      error: error.message,
    });
  }
};

// @desc    เข้าสู่ระบบ
// @route   POST /api/auth/login
// @access  Public
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // 1. ตรวจสอบข้อมูล
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'กรุณากรอกอีเมลและรหัสผ่าน',
      });
    }

    // 2. หาผู้ใช้ (เลือก password มาด้วย เพราะมี select: false)
    const user = await User.findOne({ email }).select('+password');
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง',
      });
    }

    // 3. ตรวจสอบสถานะผู้ใช้
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'บัญชีของคุณถูกปิดการใช้งาน',
      });
    }

    // 4. ตรวจสอบรหัสผ่าน
    const isPasswordMatch = await user.comparePassword(password);
    
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง',
      });
    }

    // 5. สร้าง Token
    const token = user.generateToken();

    // 6. ส่งข้อมูลกลับ
    res.status(200).json({
      success: true,
      message: 'เข้าสู่ระบบสำเร็จ',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ',
      error: error.message,
    });
  }
};

// @desc    ดูข้อมูลตัวเอง
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req: Request, res: Response) => {
  try {
    // req.user มาจาก middleware (จะสร้างในขั้นตอนถัดไป)
    const user = await User.findById((req as any).user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบข้อมูลผู้ใช้',
      });
    }

    res.status(200).json({
      success: true,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาด',
      error: error.message,
    });
  }
};

// @desc    อัปเดตข้อมูลตัวเอง
// @route   PUT /api/auth/updateprofile
// @access  Private
export const updateProfile = async (req: Request, res: Response) => {
  try {
    const { name, phone } = req.body;

    const user = await User.findById((req as any).user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบข้อมูลผู้ใช้',
      });
    }

    // อัปเดตข้อมูล
    if (name) user.name = name;
    if (phone) user.phone = phone;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'อัปเดตข้อมูลสำเร็จ',
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาด',
      error: error.message,
    });
  }
};

// @desc    เปลี่ยนรหัสผ่าน
// @route   PUT /api/auth/changepassword
// @access  Private
export const changePassword = async (req: Request, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'กรุณากรอกรหัสผ่านเดิมและรหัสผ่านใหม่',
      });
    }

    // ดึงข้อมูลพร้อมรหัสผ่าน
    const user = await User.findById((req as any).user.id).select('+password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบข้อมูลผู้ใช้',
      });
    }

    // ตรวจสอบรหัสผ่านเดิม
    const isMatch = await user.comparePassword(currentPassword);
    
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'รหัสผ่านเดิมไม่ถูกต้อง',
      });
    }

    // เปลี่ยนรหัสผ่าน
    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'เปลี่ยนรหัสผ่านสำเร็จ',
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาด',
      error: error.message,
    });
  }
};
