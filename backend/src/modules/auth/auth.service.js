import bcrypt from 'bcrypt';
import { User } from './auth.model.js';
import { ApiError } from '../../utils/ApiError.js';
import { signAuthToken } from '../../utils/jwt.js';

const SALT_ROUNDS = 10;

export async function signupUser({ username, email, password }) {
  const existingEmail = await User.findOne({ email });
  if (existingEmail) {
    throw new ApiError(409, 'An account with that email already exists.');
  }

  const existingUsername = await User.findOne({ username });
  if (existingUsername) {
    throw new ApiError(409, 'That username is already taken.');
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await User.create({
    username,
    email,
    passwordHash,
    lastSeenAt: new Date(),
  });

  const token = signAuthToken({
    sub: user._id.toString(),
    username: user.username,
    tokenVersion: user.tokenVersion,
  });

  return {
    token,
    user: user.toSafeJSON(),
  };
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');

  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  user.lastSeenAt = new Date();
  await user.save();

  const token = signAuthToken({
    sub: user._id.toString(),
    username: user.username,
    tokenVersion: user.tokenVersion,
  });

  return {
    token,
    user: user.toSafeJSON(),
  };
}
