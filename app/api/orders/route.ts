import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"

// Get user orders
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const status = searchParams.get("status")

    // Build filter
    const filter: any = {
      userId: session.user.id,
    }

    if (status) {
      filter.status = status
    }

    // Get orders
    const orders = await prisma.order.findMany({
      where: filter,
      include: {
        items: {
          include: {
            food: {
              include: {
                shop: {
                  select: {
                    id: true,
                    name: true,
                    avatar: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    return NextResponse.json(orders)
  } catch (error) {
    console.error("Error fetching orders:", error)
    return NextResponse.json({ error: "An error occurred while fetching orders" }, { status: 500 })
  }
}

// Create a new order
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { items, orderType, pickupTime } = await req.json()

    if (!items || !items.length) {
      return NextResponse.json({ error: "Order must contain at least one item" }, { status: 400 })
    }

    // Validate all items are from the same shop
    const shopId = items[0].shopId
    const allSameShop = items.every((item) => item.shopId === shopId)

    if (!allSameShop) {
      return NextResponse.json({ error: "All items must be from the same shop" }, { status: 400 })
    }

    // Check if shop exists and is approved
    const shop = await prisma.shop.findUnique({
      where: {
        id: shopId,
        status: "APPROVED",
      },
    })

    if (!shop) {
      return NextResponse.json({ error: "Shop not found or not approved" }, { status: 404 })
    }

    // Validate delivery option
    if (orderType === "DELIVERY" && !shop.deliveryAvailable) {
      return NextResponse.json({ error: "This shop does not offer delivery" }, { status: 400 })
    }

    // Calculate total amount and prepare order items
    let totalAmount = 0
    const orderItems = []

    for (const item of items) {
      const food = await prisma.food.findUnique({
        where: {
          id: item.foodId,
          isAvailable: true,
          isDeleted: false,
        },
      })

      if (!food) {
        return NextResponse.json({ error: `Food item ${item.foodId} not found or not available` }, { status: 404 })
      }

      const itemTotal = food.price * item.quantity
      totalAmount += itemTotal

      orderItems.push({
        food: {
          connect: {
            id: item.foodId,
          },
        },
        quantity: item.quantity,
        price: food.price,
        notes: item.notes || "",
      })
    }

    // Create order
    const order = await prisma.order.create({
      data: {
        user: {
          connect: {
            id: session.user.id,
          },
        },
        totalAmount,
        orderType,
        pickupTime: pickupTime ? new Date(pickupTime) : null,
        items: {
          create: orderItems,
        },
      },
      include: {
        items: {
          include: {
            food: true,
          },
        },
      },
    })

    return NextResponse.json(order)
  } catch (error) {
    console.error("Error creating order:", error)
    return NextResponse.json({ error: "An error occurred while creating order" }, { status: 500 })
  }
}
