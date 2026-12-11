import User from "../models/user.model.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import jwt from "jsonwebtoken";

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

    // Finding User through decoded token
    const user = await User.findById(decodedToken?._id).select(
      "-password -refreshToken",
    );

    // Error Check: User exists or not
    if (!user) throw new ApiError(401, "Invalid Access Token");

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
