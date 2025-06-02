import { NextResponse } from "next/server"
import { foodService } from "@/lib/mock-db-service"

// Get food by ID
export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const food = foodService.findById(params.id)

    if (!food) {
      return NextResponse.json({ error: "Food not found" }, { status: 404 })
    }

    // Format response
    const formattedFood = {
      ...food,
      likesCount: food._count.likes,
    }

    return NextResponse.json(formattedFood)
  } catch (error) {
    console.error("Error fetching food:", error)
    return NextResponse.json({ error: "An error occurred while fetching food" }, { status: 500 })
  }
}

// Update food
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const { name, description, price, image, isAvailable } = await req.json()

    // Update food
    const updatedFood = foodService.update(params.id, {
      name,
      description,
      price: price ? Number.parseFloat(price) : undefined,
      image,
      isAvailable,
    })

    if (!updatedFood) {
      return NextResponse.json({ error: "Food not found" }, { status: 404 })
    }

    return NextResponse.json(updatedFood)
  } catch (error) {
    console.error("Error updating food:", error)
    return NextResponse.json({ error: "An error occurred while updating food" }, { status: 500 })
  }
}

// Delete food (soft delete)
export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const deletedFood = foodService.delete(params.id)

    if (!deletedFood) {
      return NextResponse.json({ error: "Food not found" }, { status: 404 })
    }

    return NextResponse.json(deletedFood)
  } catch (error) {
    console.error("Error deleting food:", error)
    return NextResponse.json({ error: "An error occurred while deleting food" }, { status: 500 })
  }
}
