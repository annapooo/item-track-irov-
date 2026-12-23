
const express = require("express");

const router = express.Router();

const {
    addItem,
    getItems,
    updateItem,
    deleteItem
} = require("../controllers/itemController");


router.post("/", addItem);

router.get("/", getItems);

router.patch("/:id", updateItem);

router.delete("/:id", deleteItem);

module.exports = router;
