import { Hono } from "hono";
import { db } from "../db";
import { admins } from "../db/schema";
import { eq } from "drizzle-orm";
import { SignJWT } from "jose";

export const authRouter = new Hono();

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || "super-secret-wakaf-key-2026");

authRouter.post("/login", async (c) => {
	const body = await c.req.json();
	const { username, password } = body;

	if (!username || !password) {
		return c.json({ success: false, message: "Username and password required" }, 400);
	}

	const user = await db.select().from(admins).where(eq(admins.username, username)).limit(1);
	const admin = user[0];

	if (!admin) {
		return c.json({ success: false, message: "Invalid credentials" }, 401);
	}

	const isMatch = await Bun.password.verify(password, admin.passwordHash);
	if (!isMatch) {
		return c.json({ success: false, message: "Invalid credentials" }, 401);
	}

	const token = await new SignJWT({ id: admin.id, username: admin.username })
		.setProtectedHeader({ alg: "HS256" })
		.setExpirationTime("24h")
		.sign(JWT_SECRET);

	return c.json({
		success: true,
		message: "Login successful",
		token,
		user: { id: admin.id, username: admin.username },
	});
});

authRouter.post("/seed", async (c) => {
	// Only for development/MVP purposes
	const body = await c.req.json();
	const { username, password } = body;

	if (!username || !password) {
		return c.json({ success: false, message: "Username and password required" }, 400);
	}

	const existing = await db.select().from(admins).where(eq(admins.username, username)).limit(1);
	if (existing.length > 0) {
		return c.json({ success: false, message: "Admin already exists" }, 400);
	}

	const passwordHash = await Bun.password.hash(password);

	await db.insert(admins).values({
		username,
		passwordHash,
	});

	return c.json({ success: true, message: "Admin created successfully" });
});
