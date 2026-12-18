import User from "../models/user.model.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import {
  getCachedAuthUser,
  setCachedAuthUser,
} from "../services/cache.service.js";

const verifyAccessToken = asyncHandler(async (req, _, next) => {
  try {
    // Getting Access Token from client through cookies or headers
    const accessToken =
      req.cookies?.accessToken ||
      req.headers.authorization?.replace("Bearer ", "");

    // Error Check: Token is there or not
    if (!accessToken) throw new ApiError(401, "Access token not found");

    // Decoding token
    const decodedToken = jwt.verify(
      accessToken,
      process.env.ACCESS_TOKEN_SECRET,
    );

    if (!decodedToken?._id || !mongoose.isValidObjectId(decodedToken._id)) {
      throw new ApiError(401, "Invalid Access Token");
    }

    // Try Redis cache first; keep _id as ObjectId so downstream aggregates match cleanly
    let user = await getCachedAuthUser(decodedToken._id);
    if (user) {
      user._id = new mongoose.Types.ObjectId(user._id);
    } else {
      user = await User.findById(decodedToken._id)
        .select("-password -refreshToken")
        .lean();

      if (!user) throw new ApiError(401, "Invalid Access Token");

      await setCachedAuthUser(user._id, user);
    }

    // Sending user through request
    req.user = user;
    next();
  } catch (error) {
    throw new ApiError(401, "Invalid or expired token");
  }
});

const requireVerified = asyncHandler(async (req, _, next) => {
  if (!req.user?.isVerified) {
    throw new ApiError(403, "Please verify your email address first");
  }
  next();
});

export { requireVerified };
export default verifyAccessToken;
