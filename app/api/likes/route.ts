import { NextResponse } from "next/server"
import { likeService, foodService } from "@/lib/mock-db-service"

// Toggle like for a food
export async function POST(req: Request) {
  try {
    const { foodId } = await req.json()

    // Mock user ID (in a real app, we would get this from the session)
    const userId = "user-4"

    // Check if food exists
    const food = foodService.findById(foodId)

    if (!food) {
      return NextResponse.json({ error: "Food not found" }, { status: 404 })
    }

    // Check if user already liked the food
    const existingLike = likeService.findByUserAndFood(userId, foodId)

    if (existingLike) {
      // Unlike
      likeService.delete(userId, foodId)
      return NextResponse.json({ liked: false })
    } else {
      // Like
      likeService.create(userId, foodId)
      return NextResponse.json({ liked: true })
    }
  } catch (error) {
    console.error("Error toggling like:", error)
    return NextResponse.json({ error: "An error occurred while toggling like" }, { status: 500 })
  }
}
