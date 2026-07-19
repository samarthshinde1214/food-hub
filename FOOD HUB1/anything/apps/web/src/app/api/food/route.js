import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");

    let items;
    if (category && category !== "All") {
      items =
        await sql`SELECT * FROM food_items WHERE category = ${category} ORDER BY created_at DESC`;
    } else {
      items = await sql`SELECT * FROM food_items ORDER BY created_at DESC`;
    }

    return Response.json({ items });
  } catch (error) {
    console.error("Fetch food error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { name, category, price, description, image_url } =
      await request.json();

    if (!name || !category || !price) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const [item] = await sql`
      INSERT INTO food_items (name, category, price, description, image_url)
      VALUES (${name}, ${category}, ${price}, ${description}, ${image_url})
      RETURNING *
    `;

    return Response.json({ item });
  } catch (error) {
    console.error("Create food error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
