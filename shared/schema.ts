import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const requirements = pgTable("requirements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  companyName: text("company_name").notNull(),
  location: text("location").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  quantity: text("quantity").notNull(),
  priceRange: text("price_range").notNull(),
  deliveryDate: text("delivery_date").notNull(),
  paymentTerms: text("payment_terms").notNull(),
  priority: text("priority").notNull().default("Regular"),
  postedAt: timestamp("posted_at").notNull().defaultNow(),
  isActive: boolean("is_active").notNull().default(true),
});

export const quotes = pgTable("quotes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  requirementId: varchar("requirement_id").notNull().references(() => requirements.id),
  farmerName: text("farmer_name").notNull(),
  quantity: integer("quantity").notNull(),
  pricePerKg: decimal("price_per_kg", { precision: 10, scale: 2 }).notNull(),
  deliveryTimeline: text("delivery_timeline").notNull(),
  qualityGrade: text("quality_grade").notNull(),
  additionalNotes: text("additional_notes"),
  submittedAt: timestamp("submitted_at").notNull().defaultNow(),
});

export const produce = pgTable("produce", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  category: text("category").notNull(), // 'vegetables' or 'fruits'
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  priceChange: decimal("price_change", { precision: 5, scale: 2 }).notNull().default("0"),
  imageUrl: text("image_url").notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Local-only logical tables for history (also compatible with drizzle if needed)
export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  produceId: varchar("produce_id").notNull(),
  itemName: text("item_name").notNull(),
  quantityKg: integer("quantity_kg").notNull(),
  slot: text("slot").notNull(), // early-morning | morning | afternoon | evening
  grade: text("grade").notNull(),
  pricePerKg: decimal("price_per_kg", { precision: 10, scale: 2 }).notNull(),
  totalPrice: decimal("total_price", { precision: 12, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const transactions = pgTable("transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  orderId: varchar("order_id").notNull(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  status: text("status").notNull(), // success | pending | failed
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Farmer Ratings by companies
export const ratings = pgTable("ratings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  farmerId: varchar("farmer_id").notNull(),
  companyName: text("company_name").notNull(),
  score: integer("score").notNull(), // 1-5
  comment: text("comment"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertRequirementSchema = createInsertSchema(requirements).omit({
  id: true,
  postedAt: true,
  isActive: true,
});

export const insertQuoteSchema = createInsertSchema(quotes).omit({
  id: true,
  submittedAt: true,
});

export const insertProduceSchema = createInsertSchema(produce).omit({
  id: true,
  updatedAt: true,
});

export const insertRatingSchema = createInsertSchema(ratings).omit({
  id: true,
  createdAt: true,
});

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Requirement = typeof requirements.$inferSelect;
export type InsertRequirement = z.infer<typeof insertRequirementSchema>;
export type Quote = typeof quotes.$inferSelect;
export type InsertQuote = z.infer<typeof insertQuoteSchema>;
export type Produce = typeof produce.$inferSelect;
export type InsertProduce = z.infer<typeof insertProduceSchema>;
export type Order = typeof orders.$inferSelect;
export type Transaction = typeof transactions.$inferSelect;
export type Rating = typeof ratings.$inferSelect;
export type InsertRating = z.infer<typeof insertRatingSchema>;
