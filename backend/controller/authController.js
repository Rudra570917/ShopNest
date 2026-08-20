const User = require("../model/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const sendEmail = require("../utils/sendEmail");

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });
};

const registerUser = async (req, res) => {
  const { name, email, password } = req.body;
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const passRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: "Invalid email format" });
  }

  if (!passRegex.test(password)) {
    return res.status(400).json({ message: "Password must be at least 8 characters, include an uppercase letter, a number, and a special character" });
  }

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Generate a 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry

    const user = await User.create({ 
      name, 
      email, 
      password: hashedPassword,
      otp,
      otpExpiry,
      isVerified: false
    });

    if (user) {
      const otpHtml = `
        <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;border:1px solid #e0e0e0;border-radius:10px;overflow:hidden;">
          <div style="background:#2874f0;padding:24px;text-align:center;">
            <h1 style="color:#fff;margin:0;font-size:24px;">ShopNest</h1>
            <p style="color:rgba(255,255,255,0.9);margin:6px 0 0;font-size:14px;">Email Verification</p>
          </div>
          <div style="padding:32px;">
            <p style="font-size:16px;color:#212121;">Hi <strong>${name}</strong>,</p>
            <p style="color:#555;font-size:14px;line-height:1.6;">Welcome to ShopNest! Please use the OTP below to verify your email address. This code will expire in <strong>10 minutes</strong>.</p>
            <div style="background:#f8f9fa;border-radius:8px;padding:24px;text-align:center;margin:24px 0;border:2px dashed #2874f0;">
              <p style="margin:0;font-size:13px;color:#878787;letter-spacing:1px;text-transform:uppercase;">Your One-Time Password</p>
              <p style="margin:12px 0 0;font-size:42px;font-weight:700;letter-spacing:10px;color:#2874f0;">${otp}</p>
            </div>
            <p style="font-size:13px;color:#878787;">If you did not create a ShopNest account, you can safely ignore this email.</p>
          </div>
          <div style="background:#f8f9fa;padding:16px;text-align:center;">
            <p style="margin:0;font-size:12px;color:#878787;">ShopNest &mdash; Your trusted online store</p>
          </div>
        </div>
      `;

      try {
        await sendEmail({
          email: email,
          subject: "ShopNest - Verify Your Email (OTP)",
          html: otpHtml
        });
      } catch (emailError) {
        console.error("Email send failed:", emailError);
      }

      return res.status(201).json({
        message: "User registered successfully. Please check your email for the OTP to verify your account.",
        email: user.email // Send back email to help frontend identify user
      });
    } else {
      res.status(400).json({ message: "Invalid user data" });
    }
  } catch (error) {
    console.error("Register error:", error.message);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const verifyOtp = async (req, res) => {
  const { email, otp } = req.body;
  try {
    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }
    
    if (!/^\d{6}$/.test(otp)) {
      return res.status(400).json({ message: "OTP must be exactly 6 digits" });
    }

    const user = await User.findOne({ email });
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.isVerified) {
      return res.status(400).json({ message: "User is already verified" });
    }

    if (!user.otp || !user.otpExpiry) {
      return res.status(400).json({ message: "No OTP found. Please register again." });
    }

    if (user.otpExpiry < new Date()) {
      user.otp = undefined;
      user.otpExpiry = undefined;
      await user.save();
      return res.status(400).json({ message: "OTP has expired. Please request a new one." });
    }

    if (user.otp !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    // OTP is valid
    user.isVerified = true;
    user.otp = undefined;
    user.otpExpiry = undefined;
    await user.save();

    // Auto login after verification
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token: generateToken(user._id),
      role: user.role,
      message: "Email verified successfully!"
    });
  } catch (error) {
    console.error("Verify OTP error:", error.message);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const loginUser = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    if (!user.isVerified) {
      return res.status(403).json({ message: "Please verify your email before logging in", unverified: true });
    }

    if (await bcrypt.compare(password, user.password)) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id),
        role: user.role,
        address: user.address,
      });
    } else {
      res.status(400).json({ message: "Invalid email or password" });
    }
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select("-password");
    res.json(users);
  } catch (error) {
    console.error("Get users error:", error.message);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.address = {
      mobile: req.body.mobile || user.address?.mobile,
      street: req.body.street || user.address?.street,
      city: req.body.city || user.address?.city,
      state: req.body.state || user.address?.state,
    };

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      address: updatedUser.address,
      token: generateToken(updatedUser._id)
    });
  } catch (error) {
    console.error("Update profile error:", error.message);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = { registerUser, verifyOtp, loginUser, getUsers, updateUserProfile };