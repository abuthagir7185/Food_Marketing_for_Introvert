import { NextResponse } from "next/server"
import { userService } from "@/lib/mock-db-service"

export async function POST(req: Request) {
  try {
    const { name, email, password, phone, location, latitude, longitude, role } = await req.json()

    // Check if user already exists
    const existingUser = userService.findByEmail(email)

    if (existingUser) {
      return NextResponse.json({ error: "User with this email already exists" }, { status: 400 })
    }

    // Create user
    const user = await userService.create({
      name,
      email,
      password,
      phone,
      location,
      latitude: latitude ? Number.parseFloat(latitude) : null,
      longitude: longitude ? Number.parseFloat(longitude) : null,
      role: role || "CUSTOMER",
    })

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    })
  } catch (error) {
    console.error("Registration error:", error)
    return NextResponse.json({ error: "An error occurred during registration" }, { status: 500 })
  }
}
