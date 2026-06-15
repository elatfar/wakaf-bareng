import { pgTable, serial, text, timestamp, integer } from "drizzle-orm/pg-core";

export const admins = pgTable("admins", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const campaigns = pgTable("campaigns", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(), // 'wakaf' | 'zakat' | 'sedekah'
  targetAmount: integer("target_amount").notNull(),
  currentAmount: integer("current_amount").default(0).notNull(),
  coverImage: text("cover_image"),
  status: text("status").default("active").notNull(), // 'active' | 'completed'
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const donations = pgTable("donations", {
  id: serial("id").primaryKey(),
  campaignId: integer("campaign_id").references(() => campaigns.id).notNull(),
  donorName: text("donor_name").default("Hamba Allah").notNull(),
  donorEmail: text("donor_email"),
  amount: integer("amount").notNull(),
  status: text("status").default("pending").notNull(), // 'pending' | 'success' | 'failed'
  paymentMethod: text("payment_method"), // e.g., 'Transfer Bank', 'Qris', etc (manual check)
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
