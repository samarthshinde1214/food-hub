import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { user_id, items, total_amount, delivery_details } =
      await request.json();

    console.log("📦 Order Request received:", {
      user_id,
      total_amount,
      itemCount: items?.length,
    });

    // ── Basic validation ───────────────────────────────────────────────
    if (!items || items.length === 0) {
      return Response.json({ error: "Cart is empty" }, { status: 400 });
    }
    if (!total_amount || isNaN(parseFloat(total_amount))) {
      return Response.json({ error: "Invalid total amount" }, { status: 400 });
    }

    // ── Step 1: Validate every food_item_id against the DB ─────────────
    // The cart may hold stale IDs if the DB was re-seeded, so we look
    // each item up by ID AND fall back to name if the ID is missing.
    const validatedItems = [];

    for (const item of items) {
      // Try exact ID match first
      let found = await sql`
        SELECT id, name, price FROM food_items WHERE id = ${item.id} LIMIT 1
      `;

      // Fallback: match by name (handles stale-ID scenario after re-seed)
      if (!found || found.length === 0) {
        console.warn(
          `⚠️  food_item_id ${item.id} not found – trying name lookup for "${item.name}"`,
        );
        found = await sql`
          SELECT id, name, price FROM food_items
          WHERE LOWER(name) = LOWER(${item.name})
          LIMIT 1
        `;
      }

      if (!found || found.length === 0) {
        console.error(
          `❌ Food item not found: id=${item.id}, name=${item.name}`,
        );
        return Response.json(
          {
            error: `Food item "${item.name}" is no longer available. Please refresh your cart and try again.`,
            code: "ITEM_NOT_FOUND",
          },
          { status: 422 },
        );
      }

      validatedItems.push({
        food_item_id: found[0].id, // ← always the real DB id
        name: found[0].name,
        quantity: parseInt(item.quantity, 10) || 1,
        price: parseFloat(item.price) || parseFloat(found[0].price),
      });

      console.log(`✅ Validated: "${found[0].name}" → id=${found[0].id}`);
    }

    // ── Step 2: Create the order ────────────────────────────────────────
    const orderResult = await sql`
      INSERT INTO orders (user_id, total_amount, delivery_details, status)
      VALUES (
        ${user_id || null},
        ${parseFloat(total_amount)},
        ${JSON.stringify(delivery_details || {})},
        'pending'
      )
      RETURNING id, user_id, total_amount, status, created_at, delivery_details
    `;

    if (!orderResult || orderResult.length === 0) {
      throw new Error("Failed to insert order record");
    }

    const order = orderResult[0];
    const orderId = order.id;
    console.log("🆕 Order row created, id =", orderId);

    // ── Step 3: Insert order items (with validated IDs) ─────────────────
    for (const vi of validatedItems) {
      await sql`
        INSERT INTO order_items (order_id, food_item_id, quantity, price_at_order)
        VALUES (${orderId}, ${vi.food_item_id}, ${vi.quantity}, ${vi.price})
      `;
      console.log(
        `  ➕ order_item inserted: food_item_id=${vi.food_item_id}, qty=${vi.quantity}`,
      );
    }

    // ── Step 4: Return the full order with item details ──────────────────
    const orderItems = await sql`
      SELECT
        oi.id, oi.order_id, oi.food_item_id,
        oi.quantity, oi.price_at_order,
        fi.name, fi.image_url, fi.category
      FROM order_items oi
      JOIN food_items  fi ON fi.id = oi.food_item_id
      WHERE oi.order_id = ${orderId}
    `;

    console.log("🎉 Order completed successfully:", {
      orderId,
      itemCount: orderItems.length,
    });

    return Response.json(
      { success: true, order: { ...order, items: orderItems } },
      { status: 201 },
    );
  } catch (error) {
    console.error("❌ Create order error:", error.message);
    console.error(error.stack);
    return Response.json(
      { error: "Failed to place order", details: error.message },
      { status: 500 },
    );
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const isAdmin = searchParams.get("isAdmin") === "true";

    let orders;

    if (isAdmin) {
      orders = await sql`
        SELECT o.*, u.name AS user_name, u.email AS user_email
        FROM   orders o
        LEFT JOIN users u ON u.id = o.user_id
        ORDER  BY o.created_at DESC
      `;
    } else if (userId) {
      orders = await sql`
        SELECT * FROM orders
        WHERE  user_id = ${userId}
        ORDER  BY created_at DESC
      `;
    } else {
      return Response.json(
        { error: "Missing identity params" },
        { status: 400 },
      );
    }

    // Attach items to each order
    const ordersWithItems = await Promise.all(
      orders.map(async (order) => {
        const items = await sql`
          SELECT oi.*, fi.name, fi.image_url
          FROM   order_items oi
          JOIN   food_items  fi ON fi.id = oi.food_item_id
          WHERE  oi.order_id = ${order.id}
        `;
        return { ...order, items };
      }),
    );

    return Response.json({ orders: ordersWithItems });
  } catch (error) {
    console.error("Fetch orders error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
