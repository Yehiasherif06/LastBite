const jwt = require('jsonwebtoken');

// Checks the token sent by the frontend before letting the request continue
const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // The frontend sends: Authorization: Bearer <token>
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not logged in' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: decoded.id, role: decoded.role };
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

// Only lets shop owners through. Use it after protect.
const ownerOnly = (req, res, next) => {
  if (req.user.role !== 'owner') {
    return res.status(403).json({ message: 'Only shop owners can do this' });
  }
  next();
};

module.exports = { protect, ownerOnly };