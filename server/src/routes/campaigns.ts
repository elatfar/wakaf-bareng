import { Hono } from "hono";
import { db } from "../db";
import { campaigns } from "../db/schema";
import { eq } from "drizzle-orm";

export const campaignsRouter = new Hono();

// GET /api/campaigns - Get all campaigns
campaignsRouter.get("/", async (c) => {
	try {
		const allCampaigns = await db.select().from(campaigns);
		return c.json({ success: true, message: "Campaigns fetched", data: allCampaigns });
	} catch (error) {
		return c.json({ success: false, message: "Failed to fetch campaigns", error: String(error) }, 500);
	}
});

// GET /api/campaigns/:id - Get specific campaign
campaignsRouter.get("/:id", async (c) => {
	const id = parseInt(c.req.param("id"));
	if (isNaN(id)) return c.json({ success: false, message: "Invalid ID" }, 400);

	try {
		const campaign = await db.select().from(campaigns).where(eq(campaigns.id, id)).limit(1);
		if (campaign.length === 0) {
			return c.json({ success: false, message: "Campaign not found" }, 404);
		}
		return c.json({ success: true, message: "Campaign fetched", data: campaign[0] });
	} catch (error) {
		return c.json({ success: false, message: "Failed to fetch campaign", error: String(error) }, 500);
	}
});

// Admin routes for campaigns (These will be mounted under /api/admin/campaigns in index.ts)
export const adminCampaignsRouter = new Hono();

// POST /api/admin/campaigns - Create a new campaign
adminCampaignsRouter.post("/", async (c) => {
	try {
		const body = await c.req.json();
		const { title, description, category, targetAmount, coverImage } = body;

		if (!title || !description || !category || !targetAmount) {
			return c.json({ success: false, message: "Missing required fields" }, 400);
		}

		const newCampaign = await db.insert(campaigns).values({
			title,
			description,
			category,
			targetAmount: parseInt(targetAmount),
			coverImage: coverImage || null,
		}).returning();

		return c.json({ success: true, message: "Campaign created", data: newCampaign[0] });
	} catch (error) {
		return c.json({ success: false, message: "Failed to create campaign", error: String(error) }, 500);
	}
});

// PUT /api/admin/campaigns/:id - Update a campaign
adminCampaignsRouter.put("/:id", async (c) => {
	const id = parseInt(c.req.param("id"));
	if (isNaN(id)) return c.json({ success: false, message: "Invalid ID" }, 400);

	try {
		const body = await c.req.json();
		const updatedCampaign = await db.update(campaigns).set({
			...body,
			updatedAt: new Date(),
		}).where(eq(campaigns.id, id)).returning();

		if (updatedCampaign.length === 0) {
			return c.json({ success: false, message: "Campaign not found" }, 404);
		}

		return c.json({ success: true, message: "Campaign updated", data: updatedCampaign[0] });
	} catch (error) {
		return c.json({ success: false, message: "Failed to update campaign", error: String(error) }, 500);
	}
});

// DELETE /api/admin/campaigns/:id - Delete a campaign
adminCampaignsRouter.delete("/:id", async (c) => {
	const id = parseInt(c.req.param("id"));
	if (isNaN(id)) return c.json({ success: false, message: "Invalid ID" }, 400);

	try {
		const deletedCampaign = await db.delete(campaigns).where(eq(campaigns.id, id)).returning();
		if (deletedCampaign.length === 0) {
			return c.json({ success: false, message: "Campaign not found" }, 404);
		}
		return c.json({ success: true, message: "Campaign deleted", data: deletedCampaign[0] });
	} catch (error) {
		return c.json({ success: false, message: "Failed to delete campaign", error: String(error) }, 500);
	}
});
