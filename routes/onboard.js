import express from "express";
import multer from "multer";
import { processText, processPDF } from "../utils/documentProcessor.js";

const router = express.Router();

// 🔹 File upload config
const upload = multer({ dest: "uploads/" });

// 🔥 Route: Onboard user
router.post(
  "/onboard",
  upload.fields([
    { name: "brandPDF", maxCount: 1 },
    { name: "compliancePDF", maxCount: 1 }
  ]),
  async (req, res) => {
    try {
      const { userId, brandText, complianceText } = req.body;

      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }

      // 🔹 Process brand text
      if (brandText) {
        await processText("brand", userId, brandText);
      }

      // 🔹 Process compliance text
      if (complianceText) {
        await processText("compliance", userId, complianceText);
      }

      // 🔹 Process brand PDF
      if (req.files?.brandPDF) {
        await processPDF("brand", userId, req.files.brandPDF[0].path);
      }

      // 🔹 Process compliance PDF
      if (req.files?.compliancePDF) {
        await processPDF("compliance", userId, req.files.compliancePDF[0].path);
      }

      res.json({
        message: "✅ User onboarded successfully",
        userId
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Onboarding failed" });
    }
  }
);

export default router;