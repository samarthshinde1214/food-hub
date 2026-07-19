import sql from "@/app/api/utils/sql";

export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const { name, category, price, description, image_url } =
      await request.json();

    const [item] = await sql`
      UPDATE food_items
      SET name = ${name}, category = ${category}, price = ${price}, description = ${description}, image_url = ${image_url}
      WHERE id = ${id}
      RETURNING *
    `;

    if (!item) {
      return Response.json({ error: "Item not found" }, { status: 404 });
    }

    return Response.json({ item });
  } catch (error) {
    console.error("Update food error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = params;

    const [item] = await sql`
      DELETE FROM food_items WHERE id = ${id} RETURNING id
    `;

    if (!item) {
      return Response.json({ error: "Item not found" }, { status: 404 });
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error("Delete food error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
