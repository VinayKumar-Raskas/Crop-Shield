import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'cropshield_super_secret_jwt_key_2026_ai_agri';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email?: string | null;
    phone?: string | null;
    role: string;
    name: string;
  };
}

export function authenticateToken(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    res.status(401).json({
      success: false,
      error: 'Authentication token required',
      code: 'AUTH_TOKEN_MISSING',
    });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as {
      id: string;
      email?: string | null;
      phone?: string | null;
      role: string;
      name: string;
    };
    req.user = decoded;
    next();
  } catch (err) {
    res.status(403).json({
      success: false,
      error: 'Invalid or expired token',
      code: 'AUTH_TOKEN_INVALID',
    });
  }
}

export function requireRole(allowedRoles: string[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Unauthorized' });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: `Access denied. Required roles: ${allowedRoles.join(', ')}`,
        code: 'FORBIDDEN_ROLE',
      });
      return;
    }

    next();
  };
}

export function generateToken(payload: {
  id: string;
  email?: string | null;
  phone?: string | null;
  role: string;
  name: string;
}): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '30d' });
}
