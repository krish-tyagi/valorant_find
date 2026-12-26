import { verifyAuthToken } from '../utils/jwt.js';
import { ApiError } from '../utils/ApiError.js';
import { User } from '../modules/auth/auth.model.js';

export async function requireAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const [scheme, token] = authHeader.split(' ');

    if (scheme !== 'Bearer' || !token) {
      return next(new ApiError(401, 'Authentication required.'));
    }

    const decoded = verifyAuthToken(token);
    const user = await User.findById(decoded.sub);

    if (!user || decoded.tokenVersion !== user.tokenVersion) {
      return next(new ApiError(401, 'Account not found or session expired.'));
    }

    req.user = user;
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError' || err.name === 'JsonWebTokenError') {
      return next(new ApiError(401, 'Invalid or expired token.'));
    }
    return next(err);
  }
}
