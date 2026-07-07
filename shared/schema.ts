import { pgTable, text, serial, integer, json, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

// Room type for unit composition
export type Room = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  label?: string;
};

// Unit schema
export const units = pgTable("units", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  color: text("color").notNull(),
  width: integer("width").notNull(),
  length: integer("length").notNull(),
  doorPosition: text("door_position").default("left").notNull(), // "left" or "right"
  rooms: json("rooms").default([]).notNull(), // Array of Room objects
});

export const insertUnitSchema = createInsertSchema(units).pick({
  name: true,
  color: true,
  width: true,
  length: true,
  doorPosition: true,
  rooms: true,
});

// Preset schema
export const presets = pgTable("presets", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  configuration: json("configuration").notNull(),
});

export const insertPresetSchema = createInsertSchema(presets).pick({
  name: true,
  configuration: true,
});

// Unassigned unit config (for reference, not stored in DB)
export const UNASSIGNED_UNIT = {
  width: 20,
  length: 40,
};

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertUnit = z.infer<typeof insertUnitSchema>;
export type Unit = typeof units.$inferSelect;

export type InsertPreset = z.infer<typeof insertPresetSchema>;
export type Preset = typeof presets.$inferSelect;

// Unit configuration types
export type Configuration = {
  unitCount: number;
  units: (number | null)[];
  verticalOffsets?: number[]; // Store vertical offsets for each unit (in feet)
  doorPositionOverrides?: (string | null)[]; // Store door position overrides for each unit ("left", "right", or null for no override)
};
