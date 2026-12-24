
const Item = require("../models/Item");

const addItem = async (req, res) => {
    try {
        const { name, type, status } = req.body;

        const newItem = await Item.create({
            name,
            type,
            status
        });

        const io = req.app.get("io");
        io.emit("item:added", newItem);

        res.status(201).json(newItem);

    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: error.message
            });
        }

        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};

const getItems = async (req, res) => {
    try {
        const items = await Item.find().sort({ createdAt: -1 });

        res.status(200).json(items);

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch items",
            error: error.message
        });
    }
};

const updateItem = async (req, res) => {
    try {
        const allowedFields = ["name", "type", "status"];
        const updates = {};

        allowedFields.forEach((field) => {
            if (Object.hasOwn(req.body, field)) {
                updates[field] = req.body[field];
            }
        });

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "Provide at least one valid field to update"
            });
        }

        const existingItem = await Item.findById(req.params.id);

        if (!existingItem) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        const previousStatus = existingItem.status;

        const updatedItem = await Item.findByIdAndUpdate(
            req.params.id,
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );

        if (
            Object.hasOwn(updates, "status") &&
            previousStatus !== updatedItem.status
        ) {
            const io = req.app.get("io");
            io.emit("item:updated", updatedItem);
        }

        res.status(200).json(updatedItem);

    } catch (error) {
        if (
            error.name === "ValidationError" ||
            error.name === "CastError"
        ) {
            return res.status(400).json({
                message: error.message
            });
        }

        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};

const deleteItem = async (req, res) => {
    try {
        const deletedItem = await Item.findByIdAndDelete(
            req.params.id
        );

        if (!deletedItem) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        const io = req.app.get("io");
        io.emit("item:deleted", deletedItem._id.toString());

        res.status(200).json({
            message: "Item deleted successfully",
            item: deletedItem
        });

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid item ID"
            });
        }

        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};

module.exports = {
    addItem,
    getItems,
    updateItem,
    deleteItem
};
