import { NextResponse } from "next/server"
import { reviewService, foodService } from "@/lib/mock-db-service"

// Create a new review
export async function POST(req: Request) {
  try {
    const { foodId, comment } = await req.json()

    // Mock user ID (in a real app, we would get this from the session)
    const userId = "user-4"

    // Check if food exists
    const food = foodService.findById(foodId)

    if (!food) {
      return NextResponse.json({ error: "Food not found" }, { status: 404 })
    }

    // Create review
    const review = reviewService.create({
      comment,
      userId,
      foodId,
    })

    return NextResponse.json(review)
  } catch (error) {
    console.error("Error creating review:", error)
    return NextResponse.json({ error: "An error occurred while creating review" }, { status: 500 })
  }
}
