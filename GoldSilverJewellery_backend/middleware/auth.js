import jwt from "jsonwebtoken";
import { getJwtSecret } from "../utils/requestHelper.js";

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "No token provided, authorization denied",
      });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    req.userId = decoded.id;
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Token is invalid or expired",
    });
  }
};

export default authMiddleware;