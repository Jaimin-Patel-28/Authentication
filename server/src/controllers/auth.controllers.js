import UserModel from "../models/user.model.js";
import bcrypt from "bcryptjs";
import { generateTokens } from "../utils/auth.js";

export const register = async (req, res) => {
  const { name, email, password } = req.body;

  const isRegistered = await UserModel.findOne({ email });

  if (isRegistered) {
    return res.status(400).json({
      message: "User already registered",
      errors: [
        {
          path: "email",
          message: "User already registered",
        },
      ],
    });
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await UserModel.create({
    name,
    email,
    password: hashedPassword,
  });

  const { accessToken, refreshToken } = generateTokens({ userId: user._id });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
  });

  res.status(201).json({
    message: "User registered successfully",
    data: {
      user: {
        name: user.name,
        email: user.email,
      },
    },
    accessToken,
  });
};
