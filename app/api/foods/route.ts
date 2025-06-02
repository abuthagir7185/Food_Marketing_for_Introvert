import { NextResponse } from "next/server"
import { foodService } from "@/lib/mock-db-service"

// Get all foods (with filters)
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const shopId = searchParams.get("shopId")
    const lat = searchParams.get("lat") ? Number.parseFloat(searchParams.get("lat")!) : null
    const lng = searchParams.get("lng") ? Number.parseFloat(searchParams.get("lng")!) : null
    const radius = searchParams.get("radius") ? Number.parseFloat(searchParams.get("radius")!) : 20
    const sortBy = searchParams.get("sortBy") || "likes"

    // Build filter
    const filter: any = {
      isDeleted: false,
      isAvailable: true,
    }

    if (shopId) {
      filter.shopId = shopId
    }

    // Get foods with shop, likes count, and reviews
    const foods = foodService.findAll(filter)

    // Process foods to add distance and format data
    let processedFoods = foods.map((food) => {
      // Calculate distance if coordinates provided
      let distance = null
      if (lat && lng && food.shop.latitude && food.shop.longitude) {
        const R = 6371 // Earth radius in km
        const dLat = ((food.shop.latitude - lat) * Math.PI) / 180
        const dLon = ((food.shop.longitude - lng) * Math.PI) / 180
        const a =
          Math.sin(dLat / 2) * Math.sin(dLat / 2) +
          Math.cos((lat * Math.PI) / 180) *
            Math.cos((food.shop.latitude * Math.PI) / 180) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2)
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
        distance = R * c
      }

      return {
        ...food,
        likesCount: food._count.likes,
        distance,
      }
    })

    // Filter by distance if coordinates provided
    if (lat && lng) {
      processedFoods = processedFoods.filter((food) => food.distance !== null && food.distance <= radius)
    }

    // Sort foods
    if (sortBy === "likes") {
      processedFoods.sort((a, b) => b.likesCount - a.likesCount)
    } else if (sortBy === "distance" && lat && lng) {
      processedFoods.sort((a, b) => (a.distance || Number.POSITIVE_INFINITY) - (b.distance || Number.POSITIVE_INFINITY))
    } else if (sortBy === "price") {
      processedFoods.sort((a, b) => a.price - b.price)
    }

    return NextResponse.json(processedFoods)
  } catch (error) {
    console.error("Error fetching foods:", error)
    return NextResponse.json({ error: "An error occurred while fetching foods" }, { status: 500 })
  }
}

// Create a new food
export async function POST(req: Request) {
  try {
    const { name, description, price, image, shopId } = await req.json()

    // Create food
    const food = foodService.create({
      name,
      description,
      price: Number.parseFloat(price),
      image,
      shopId,
    })

    return NextResponse.json(food)
  } catch (error) {
    console.error("Error creating food:", error)
    return NextResponse.json({ error: "An error occurred while creating food" }, { status: 500 })
  }
}
