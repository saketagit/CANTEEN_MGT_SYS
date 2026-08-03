const connectDB = require("../config/db");

// Default seed data for menu_items collection if empty
const defaultMenuItems = [
  { itemCode: "CB101", itemName: "Chicken Biryani", category: "Non-Veg", price: 220, available: true },
  { itemCode: "CM102", itemName: "Chicken Meals", category: "Non-Veg", price: 180, available: true },
  { itemCode: "CFR103", itemName: "Chicken Fried Rice", category: "Non-Veg", price: 170, available: true },
  { itemCode: "CN104", itemName: "Chicken Noodles", category: "Non-Veg", price: 160, available: true },
  { itemCode: "VM105", itemName: "Veg Meals", category: "Veg", price: 120, available: true },
  { itemCode: "VB106", itemName: "Veg Biryani", category: "Veg", price: 150, available: true }
];

// GET /api/menu - Get all menu items from MongoDB
async function getMenuItems(req, res) {
  try {
    const db = await connectDB();
    let items = await db.collection("menu_items").find({}).toArray();

    // Auto-seed if collection is empty for seamless out-of-the-box usage
    if (items.length === 0) {
      await db.collection("menu_items").insertMany(defaultMenuItems);
      items = await db.collection("menu_items").find({}).toArray();
    }

    res.status(200).json(items);
  } catch (error) {
    console.error("Error fetching menu items:", error);
    res.status(500).json({
      message: "Internal Server Error",
      error: error.message
    });
  }
}

module.exports = {
  getMenuItems
};
