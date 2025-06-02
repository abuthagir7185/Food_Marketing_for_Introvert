import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"

// Create a new combo
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== "SHOP_OWNER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { name, description, price, discount, shopId, foodItems, expiresAt } = await req.json()

    // Check if user owns the shop
    const shop = await prisma.shop.findUnique({
      where: {
        id: shopId,
        ownerId: session.user.id,
      },
    })

    if (!shop) {
      return NextResponse.json({ error: "Shop not found or you don't have permission" }, { status: 404 })
    }

    // Validate food items
    if (!foodItems || !foodItems.length) {
      return NextResponse.json({ error: "Combo must contain at least one food item" }, { status: 400 })
    }

    // Check if all food items belong to the shop
    for (const item of foodItems) {
      const food = await prisma.food.findUnique({
        where: {
          id: item.foodId,
          shopId,
        },
      })

      if (!food) {
        return NextResponse.json(
          { error: `Food item ${item.foodId} not found or doesn't belong to your shop` },
          { status: 404 },
        )
      }
    }

    // Create combo
    const combo = await prisma.combo.create({
      data: {
        name,
        description,
        price: Number.parseFloat(price),
        discount: Number.parseFloat(discount || 0),
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        shop: {
          connect: {
            id: shopId,
          },
        },
        foods: {
          create: foodItems.map((item) => ({
            food: {
              connect: {
                id: item.foodId,
              },
            },
            quantity: item.quantity || 1,
          })),
        },
      },
      include: {
        foods: {
          include: {
            food: true,
          },
        },
      },
    })

    // Send notifications to users who liked the shop's foods
    const likedUsers = await prisma.like.findMany({
      where: {
        food: {
          shopId,
        },
      },
      select: {
        userId: true,
      },
      distinct: ["userId"],
    })

    // Get user locations to filter by distance
    const users = await prisma.user.findMany({
      where: {
        id: {
          in: likedUsers.map((u) => u.userId),
        },
        latitude: { not: null },
        longitude: { not: null },
      },
    })

    // Filter users within 25km
    const usersWithinRadius = users.filter((user) => {
      if (!user.latitude || !user.longitude || !shop.latitude || !shop.longitude) return false

      // Calculate distance using Haversine formula
      const R = 6371 // Earth radius in km
      const dLat = ((shop.latitude - user.latitude) * Math.PI) / 180
      const dLon = ((shop.longitude - user.longitude) * Math.PI) / 180
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((user.latitude * Math.PI) / 180) *
          Math.cos((shop.latitude * Math.PI) / 180) *
          Math.sin(dLon / 2) *
          Math.sin(dLon / 2)
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
      const distance = R * c

      return distance <= 25 // 25km radius
    })

    // Create notifications
    if (usersWithinRadius.length > 0) {
      await prisma.notification.createMany({
        data: usersWithinRadius.map((user) => ({
          userId: user.id,
          title: `New combo at ${shop.name}!`,
          message: `Check out the new ${name} combo at ${shop.name}. Save ${discount} on your order!`,
          type: "COMBO",
        })),
      })
    }

    return NextResponse.json(combo)
  } catch (error) {
    console.error("Error creating combo:", error)
    return NextResponse.json({ error: "An error occurred while creating combo" }, { status: 500 })
  }
}
