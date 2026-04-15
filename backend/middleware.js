const jwt = require("jsonwebtoken");
const {config} = require("./secret") 
const { validLogin, validNewPassword, validUserUpdate, validUser } = require("./models/userModel")
const { validTabRequest } = require("./models/tabModel")

exports.authToken = (req, res, next) => {
  let token = req.header("x-api-key") || req.header("authorization");

  if (token?.startsWith("Bearer ")) {
    token = token.split(" ")[1];
  }

  if (!token) {
    return res.status(401).json({ msg: "You must send a token" });
  }

  try {
    const decoded = jwt.verify(token, config.tokenSecret);
    req.user = decoded; 
    next();
  } catch (err) {
    console.error("Token verification failed:", err.message);
    return res.status(401).json({ msg: "The token is invalid or expired" });
  }
};
exports.optionalAuth = (req, res, next) => {
  let token = req.header("x-api-key") || req.header("authorization")

  if (token?.startsWith("Bearer ")) {
    token = token.split(" ")[1]
  }

  if (!token) {

    req.user = null
    return next()
  };
    try {
   
    const decoded = jwt.verify(token, config.tokenSecret)
    
    req.user = decoded
    
    next()
  } catch (err) {
    console.error("Token verification failed:", err.message);
    return res.status(401).json({ msg: "The token is invalid or expired" });
  }
}

exports.isAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== "admin") {
      return res.status(403).json({ msg: "You don't have permission to access this resource." });
    }
    next(); 
  };

exports.validateUser = (req, res, next) => {
  const { error } = validUser(req.body);

  if (error) {
    console.warn('Validation error:', error.details || error);
    return res.status(400).json({
      error: "Invalid input. Please check your data and try again."
    });
  }

  next();
};

exports.errorHandler = (err, req, res, next) => {
    console.error('Global Error:', err);
  
    if (err.code === 11000) {
      return res.status(400).json({ error: "Username or email already exists." });
    }
  
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: "Invalid input data." });
    }
  
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: 'Something went wrong, please try again later.'});
    }
  
    res.status(500).json({ error: "Something went wrong. Please try again later." });
  };

  exports.validateLogin = (req, res, next) => {
    const { error } = validLogin(req.body);
  
    if (error) {
      console.warn('Login validation error:', error.details);
      return res.status(400).json({
        msg: 'Invalid login input. Please check your credentials and try again.',
        details: error.details
      });
    }
  
    next();
  };

  exports.validateUserUpdate = async (req, res, next) => {
    const { email, username, currentPassword, newPassword } = req.body;
  
    let validationResult;
  
    if (email || username) {
      validationResult = validUserUpdate(req.body);
      if (validationResult.error) {
        const errors = validationResult.error.details.map(err => {
          if (err.message.includes('email')) return { msg: 'Invalid email format' };
          if (err.message.includes('username')) return { msg: 'Username must be at least 3 characters' };
          return { msg: 'Invalid input' };
        });
        return res.status(400).json({ errors });
      }
    }
  
    if (newPassword) {
      validationResult = validNewPassword(req.body);
      if (validationResult.error) {
        const errors = validationResult.error.details.map(err => {
          if (err.message.includes('password')) return { msg: 'Password must be at least 8 characters' };
          if (err.message.includes('email')) return { msg: 'Invalid email format' };
          return { msg: 'Invalid input' };
        });
        return res.status(400).json({ errors });
      }
    }
  
    next();}
    exports.validateTabRequest = (req, res, next) => {
      const { error, value } = validTabRequest(req.body);
    
      if (error) {
        console.warn('Validation error:', error.details || error);
        return res.status(400).json({
          error: "Invalid input. Please check your data and try again."
        });
      }

      req.body = value;

      next();
    }
