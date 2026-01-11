const express = require("express");
const userController = require("../controllers/userController");
const adminMiddleware = require("../middleware/adminmiddleware")

const route = express.Router();

route.post("/api/register", userController.userRegister);
route.post("/api/login", userController.userLogin);
route.post("/api/google-login", userController.googleLogin);
// admin
route.put("/api/:userId", adminMiddleware, userController.approveUser);
route.get("/api/all-customers", adminMiddleware, userController.getAllCustomer);
route.get("/api/all-tailors", adminMiddleware, userController.getAllTailors);
route.get("/api/all-shops", adminMiddleware, userController.getAllShops);

module.exports = route;
