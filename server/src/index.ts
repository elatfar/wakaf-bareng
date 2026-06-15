import { Hono } from "hono";
import { cors } from "hono/cors";
import { jwt } from "hono/jwt";
import type { ApiResponse } from "shared";
import { authRouter } from "./routes/auth";
import { campaignsRouter, adminCampaignsRouter } from "./routes/campaigns";
import { donationsRouter, adminDonationsRouter } from "./routes/donations";

const JWT_SECRET = process.env.JWT_SECRET || "super-secret-wakaf-key-2026";

export const app = new Hono()

.use(cors())

.get("/", (c) => {
	return c.text("Wakaf & Zakat API is running");
})

.route("/api/auth", authRouter)
.route("/api/campaigns", campaignsRouter)
.route("/api/donations", donationsRouter)

// Protected routes group
.use("/api/admin/*", (c, next) => {
	const jwtMiddleware = jwt({
		secret: JWT_SECRET,
	});
	return jwtMiddleware(c, next);
})
.get("/api/admin/dashboard", (c) => {
	return c.json({ success: true, message: "Welcome to the admin dashboard" });
})
.route("/api/admin/campaigns", adminCampaignsRouter)
.route("/api/admin/donations", adminDonationsRouter);

export default app;