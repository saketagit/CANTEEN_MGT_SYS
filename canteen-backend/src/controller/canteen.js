const connectDB = require("../config/db");
const { ObjectId } = require("mongodb");

// Helper function to normalize token items and calculate totals
function normalizeToken(token) {
    if (!token) return token;
    let items = token.items;

    if (!Array.isArray(items) || items.length === 0) {
        if (token.itemName) {
            const price = Number(token.price || 0);
            const quantity = Number(token.quantity || 1);
            items = [
                {
                    itemName: String(token.itemName).trim(),
                    price: price,
                    quantity: quantity,
                    subtotal: token.totalAmount !== undefined ? Number(token.totalAmount) : price * quantity
                }
            ];
        } else {
            items = [];
        }
    } else {
        items = items.map((item) => {
            const price = Number(item.price || 0);
            const qty = Number(item.quantity || 1);
            const subtotal = item.subtotal !== undefined ? Number(item.subtotal) : price * qty;
            return {
                itemName: item.itemName ? String(item.itemName).trim() : "Unnamed Item",
                price: price,
                quantity: qty,
                subtotal: subtotal
            };
        });
    }

    const calculatedTotal = items.reduce((sum, item) => sum + (Number(item.subtotal) || 0), 0);
    const totalAmount = token.totalAmount !== undefined ? Number(token.totalAmount) : calculatedTotal;

    const summaryName = items.length > 0
        ? items.map(i => i.quantity > 1 ? `${i.itemName} (x${i.quantity})` : i.itemName).join(", ")
        : (token.itemName || "");

    return {
        ...token,
        items,
        itemName: summaryName,
        price: items.length === 1 ? items[0].price : (token.price !== undefined ? Number(token.price) : 0),
        quantity: items.length === 1 ? items[0].quantity : (token.quantity !== undefined ? Number(token.quantity) : 1),
        totalAmount
    };
}

// Get All Tokens
async function getAllTokens(req, res) {
    try {
        const db = await connectDB();

        const tokens = await db
            .collection("canteen_data")
            .find({})
            .sort({ createdAt: -1 })
            .toArray();

        const normalizedTokens = tokens.map(normalizeToken);
        res.status(200).json(normalizedTokens);
    } catch (error) {
        console.error("Error fetching tokens:", error);
        res.status(500).json({
            message: "Internal Server Error",
            error: error.message
        });
    }
}

// Add New Token
async function addToken(req, res) {
    try {
        const db = await connectDB();
        const body = req.body;

        if (body.tokenNo === undefined) {
            return res.status(400).json({
                message: "Missing required field: tokenNo"
            });
        }

        let parsedItems = [];
        if (Array.isArray(body.items) && body.items.length > 0) {
            parsedItems = body.items.map((item) => {
                const price = Number(item.price || 0);
                const quantity = Number(item.quantity || 1);
                return {
                    itemName: item.itemName ? String(item.itemName).trim() : "Unnamed Item",
                    price: price,
                    quantity: quantity,
                    subtotal: item.subtotal !== undefined ? Number(item.subtotal) : price * quantity
                };
            });
        } else if (body.itemName) {
            const price = Number(body.price || 0);
            const quantity = Number(body.quantity || 1);
            parsedItems = [
                {
                    itemName: String(body.itemName).trim(),
                    price: price,
                    quantity: quantity,
                    subtotal: body.totalAmount !== undefined ? Number(body.totalAmount) : price * quantity
                }
            ];
        }

        if (parsedItems.length === 0) {
            return res.status(400).json({
                message: "At least one valid item is required"
            });
        }

        const calculatedTotal = parsedItems.reduce((sum, item) => sum + item.subtotal, 0);
        const totalAmount = body.totalAmount !== undefined ? Number(body.totalAmount) : calculatedTotal;

        const summaryName = parsedItems.map(i => i.quantity > 1 ? `${i.itemName} (x${i.quantity})` : i.itemName).join(", ");

        const token = {
            tokenNo: Number(body.tokenNo),
            items: parsedItems,
            itemName: summaryName,
            price: parsedItems.length === 1 ? parsedItems[0].price : Number(body.price || 0),
            quantity: parsedItems.length === 1 ? parsedItems[0].quantity : Number(body.quantity || 1),
            totalAmount: totalAmount,
            status: body.status || "Pending",
            createdAt: body.createdAt || new Date().toISOString()
        };

        const result = await db
            .collection("canteen_data")
            .insertOne(token);

        res.status(201).json({
            message: "Token Added Successfully",
            insertedId: result.insertedId,
            token
        });

    } catch (error) {
        console.error("Error adding token:", error);
        res.status(500).json({
            message: "Internal Server Error",
            error: error.message
        });
    }
}

