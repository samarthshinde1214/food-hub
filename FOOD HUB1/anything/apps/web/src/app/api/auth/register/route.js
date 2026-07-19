import sql from "@/app/api/utils/sql";
import argon2 from "argon2";

export async function POST(request) {
  try {
    const { name, email, password, role, adminSecret } = await request.json();

    if (!name || !email || !password) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    // Check if user exists
    const existingUser = await sql`SELECT * FROM users WHERE email = ${email}`;
    if (existingUser.length > 0) {
      return Response.json({ error: "User already exists" }, { status: 400 });
    }

    // Determine role
    let finalRole = "customer";
    if (role === "admin") {
      // In a real app, this would be a secure secret env var
      if (adminSecret === "SAMARTH_ADMIN_2026") {
        finalRole = "admin";
      } else {
        return Response.json(
          { error: "Invalid admin secret" },
          { status: 403 },
        );
      }
    }

    const hashedPassword = await argon2.hash(password);

    const [user] = await sql`
      INSERT INTO users (name, email, password, role)
      VALUES (${name}, ${email}, ${hashedPassword}, ${finalRole})
      RETURNING id, name, email, role
    `;

    return Response.json({ user });
  } catch (error) {
    console.error("Registration error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
