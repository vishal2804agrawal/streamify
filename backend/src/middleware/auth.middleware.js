import jwt from "jsonwebtoken";
import User from "../models/User.js";
import "dotenv/config";

export const protectRoute = async (req, res, next) => {
  try {
    // take token from the body of request(cookie sai token lena
    const token = req.cookies.jwt;
    if (!token) {
      return res
        .status(401)
        .json({ message: "Unauthorized-No token Provided" });
    }
    // verify the token
    const decode = jwt.verify(token, process.env.JWT_SECRET_KEY);

    if (!decode) {
      return res.status(401).json({ message: "Unauthorized-Invalid token" });
    }
    // while sending the data to user for onboarding(creat or update) we do not send the password thats bhy we delete the password
    // database sai user ko nikal rahe hai
    const user = await User.findById(decode.userId).select("-password");

    if (!user) {
      return res.status(401).json({ message: "Unauthorized-User Not Found" });
    }
    // user ko as it is nahi bhejege uski information iskliye uska password selete karke bhejege
    // req ki body mai hum uss user ko daal rahe hai jisko humne database sai nikala hai metthod we use User.findById karke ab jab bhi ye protectroute middleware chalega automatic req ki body mai wo user chala jayega

    req.user = user;

    // here next function called onboard function
    next();
  } catch (error) {
    console.log("Error in protectRoute middleware", error);
    res.status(500).json({ message: "Internal server Error" });
  }
};