// Update Token
async function updateToken(req, res) {
    try {
        const db = await connectDB();
        const id = req.params.id;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid Token ID" });
        }

        const updatedToken = { ...req.body };
        delete updatedToken._id;

        if (updatedToken.tokenNo !== undefined) updatedToken.tokenNo = Number(updatedToken.tokenNo);

        if (Array.isArray(updatedToken.items)) {
            const parsedItems = updatedToken.items.map((item) => {
                const price = Number(item.price || 0);
                const quantity = Number(item.quantity || 1);
                return {
                    itemName: item.itemName ? String(item.itemName).trim() : "Unnamed Item",
                    price: price,
                    quantity: quantity,
                    subtotal: item.subtotal !== undefined ? Number(item.subtotal) : price * quantity
                };
            });

            updatedToken.items = parsedItems;
            updatedToken.totalAmount = parsedItems.reduce((sum, item) => sum + item.subtotal, 0);
            updatedToken.itemName = parsedItems.map(i => i.quantity > 1 ? `${i.itemName} (x${i.quantity})` : i.itemName).join(", ");
            updatedToken.price = parsedItems.length === 1 ? parsedItems[0].price : 0;
            updatedToken.quantity = parsedItems.length === 1 ? parsedItems[0].quantity : 1;
        } else if (updatedToken.price !== undefined || updatedToken.quantity !== undefined || updatedToken.itemName !== undefined) {
            if (updatedToken.price !== undefined) updatedToken.price = Number(updatedToken.price);
            if (updatedToken.quantity !== undefined) updatedToken.quantity = Number(updatedToken.quantity);
            if (updatedToken.totalAmount !== undefined) {
                updatedToken.totalAmount = Number(updatedToken.totalAmount);
            } else {
                const price = Number(updatedToken.price ?? 0);
                const qty = Number(updatedToken.quantity ?? 1);
                updatedToken.totalAmount = price * qty;
            }
        }

        const result = await db
            .collection("canteen_data")
            .updateOne(
                { _id: new ObjectId(id) },
                { $set: updatedToken }
            );

        if (result.matchedCount === 0) {
            return res.status(404).json({ message: "Token Not Found" });
        }

        res.status(200).json({
            message: "Token Updated Successfully",
            result
        });

    } catch (error) {
        console.error("Error updating token:", error);
        res.status(500).json({
            message: "Internal Server Error",
            error: error.message
        });
    }
}

// Get Token By ID
async function getTokenById(req, res) {
    try {
        const db = await connectDB();
        const id = req.params.id;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid Token ID" });
        }

        const token = await db
            .collection("canteen_data")
            .findOne({ _id: new ObjectId(id) });

        if (!token) {
            return res.status(404).json({
                message: "Token Not Found"
            });
        }

        res.status(200).json(normalizeToken(token));

    } catch (error) {
        console.error("Error fetching token:", error);
        res.status(500).json({
            message: "Internal Server Error",
            error: error.message
        });
    }
}

// Delete Token
async function deleteToken(req, res) {
    try {
        const db = await connectDB();
        const id = req.params.id;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid Token ID" });
        }

        const result = await db
            .collection("canteen_data")
            .deleteOne({ _id: new ObjectId(id) });

        if (result.deletedCount === 0) {
            return res.status(404).json({
                message: "Token Not Found"
            });
        }

        res.status(200).json({
            message: "Token Deleted Successfully"
        });

    } catch (error) {
        console.error("Error deleting token:", error);
        res.status(500).json({
            message: "Internal Server Error",
            error: error.message
        });
    }
}

module.exports = {
    getAllTokens,
    getTokenById,
    addToken,
    updateToken,
    deleteToken
};