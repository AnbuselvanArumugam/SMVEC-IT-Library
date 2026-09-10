const express = require("express");
const  router = express.Router();
const {checkRole} = require("../middlewares/checkRole");
const {userAuth} = require("../middlewares/userAuth");

const {userController} = require("../controller/user")
router.get("/", userAuth, checkRole(["admin", "librarian"]), userController.getUsers);

router.post("/register",userController.userRegistration);

router.post("/login",userController.login)

router.get("/profile", userAuth, checkRole(["user", "admin", "librarian"]), userController.profile);

router.post("/contact",userController.addContact)

router.post("/forgot-password", userController.forgotPassword);
router.post("/verify-otp", userController.verifyOTP);
router.post("/reset-password", userController.resetPassword);




module.exports = router;