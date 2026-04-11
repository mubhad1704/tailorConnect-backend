const User = require("../models/userModel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

exports.userRegister = async (req, res) => {
  console.log("Inside Register Function");

  try {
    const {
      username,
      email,
      phoneNumber,
      password,
      confirmPassword,
      role,
      city,
      state,
      country,
    } = req.body;

    if (
      !username ||
      !email ||
      !password ||
      !city ||
      !state ||
      !country ||
      !phoneNumber
    ) {
      return res.status(400).json("All required fields must be filled");
    }

    if (confirmPassword && password !== confirmPassword) {
      return res.status(400).json("Passwords do not match");
    }

    const existingUser = await User.findOne({
      $or: [{ email }, { phoneNumber }],
    });

    if (existingUser) {
      return res.status(409).json("Email or phone number already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      username,
      email,
      phoneNumber,
      password: hashedPassword,
      role: role || "customer",
      location: { city, state, country },
      isApproved: role === "customer",
    });

    await newUser.save();

    let response;

    if (newUser.role === "customer") {
      response = {
        message: "Register Success",
        user: {
          _id: newUser._id,
          username: newUser.username,
          email: newUser.email,
          role: newUser.role,
        },
      };
    } else {
      response = {
        message: "Registration submitted. Await admin approval",
      };
    }

    res.status(200).json(response);
  } catch (err) {
    console.error(err);
    res.status(500).json("Server Error");
  }
};

exports.userLogin = async (req, res) => {
  console.log("Inside Login Function");
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json("Email and password are required");
    }

    const existingUser = await User.findOne({ email });

    if (!existingUser) {
      return res.status(404).json("User not found");
    }

    if (!existingUser.isApproved) {
      return res.status(403).json({
        message: "Your account is pending admin approval",
        user: { id: existingUser._id },
      });
    }

    const isPasswordMatch = await bcrypt.compare(
      password,
      existingUser.password,
    );
    if (!isPasswordMatch) {
      return res.status(401).json("Password Mismatch");
    }

    const token = jwt.sign(
      {
        userMail: existingUser.email,
        role: existingUser.role,
      },
      process.env.jwtKey,
    );

    res.status(200).json({
      message: "Login Success",
      existingUser,
      token,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json("Server Error");
  }
};

exports.googleLogin = async (req, res) => {
  console.log("Inside Google Login");
  const { username, email, password, profile } = req.body;
  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      const token = jwt.sign(
        { userMail: existingUser.email, role: existingUser.role },
        process.env.jwtKey,
      );
      console.log(token);
      res.status(200).json({ message: "Login Success", existingUser, token });
    } else {
      const newUser = new User({ username, email, password, profile });
      await newUser.save();
      const token = jwt.sign(
        { userMail: newUser.email, role: newUser.role },
        process.env.jwtKey,
      );
      console.log(token);

      res
        .status(200)
        .json({ message: "Login Success", existingUser: newUser, token });
    }
  } catch (err) {
    res.status(500).json(err);
  }
};

exports.getAllCustomer = async (req, res) => {
  console.log("Inside get all users");

  try {
    const allCustomer = await User.find({ role: "customer" });
    res.status(200).json(allCustomer);
  } catch (err) {
    res.status(500).json("Err" + err);
  }
};
exports.getAllTailors = async (req, res) => {
  console.log("Inside get all users");

  try {
    const allTailor = await User.find({ role: "tailor" });
    res.status(200).json(allTailor);
  } catch (err) {
    res.status(500).json("Err" + err);
  }
};
exports.getAllShops = async (req, res) => {
  console.log("Inside get all users");

  try {
    const allShop = await User.find({ role: "shop" });
    res.status(200).json(allShop);
  } catch (err) {
    res.status(500).json("Err" + err);
  }
};

// approve user by admin
exports.approveUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findByIdAndUpdate(
      userId,
      { isApproved: true },
      { new: true },
    );

    if (!user) {
      return res.status(404).json("User not found");
    }

    res.status(200).json("User approved successfully");
  } catch (err) {
    res.status(500).json("Server error");
  }
};

// suspend user
exports.suspendUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findByIdAndUpdate(
      userId,
      { isApproved: false },
      { new: true },
    );

    if (!user) {
      return res.status(404).json("User not found");
    }

    res.status(200).json("User has been suspended");
  } catch (err) {
    res.status(500).json("Server error");
  }
};

// get single user
exports.singleUser = async (req, res) => {
  console.log("Inside single user");
  // console.log(req.params);
  try {
    const { id } = req.params;
    // console.log(id);

    const existingUser = await User.findOne({ _id: id });
    if (existingUser) {
      res.status(200).json(existingUser);
    } else {
      res.status(404).json("User not found");
    }
  } catch (err) {
    res.status(500).json("Err" + err);
  }
};

exports.getAllUsers = async (req, res) => {
  console.log("Inside get all users");

  try {
    const allUsers = await User.find({ role: { $ne: "admin" } });
    res.status(200).json(allUsers);
  } catch (err) {
    res.status(500).json("Err" + err);
  }
};

// update user
exports.updateUserProfile = async (req, res) => {
  try {
    console.log("Inside update user");

    // body
    const { username, bio, profile, phoneNumber, location } = req.body;

    // from auth middleware (payload)
    const email = req.payload;

    const role = req.role;

    // profile image (multer)
    const uploadedProfile = req.file ? req.file.filename : profile;

    // build update object
    const updateFields = {};

    if (username) updateFields.username = username;

    if (bio) updateFields.bio = bio;
    if (phoneNumber) updateFields.phoneNumber = phoneNumber;
    if (uploadedProfile) updateFields.profile = uploadedProfile;
    if (role) updateFields.role = role;

    if (location) {
      updateFields.location = {};
      if (location.city) updateFields.location.city = location.city;
      if (location.state) updateFields.location.state = location.state;
    }

    const updatedUser = await User.findOneAndUpdate({ email }, updateFields, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update profile: " + error,
    });
  }
};
