import bcrypt from 'bcryptjs';
import { User, JourneyState, StudentProfile, DiscoverProfile } from '../models/schemas.js';
import { generateToken } from '../middleware/auth.js';

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide name, email, and password.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists. Please log in.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name: name.trim(),
      email: cleanEmail,
      password: hashedPassword,
      avatar: 'avatar1'
    });

    const userId = user._id ? user._id.toString() : (user.id || String(Date.now()));

    // Idempotent journey state initialization
    await JourneyState.findOneAndUpdate(
      { userId },
      {
        $set: {
          currentStage: 'profile',
          completedStages: [],
          learningEnrolled: null,
          selectedCareerId: 'web-developer',
          updatedAt: new Date()
        }
      },
      { upsert: true, new: true }
    );

    const token = generateToken(userId);

    return res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      token,
      user: { id: userId, name: user.name, email: user.email, avatar: user.avatar },
      journey: { currentStage: 'profile', completedStages: [] }
    });
  } catch (error) {
    console.error('Registration Error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists. Please log in.' });
    }
    return res.status(500).json({ success: false, message: 'Registration failed: ' + error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const userId = user._id ? user._id.toString() : user.id;

    // Retrieve or initialize saved journey
    let journey = await JourneyState.findOne({ userId });
    if (!journey) {
      journey = await JourneyState.findOneAndUpdate(
        { userId },
        {
          $set: {
            currentStage: 'profile',
            completedStages: [],
            learningEnrolled: null,
            selectedCareerId: 'web-developer',
            updatedAt: new Date()
          }
        },
        { upsert: true, new: true }
      );
    }

    const token = generateToken(userId);

    return res.json({
      success: true,
      message: 'Welcome back!',
      token,
      user: { id: userId, name: user.name, email: user.email, avatar: user.avatar },
      journey: {
        currentStage: journey.currentStage,
        completedStages: journey.completedStages,
        learningEnrolled: journey.learningEnrolled,
        selectedCareerId: journey.selectedCareerId
      }
    });
  } catch (error) {
    console.error('Login Error:', error);
    return res.status(500).json({ success: false, message: 'Login failed: ' + error.message });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    const journey = await JourneyState.findOne({ userId: req.userId });
    const profile = await StudentProfile.findOne({ userId: req.userId });

    return res.json({
      success: true,
      user: { id: req.userId, name: user.name, email: user.email, avatar: user.avatar },
      journey: journey || { currentStage: 'profile', completedStages: [] },
      profile
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const forgotPassword = async (req, res) => {
  const { email } = req.body;
  return res.json({
    success: true,
    message: `If an account exists for ${email}, a password reset link has been dispatched.`
  });
};
