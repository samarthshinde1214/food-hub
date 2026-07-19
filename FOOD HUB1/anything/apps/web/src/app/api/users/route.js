import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    const users =
      await sql`SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC`;
    return Response.json({ users });
  } catch (error) {
    console.error("Fetch users error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
