const express = require("express")
const router = express.Router()
const { authToken, isAdmin, validateUser, validateLogin, validateUserUpdate } = require("../middleware")
const userController = require("../controllers/userController")

//List all users - requires administrative permissions 
router.get("/all", authToken, isAdmin, userController.listAllUsers);

//Add a user (sign up)
router.post("/", validateUser , userController.createNewUser);

//Get your user info
router.get("/me", authToken, userController.getMyInfo);

//Get another user's info - for admin
router.get("/:id",  authToken, isAdmin, userController.getUserInfo);

//Login
router.post("/login", validateLogin, userController.login);

//De-activate/Re-activate your account
router.put("/me/changeActive", authToken, userController.toggleActive);

//Delete a user - Admin only
router.delete("/:id", authToken, isAdmin, userController.deleteUser );

//Edit your user credentials
router.put("/me/edit",  authToken, validateUserUpdate, userController.editUser );

module.exports = router;