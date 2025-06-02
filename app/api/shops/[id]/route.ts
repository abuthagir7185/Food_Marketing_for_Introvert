import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"

// Get shop by ID
export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const shop = await prisma.shop.findUnique({
      where: {
        id: params.id,
      },
      include: {
        foods: {
          where: {
            isDeleted: false,
          },
          orderBy: {
            createdAt: "desc",
          },
        },
        combos: {
          where: {
            isAvailable: true,
            expiresAt: {
              gt: new Date(),
            },
          },
          include: {
            foods: {
              include: {
                food: true,
              },
            },
          },
        },
      },
    })

    if (!shop) {
      return NextResponse.json({ error: "Shop not found" }, { status: 404 })
    }

    return NextResponse.json(shop)
  } catch (error) {
    console.error("Error fetching shop:", error)
    return NextResponse.json({ error: "An error occurred while fetching shop" }, { status: 500 })
  }
}

// Update shop
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const shop = await prisma.shop.findUnique({
      where: {
        id: params.id,
      },
    })

    if (!shop) {
      return NextResponse.json({ error: "Shop not found" }, { status: 404 })
    }

    // Check if user is shop owner or admin
    if (shop.ownerId !== session.user.id && session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const {
      name,
      description,
      address,
      landmark,
      latitude,
      longitude,
      phone,
      email,
      avatar,
      shopType,
      deliveryAvailable,
      openTime,
      closeTime,
      status,
    } = await req.json()

    // Only admin can update status
    if (status && session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Only admin can update shop status" }, { status: 401 })
    }

    // Update shop
    const updatedShop = await prisma.shop.update({
      where: {
        id: params.id,
      },
      data: {
        name,
        description,
        address,
        landmark,
        latitude: latitude ? Number.parseFloat(latitude) : undefined,
        longitude: longitude ? Number.parseFloat(longitude) : undefined,
        phone,
        email,
        avatar,
        shopType,
        deliveryAvailable,
        openTime,
        closeTime,
        status: status || undefined,
      },
    })

    return NextResponse.json(updatedShop)
  } catch (error) {
    console.error("Error updating shop:", error)
    return NextResponse.json({ error: "An error occurred while updating shop" }, { status: 500 })
  }
}
