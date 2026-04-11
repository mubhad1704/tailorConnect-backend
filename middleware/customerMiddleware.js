const jwt = require("jsonwebtoken");

const customerMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json("No token provided");
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.jwtKey);
    console.log("DECODED TOKEN:", decoded);

    // req.user = { id: decoded.id };
    // req.payload = decoded.email;
    // req.role = decoded.role;

    // if (req.role === "customer") {
      next();
    // } else {
    //   return res.status(403).json("Only customers can access this route");
    // }
  } catch (err) {
    return res.status(401).json("Invalid or expired token");
  }
};

module.exports = customerMiddleware;
