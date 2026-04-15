const express = require("express")
const router = express.Router()
const { authToken, validateTabRequest, optionalAuth } = require("../middleware")
const tabController = require("../controllers/tabController")

//Get all tabs
router.get("/all", tabController.getAllTabs);

//Get my tabs
router.get("/mine", authToken, tabController.getMyTabs);

//Get a tab by id
router.get("/:id", optionalAuth, tabController.getTab);

//Create a tab
router.post("/create", authToken, validateTabRequest, tabController.createTab);

//Delete a tab
router.delete("/delete/:id", authToken, tabController.deleteTab );

//Search a tab
router.get("/search", tabController.searchTab);

//Change a tab's publicity
router.post("/changePublicity/:id", authToken, tabController.togglePublic);

module.exports = router;