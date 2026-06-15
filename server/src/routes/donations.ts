import { Hono } from "hono";
import { db } from "../db";
import { donations, campaigns } from "../db/schema";
import { eq } from "drizzle-orm";

export const donationsRouter = new Hono();

// POST /api/donations - Create a new donation
donationsRouter.post("/", async (c) => {
	try {
		const body = await c.req.json();
		const { campaignId, donorName, donorEmail, amount, paymentMethod } = body;

		if (!campaignId || !amount) {
			return c.json({ success: false, message: "Campaign ID and amount are required" }, 400);
		}

		// Verify campaign exists
		const campaign = await db.select().from(campaigns).where(eq(campaigns.id, parseInt(campaignId))).limit(1);
		if (campaign.length === 0) {
			return c.json({ success: false, message: "Campaign not found" }, 404);
		}

		const newDonation = await db.insert(donations).values({
			campaignId: parseInt(campaignId),
			donorName: donorName || "Hamba Allah",
			donorEmail: donorEmail || null,
			amount: parseInt(amount),
			paymentMethod: paymentMethod || "Transfer Manual",
			status: "pending", // Default to pending since it's manual check
		}).returning();

		return c.json({ success: true, message: "Donation recorded, waiting for manual confirmation", data: newDonation[0] });
	} catch (error) {
		return c.json({ success: false, message: "Failed to record donation", error: String(error) }, 500);
	}
});


// Admin routes for donations
export const adminDonationsRouter = new Hono();

// GET /api/admin/donations - View all donations
adminDonationsRouter.get("/", async (c) => {
	try {
		const allDonations = await db.select().from(donations);
		return c.json({ success: true, message: "Donations fetched", data: allDonations });
	} catch (error) {
		return c.json({ success: false, message: "Failed to fetch donations", error: String(error) }, 500);
	}
});

// PUT /api/admin/donations/:id/status - Update donation status manually
adminDonationsRouter.put("/:id/status", async (c) => {
	const id = parseInt(c.req.param("id"));
	if (isNaN(id)) return c.json({ success: false, message: "Invalid ID" }, 400);

	try {
		const body = await c.req.json();
		const { status } = body;

		if (!status || !['pending', 'success', 'failed'].includes(status)) {
			return c.json({ success: false, message: "Invalid status" }, 400);
		}

		// Update donation status
		const updatedDonation = await db.update(donations).set({
			status,
		}).where(eq(donations.id, id)).returning();

		if (updatedDonation.length === 0) {
			return c.json({ success: false, message: "Donation not found" }, 404);
		}

		// If status is success, we should increment the campaign's currentAmount
		if (status === 'success') {
			const donationData = updatedDonation[0];
			const campaign = await db.select().from(campaigns).where(eq(campaigns.id, donationData.campaignId)).limit(1);
			if (campaign.length > 0) {
				const currentAmount = campaign[0].currentAmount || 0;
				await db.update(campaigns).set({
					currentAmount: currentAmount + donationData.amount
				}).where(eq(campaigns.id, donationData.campaignId));
			}
		}

		return c.json({ success: true, message: `Donation status updated to ${status}`, data: updatedDonation[0] });
	} catch (error) {
		return c.json({ success: false, message: "Failed to update donation status", error: String(error) }, 500);
	}
});
