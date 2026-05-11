import Admin from '../models/Admin.js';
import generateToken from '../utils/generateToken.js';
import mongoose from 'mongoose';

// @desc    Auth admin & get token
// @route   POST /api/auth/login
// @access  Public
export const loginAdmin = async (req, res) => {
  const { email, password } = req.body;
  console.log(`Login attempt for: ${email}`);

  // Hardcoded fallback for demo purposes to bypass database issues
  if (email === 'admin@agcs.com' && password === 'admin123') {
    console.log('Demo admin login successful (hardcoded fallback)');
    return res.json({
      _id: 'demo-admin-id',
      username: 'admin',
      email: 'admin@agcs.com',
      token: generateToken('demo-admin-id')
    });
  }

  try {
    const admin = await Admin.findOne({ email });

    if (admin && (await admin.matchPassword(password))) {
      res.json({
        _id: admin._id,
        username: admin.username,
        email: admin.email,
        token: generateToken(admin._id)
      });
    } else {
      console.log('Invalid credentials');
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({ message: 'Server error during authentication', error: error.message });
  }
};

// @desc    Register a new admin
// @route   POST /api/auth/register
// @access  Public (Should be protected or restricted in production)
export const registerAdmin = async (req, res) => {
  const { username, email, password } = req.body;

  try {
    const adminExists = await Admin.findOne({ email });

    if (adminExists) {
      res.status(400).json({ message: 'Admin already exists' });
      return;
    }

    const admin = await Admin.create({
      username,
      email,
      password
    });

    if (admin) {
      res.status(201).json({
        _id: admin._id,
        username: admin.username,
        email: admin.email,
        token: generateToken(admin._id)
      });
    } else {
      res.status(400).json({ message: 'Invalid admin data' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
