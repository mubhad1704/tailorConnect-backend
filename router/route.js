const express = require("express");
const userController = require("../controllers/userController");
const adminMiddleware = require("../middleware/adminmiddleware");
const customerMiddleware = require("../middleware/customerMiddleware");

const route = express.Router();

route.post("/api/register", userController.userRegister);
route.post("/api/login", userController.userLogin);
route.post("/api/google-login", userController.googleLogin);
route.get("/api/all-tailors", userController.getAllTailors);
route.get("/api/all-shops", userController.getAllShops);

route.put("/api/customer/profile",customerMiddleware, userController.updateUserProfile);

// admin
route.put("/api/approve-user/:userId", adminMiddleware, userController.approveUser);
route.put("/api/suspend-user/:userId", adminMiddleware, userController.suspendUser);
route.get("/api/all-customers", adminMiddleware, userController.getAllCustomer);

route.get("/api/single-user/:id",adminMiddleware, userController.singleUser);
route.get("/api/all-users",adminMiddleware, userController.getAllUsers);


module.exports = route;
