import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import crypto from "crypto";

dotenv.config();

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
  }),
);

app.use(express.json());

const linkSchema = new mongoose.Schema(
  {
    originalUrl: {
      type: String,
      required: true,
    },
    shortCode: {
      type: String,
      required: true,
      unique: true,
    },
    clicks: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

const Link = mongoose.model("Link", linkSchema);

function isValidUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

// API health check
app.get("/", (req, res) => {
  res.json({ message: "LinkNest API is running!" });
});

// Get all links
app.get("/api/links", async (req, res) => {
  try {
    const links = await Link.find().sort({ createdAt: -1 });
    res.json(links);
  } catch {
    res.status(500).json({ message: "Could not fetch links." });
  }
});

// Create short link
app.post("/api/links", async (req, res) => {
  try {
    const { originalUrl } = req.body;

    if (typeof originalUrl !== "string" || !isValidUrl(originalUrl)) {
      return res.status(400).json({
        message: "Please provide a valid HTTP or HTTPS URL.",
      });
    }

    let shortCode;
    let exists = true;

    while (exists) {
      shortCode = crypto.randomBytes(4).toString("hex");
      exists = await Link.exists({ shortCode });
    }

    const link = await Link.create({
      originalUrl,
      shortCode,
    });

    res.status(201).json(link);
  } catch {
    res.status(500).json({ message: "Could not create short link." });
  }
});

// Redirect and track clicks
app.get("/:shortCode", async (req, res) => {
  try {
    const link = await Link.findOneAndUpdate(
      { shortCode: req.params.shortCode },
      { $inc: { clicks: 1 } },
      { new: true },
    );

    if (!link) {
      return res.status(404).send("Short link not found.");
    }

    res.redirect(302, link.originalUrl);
  } catch {
    res.status(500).send("Redirect failed.");
  }
});

// Delete link
app.delete("/api/links/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid link ID." });
    }

    const link = await Link.findByIdAndDelete(req.params.id);

    if (!link) {
      return res.status(404).json({ message: "Link not found." });
    }

    res.json({ message: "Link deleted successfully." });
  } catch {
    res.status(500).json({ message: "Could not delete link." });
  }
});

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected.");

    app.listen(PORT, () => {
      console.log(`LinkNest API running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

startServer();
