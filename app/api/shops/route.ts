import { NextResponse } from "next/server"
import { shopService } from "@/lib/mock-db-service"

// Get all shops (with filters)
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const status = searchParams.get("status") || "APPROVED"
    const type = searchParams.get("type")
    const lat = searchParams.get("lat") ? Number.parseFloat(searchParams.get("lat")!) : null
    const lng = searchParams.get("lng") ? Number.parseFloat(searchParams.get("lng")!) : null
    const radius = searchParams.get("radius") ? Number.parseFloat(searchParams.get("radius")!) : 20

    // Build filter
    const filter: any = { status }
    if (type) filter.type = type

    const shops = shopService.findAll(filter)

    // Filter by distance if coordinates provided
    let filteredShops = shops
    if (lat && lng) {
      filteredShops = shops.filter((shop) => {
        if (!shop.latitude || !shop.longitude) return false

        // Calculate distance using Haversine formula
        const R = 6371 // Earth radius in km
        const dLat = ((shop.latitude - lat) * Math.PI) / 180
        const dLon = ((shop.longitude - lng) * Math.PI) / 180
        const a =
          Math.sin(dLat / 2) * Math.sin(dLat / 2) +
          Math.cos((lat * Math.PI) / 180) *
            Math.cos((shop.latitude * Math.PI) / 180) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2)
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
        const distance = R * c

        // Add distance to shop object
        ;(shop as any).distance = distance

        return distance <= radius
      })

      // Sort by distance
      filteredShops.sort((a, b) => (a as any).distance - (b as any).distance)
    }

    return NextResponse.json(filteredShops)
  } catch (error) {
    console.error("Error fetching shops:", error)
    return NextResponse.json({ error: "An error occurred while fetching shops" }, { status: 500 })
  }
}

// Create a new shop
export async function POST(req: Request) {
  try {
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
    } = await req.json()

    // Create shop
    const shop = shopService.create({
      name,
      description,
      address,
      landmark,
      latitude: latitude ? Number.parseFloat(latitude) : null,
      longitude: longitude ? Number.parseFloat(longitude) : null,
      phone,
      email,
      avatar,
      shopType: shopType || "RESTAURANT",
      deliveryAvailable: deliveryAvailable || false,
      openTime,
      closeTime,
      ownerId: "user-2", // Mock owner ID
    })

    return NextResponse.json(shop)
  } catch (error) {
    console.error("Error creating shop:", error)
    return NextResponse.json({ error: "An error occurred while creating shop" }, { status: 500 })
  }
}
