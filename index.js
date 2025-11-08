// --------------------------
// index.js (Vercel ready)
// --------------------------

import express from "express";
import cors from "cors";
import { MongoClient, ObjectId, ServerApiVersion } from "mongodb";

// --------------------------
// Express app তৈরি
// --------------------------
const app = express();

// --------------------------
// CORS Configuration
// --------------------------
const allowedOrigins = [
  "http://localhost:5173",
  "https://jaysuing-p.netlify.app",
  "https://www.jaysuing-p.netlify.app",
];

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
};

// ✅ Apply CORS middleware globally
app.use(cors(corsOptions));

// ✅ Express automatically handles OPTIONS preflight requests

// --------------------------
// Middleware
// --------------------------
app.use(express.json()); // parse JSON bodies

// --------------------------
// MongoDB setup
// --------------------------
const uri =
  "mongodb+srv://jaysuing-e-commerce-site:hYrzWwsMDWHCztl9@cluster0.37zek.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

let orderDataCollection;

// ✅ Initialize MongoDB connection
async function init() {
  if (!orderDataCollection) {
    try {
      await client.connect();
      orderDataCollection = client
        .db("jaysuing-e-commerce-site")
        .collection("order-data");
      console.log("✅ MongoDB connected and collection initialized");
    } catch (err) {
      console.error("MongoDB connection failed:", err);
    }
  }
}

// --------------------------
// Routes
// --------------------------

// Home route
app.get("/", (req, res) => res.send("This is JAYSUIG e-commerce site"));

// POST /order-data
app.post("/order-data", async (req, res) => {
  try {
    await init(); // ✅ Ensure DB is initialized

    // ✅ Set default role = "User" if not provided
    const newUser = { ...req.body, role: req.body.role || "User" };

    const result = await orderDataCollection.insertOne(newUser);
    res.json(result);
  } catch (err) {
    console.error("Insert failed:", err);
    res.status(500).json({ error: "Insert failed" });
  }
});

// GET /order-data
app.get("/order-data", async (req, res) => {
  try {
    await init();
    const result = await orderDataCollection.find().toArray();
    res.json(result);
  } catch (err) {
    console.error("Fetch failed:", err);
    res.status(500).json({ error: "Fetch failed" });
  }
});

// GET /order-data/:id
app.get("/order-data/:id", async (req, res) => {
  try {
    await init();
    const { id } = req.params;
    const filter = { _id: new ObjectId(id) };
    const result = await orderDataCollection.findOne(filter);

    if (!result) {
      return res.status(404).json({ error: "Order not found" });
    }

    res.json(result);
  } catch (error) {
    console.error("Fetch by ID failed:", error);
    res.status(500).json({ error: "Fetch by ID failed" });
  }
});

// DELETE /order-data/:id
app.delete("/order-data/:id", async (req, res) => {
  try {
    await init();
    const { id } = req.params;
    const filter = { _id: new ObjectId(id) };
    const result = await orderDataCollection.deleteOne(filter);

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: "Order not found" });
    }

    res.json({ message: "Deleted successfully" });
  } catch (err) {
    console.error("Delete failed:", err);
    res.status(500).json({ error: "Delete failed" });
  }
});

// ✅ PUT /order-data/:id - Update user role
app.put("/order-data/:id", async (req, res) => {
  try {
    await init(); // ✅ FIX: ensure MongoDB connection is ready

    const { id } = req.params;
    const { role } = req.body;

    const result = await orderDataCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { role: role || "User" } } // default User if not sent
    );

    if (result.modifiedCount > 0) {
      res.status(200).json({ message: "Role updated successfully" });
    } else {
      res.status(404).json({ message: "User not found or role unchanged" });
    }
  } catch (error) {
    console.error("Error updating role:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// --------------------------
// Export app for Vercel
// --------------------------
export default app;
