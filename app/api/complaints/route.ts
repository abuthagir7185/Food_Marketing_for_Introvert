import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"

// Create a new complaint
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { shopId, message, severity } = await req.json()

    // Check if shop exists
    const shop = await prisma.shop.findUnique({
      where: {
        id: shopId,
      },
    })

    if (!shop) {
      return NextResponse.json({ error: "Shop not found" }, { status: 404 })
    }

    // Create complaint
    const complaint = await prisma.complaint.create({
      data: {
        user: {
          connect: {
            id: session.user.id,
          },
        },
        shopId,
        message,
        severity: severity || "MEDIUM",
      },
    })

    return NextResponse.json(complaint)
  } catch (error) {
    console.error("Error creating complaint:", error)
    return NextResponse.json({ error: "An error occurred while creating complaint" }, { status: 500 })
  }
}

// Get complaints (admin only)
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const status = searchParams.get("status")

    // Build filter
    const filter: any = {}

    if (status) {
      filter.status = status
    }

    // Get complaints
    const complaints = await prisma.complaint.findMany({
      where: filter,
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    // Add shop details to each complaint
    const complaintsWithShops = await Promise.all(
      complaints.map(async (complaint) => {
        const shop = await prisma.shop.findUnique({
          where: {
            id: complaint.shopId,
          },
          select: {
            id: true,
            name: true,
            avatar: true,
            warningCount: true,
          },
        })

        return {
          ...complaint,
          shop,
        }
      }),
    )

    return NextResponse.json(complaintsWithShops)
  } catch (error) {
    console.error("Error fetching complaints:", error)
    return NextResponse.json({ error: "An error occurred while fetching complaints" }, { status: 500 })
  }
}
