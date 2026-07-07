import express, { type Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUnitSchema, insertPresetSchema } from "@shared/schema";
import { fromZodError } from "zod-validation-error";

export async function registerRoutes(app: Express): Promise<Server> {
  // API Endpoints prefix with /api
  const apiRouter = express.Router();
  
  // GET all units
  apiRouter.get("/units", async (req, res) => {
    try {
      const units = await storage.getUnits();
      res.json(units);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch units" });
    }
  });
  
  // GET unit by ID
  apiRouter.get("/units/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid unit ID" });
      }
      
      const unit = await storage.getUnit(id);
      if (!unit) {
        return res.status(404).json({ message: "Unit not found" });
      }
      
      res.json(unit);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch unit" });
    }
  });
  
  // POST create new unit
  apiRouter.post("/units", async (req, res) => {
    try {
      const result = insertUnitSchema.safeParse(req.body);
      if (!result.success) {
        const validationError = fromZodError(result.error);
        return res.status(400).json({ message: validationError.message });
      }
      
      const unit = await storage.createUnit(result.data);
      res.status(201).json(unit);
    } catch (error) {
      res.status(500).json({ message: "Failed to create unit" });
    }
  });
  
  // PUT update unit
  apiRouter.put("/units/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid unit ID" });
      }
      
      const result = insertUnitSchema.partial().safeParse(req.body);
      if (!result.success) {
        const validationError = fromZodError(result.error);
        return res.status(400).json({ message: validationError.message });
      }
      
      const updatedUnit = await storage.updateUnit(id, result.data);
      if (!updatedUnit) {
        return res.status(404).json({ message: "Unit not found" });
      }
      
      res.json(updatedUnit);
    } catch (error) {
      res.status(500).json({ message: "Failed to update unit" });
    }
  });
  
  // DELETE unit
  apiRouter.delete("/units/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid unit ID" });
      }
      
      const success = await storage.deleteUnit(id);
      if (!success) {
        return res.status(404).json({ message: "Unit not found" });
      }
      
      res.status(204).end();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete unit" });
    }
  });
  
  // GET all presets
  apiRouter.get("/presets", async (req, res) => {
    try {
      const presets = await storage.getPresets();
      res.json(presets);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch presets" });
    }
  });
  
  // GET preset by ID
  apiRouter.get("/presets/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid preset ID" });
      }
      
      const preset = await storage.getPreset(id);
      if (!preset) {
        return res.status(404).json({ message: "Preset not found" });
      }
      
      res.json(preset);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch preset" });
    }
  });
  
  // POST create new preset
  apiRouter.post("/presets", async (req, res) => {
    try {
      const result = insertPresetSchema.safeParse(req.body);
      if (!result.success) {
        const validationError = fromZodError(result.error);
        return res.status(400).json({ message: validationError.message });
      }
      
      const preset = await storage.createPreset(result.data);
      res.status(201).json(preset);
    } catch (error) {
      res.status(500).json({ message: "Failed to create preset" });
    }
  });
  
  // PUT update preset
  apiRouter.put("/presets/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid preset ID" });
      }
      
      const result = insertPresetSchema.partial().safeParse(req.body);
      if (!result.success) {
        const validationError = fromZodError(result.error);
        return res.status(400).json({ message: validationError.message });
      }
      
      const updatedPreset = await storage.updatePreset(id, result.data);
      if (!updatedPreset) {
        return res.status(404).json({ message: "Preset not found" });
      }
      
      res.json(updatedPreset);
    } catch (error) {
      res.status(500).json({ message: "Failed to update preset" });
    }
  });
  
  // DELETE preset
  apiRouter.delete("/presets/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid preset ID" });
      }
      
      const success = await storage.deletePreset(id);
      if (!success) {
        return res.status(404).json({ message: "Preset not found" });
      }
      
      res.status(204).end();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete preset" });
    }
  });
  
  // Register the API routes
  app.use("/api", apiRouter);

  const httpServer = createServer(app);
  return httpServer;
}
