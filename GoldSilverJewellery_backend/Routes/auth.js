import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/userModel.js";
import { OAuth2Client } from "google-auth-library";
import asyncHandler from "../middleware/asyncHandler.js";
import { getJwtSecret } from "../utils/requestHelper.js";

const router = express.Router();
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const MOBILE_REGEX = /^[0-9]{10}$/;

const signAuthToken = (userId) =>
  jwt.sign({ id: userId }, getJwtSecret(), { expiresIn: "7d" });

// Register Route
router.post(
  "/register",
  asyncHandler(async (req, res) => {
    const { username, mobile, password } = req.body;

    if (!username || !mobile || !password) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    if (!MOBILE_REGEX.test(mobile)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit mobile number",
      });
    }

    const existingUser = await User.findOne({ $or: [{ mobile }, { username }] }).lean();
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message:
          existingUser.mobile === mobile
            ? "Mobile number already exists"
            : "Username already taken",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      username,
      mobile,
      password: hashedPassword,
    });

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      token: signAuthToken(newUser._id),
      user: {
        id: newUser._id,
        username: newUser.username,
        mobile: newUser.mobile,
      },
    });
  })
);

// Login Route
router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { mobile, password } = req.body;

    if (!mobile || !password) {
      return res.status(400).json({
        success: false,
        message: "Mobile number and password are required",
      });
    }

    if (!MOBILE_REGEX.test(mobile)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit mobile number",
      });
    }

    const user = await User.findOne({ mobile });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User not found. Please sign up first.",
      });
    }

    if (user.authProvider === "google") {
      return res.status(400).json({
        success: false,
        message: "Please login using Google",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({ success: false, message: "Invalid password" });
    }

    res.status(200).json({
      success: true,
      message: "Login Successful",
      token: signAuthToken(user._id),
      user: {
        id: user._id,
        username: user.username,
        mobile: user.mobile,
      },
    });
  })
);

// Google OAuth Route
router.post("/google", async (req, res) => {
  const { credential } = req.body;
  try {
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const { sub: googleId, name, email, picture } = ticket.getPayload();

    let user = await User.findOne({ $or: [{ googleId }, { email }] });
    if (!user) {
      user = await User.create({
        googleId,
        name,
        email,
        picture,
        authProvider: "google",
      });
    } else if (!user.googleId) {
      user.googleId = googleId;
      user.authProvider = "google";
      user.picture = picture || user.picture;
      await user.save();
    }

    res.json({
      success: true,
      token: signAuthToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        picture: user.picture,
      },
    });
  } catch (error) {
    console.error("Google Auth error:", error);
    res.status(401).json({
      success: false,
      message: "Google Auth Failed",
    });
  }
});

export default router;
