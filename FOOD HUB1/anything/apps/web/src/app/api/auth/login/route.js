import sql from "@/app/api/utils/sql";
import argon2 from "argon2";

export async function POST(request) {
  try {
    const { email, password, role } = await request.json();

    if (!email || !password) {
      return Response.json(
        { error: "Missing email or password" },
        { status: 400 },
      );
    }

    const [user] = await sql`SELECT * FROM users WHERE email = ${email}`;

    if (!user) {
      return Response.json({ error: "Invalid credentials" }, { status: 401 });
    }

    // Check role match
    if (role && user.role !== role) {
      return Response.json(
        { error: `Not authorized as ${role}` },
        { status: 403 },
      );
    }

    const validPassword = await argon2.verify(user.password, password);
    if (!validPassword) {
      return Response.json({ error: "Invalid credentials" }, { status: 401 });
    }

    // Return user info (excluding password)
    const { password: _, ...userWithoutPassword } = user;

    // In a real app, you'd set a JWT cookie here.
    // For this prototype, we'll return the user object and the frontend will manage state.
    return Response.json({ user: userWithoutPassword });
  } catch (error) {
    console.error("Login error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
