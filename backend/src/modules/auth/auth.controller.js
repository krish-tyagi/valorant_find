import { loginUser, signupUser } from './auth.service.js';
import { User } from './auth.model.js';
import { ApiError } from '../../utils/ApiError.js';

export async function signup(req, res, next) {
  try {
    const result = await signupUser(req.validated.body);
    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const result = await loginUser(req.validated.body);
    res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res) {
  res.status(200).json({
    success: true,
    data: {
      user: req.user.toSafeJSON(),
    },
  });
}

export async function logout(req, res, next) {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $inc: { tokenVersion: 1 } },
      { new: true }
    );

    if (!user) {
      throw new ApiError(401, 'Account not found or session expired.');
    }

    req.app.get('io')?.in(`user:${user._id}`).disconnectSockets(true);

    res.status(200).json({
      success: true,
      message: 'Logged out successfully.',
    });
  } catch (err) {
    next(err);
  }
}
