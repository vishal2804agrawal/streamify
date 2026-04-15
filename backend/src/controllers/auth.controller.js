import bcrypt from "bcryptjs";
import User from "../models/User.js";
import jwt from "jsonwebtoken";
import { upsertStreamUser } from "../lib/stream.js";

export async function signup(req, res) {
  const { fullName, email, password } = req.body;
  try {
    // agar user inme sai kuch bhi nahi bhejta hai
    if (!email || !password || !fullName) {
      return res.status(400).json({ message: "All feilds are required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "All feilds are required" });
    }
    // emaikregex batata hai email must be in this format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    // now check email alredy phele sai hai to nahi
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "Email already exists,please use a differentr one" });
    }
    // yr bhai aviar humne jiss website sai liya hai uss par number dale hue hai to har user ko number daine kai liye ak idx genrate ki hai
    const idx = Math.floor(Math.random() * 100) + 1; // genrate a number b/w 1-100
    const randomAvatar = `https://avatar.iran.liara.run/public/${idx}.png`; // is link mai prefix to fix hai for every image or idx humne provide ki hai kyuki us par khafi saari profiles which have a unique id

    const newUser = await User.create({
      fullName,
      email,
      password,
      profilePic: randomAvatar,
    });
    try {
      // user create kar rahe hai
      // bhai te hum apne stream.js ko user ka data bhejne kai liye function banaya hai
      await upsertStreamUser({
        id: newUser._id.toString(),
        name: newUser.fullName,
        image: newUser.profilePic || "",
      });
      console.log(`Stream user created  for ${newUser.fullName}`);
    } catch (error) {
      console.log("error creating Stream User", error);
    }

    const token = jwt.sign(
      // server token genrate kar raha hai
      { userId: newUser._id }, // Payload
      process.env.JWT_SECRET_KEY, // secret sey for token jisse token fake nahi mana jayega
      {
        expiresIn: "7d",
        // expire in 7  days
      }
    );
    res.cookie("jwt", token, {
      // server client ko token bhej raha hai jiise client next time login jab karega to token hi send karega server ko
      maxAge: 7 * 24 * 60 * 60 * 1000, //format in mili second
      httpOnly: true, // prevent XSS Attack
      sameSite: "strict", // prevent CRSF attacks
      secure: process.env.NODE_ENV === "production", // prevent http request
    });

    return res.status(201).json({ success: true, user: newUser });
  } catch (error) {
    console.log("Error in signup controller", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
export async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "All feilds are required" });
    }

    // idahr User ek Model hai jo MongoDB collection ka represent karta hai.
    //findOne() ek query function hai jo User model par call hota hai.
    //User → database collection object
    //.findOne() → us collection se 1 document dhoondne ka method

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid Email " });

    // This method is created in my userschema check for password is correct or not
    const isPasswordCorrect = await user.matchPassword(password);
    if (!isPasswordCorrect)
      return res.status(401).json({ message: "Invalid  password" });

    // we write this thing why we regenrate token in login function
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET_KEY, {
      expiresIn: "7d",
      // expire in 7  days
    });
    res.cookie("jwt", token, {
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true,
      sameSite: "strict", // prevent CRSF attacks
      secure: process.env.NODE_ENV === "production", // prevent http request
    });

    return res.status(201).json({ success: true, user });
  } catch (error) {
    console.log("Error in login controller", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function logout(req, res) {
  // we use "jwt" because we creat cookie by this name in our login and signup function
  //  jab bhi logout karna ho just clear the cookie
  res.clearCookie("jwt");
  return res
    .status(201)
    .json({ success: true, message: "logout successfully " });
}

export async function onboard(req, res) {
  try {
    const userId = req.user._id;
    const { fullName, bio, nativeLanguage, learningLanguage, location } =
      req.body;

    if (
      !fullName ||
      !bio ||
      !nativeLanguage ||
      !learningLanguage ||
      !location
    ) {
      return res.status(400).json({
        message: "All fields are required ",
        missingField: [
          !fullName && "fullName",
          !bio && "bio",
          !nativeLanguage && "nativeLanguage",
          !learningLanguage && "learningLanguage",
          !location && "location",
        ].filter(Boolean),
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        fullName,
        bio,
        nativeLanguage,
        learningLanguage,
        location,
        isOnboarded: true,
      },
      { new: true }
    );

    if (!updatedUser)
      return res.status(404).json({ message: "User not found" });
    try {
      await upsertStreamUser({
        id: updatedUser._id.toString(),
        name: updatedUser.fullName,
        image: updatedUser.profilePic || "",
      });
      console.log(
        `Stream user updated after onboarding for ${updatedUser.fullName}`
      );
    } catch (streamError) {
      console.log("Error updatinng Stream user during onboarding", streamError);
    }

    res.status(200).json({ success: true, user: updatedUser });
  } catch (error) {
    console.log("Onboarding Error", error);
    res.status(500).json({ message: "Internal Server Error " });
  }
}
