"use client"

import { useState, useEffect } from "react"
import Navigation from "@/components/navigation"
import FoodCard from "@/components/food-card"
import LocationFilter from "@/components/location-filter"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MapPin, Star } from "lucide-react"

// Mock data
const mockFoods = [
  {
    id: 1,
    name: "Chicken Biryani",
    price: 250,
    image: "/placeholder.svg?height=200&width=300",
    shop: {
      id: 1,
      name: "Spice Garden",
      avatar: "/placeholder.svg?height=60&width=60",
      type: "restaurant",
      distance: 1.2,
      rating: 4.5,
    },
    likes: 156,
    isLiked: false,
    description: "Aromatic basmati rice cooked with tender chicken and traditional spices",
  },
  {
    id: 2,
    name: "Margherita Pizza",
    price: 180,
    image: "/placeholder.svg?height=200&width=300",
    shop: {
      id: 2,
      name: "Tony's Pizza Cart",
      avatar: "/placeholder.svg?height=60&width=60",
      type: "cart",
      distance: 0.8,
      rating: 4.2,
    },
    likes: 89,
    isLiked: true,
    description: "Fresh mozzarella, tomato sauce, and basil on crispy thin crust",
  },
  {
    id: 3,
    name: "Masala Dosa",
    price: 120,
    image: "/placeholder.svg?height=200&width=300",
    shop: {
      id: 3,
      name: "South Indian Delights",
      avatar: "/placeholder.svg?height=60&width=60",
      type: "restaurant",
      distance: 2.1,
      rating: 4.7,
    },
    likes: 203,
    isLiked: false,
    description: "Crispy rice crepe filled with spiced potato curry, served with chutneys",
  },
]

export default function HomePage() {
  const [foods, setFoods] = useState(mockFoods)
  const [sortBy, setSortBy] = useState("likes")
  const [radiusKm, setRadiusKm] = useState(20)

  useEffect(() => {
    const fetchFoods = async () => {
      try {
        const response = await fetch(`/api/foods?sortBy=${sortBy}&radius=${radiusKm}`)
        if (response.ok) {
          const data = await response.json()
          setFoods(data)
        }
      } catch (error) {
        console.error("Error fetching foods:", error)
      }
    }

    fetchFoods()
  }, [sortBy, radiusKm])

  const handleLike = async (foodId: number) => {
    try {
      const response = await fetch("/api/likes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ foodId: foodId.toString() }),
      })

      if (response.ok) {
        const data = await response.json()
        setFoods(
          foods.map((food) =>
            food.id === foodId
              ? { ...food, isLiked: data.liked, likes: data.liked ? food.likes + 1 : food.likes - 1 }
              : food,
          ),
        )
      }
    } catch (error) {
      console.error("Error toggling like:", error)
    }
  }

  const sortedFoods = [...foods].sort((a, b) => {
    if (sortBy === "likes") return b.likes - a.likes
    if (sortBy === "distance") return a.shop.distance - b.shop.distance
    if (sortBy === "price") return a.price - b.price
    return 0
  })

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation isLoggedIn={true} userType="customer" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Discover Local Food</h1>
          <p className="text-gray-600">Find the best food within {radiusKm}km of your location</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <LocationFilter radiusKm={radiusKm} onRadiusChange={setRadiusKm} />

          <Tabs value={sortBy} onValueChange={setSortBy} className="flex-1">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="likes" className="flex items-center gap-2">
                <Star className="w-4 h-4" />
                Most Liked
              </TabsTrigger>
              <TabsTrigger value="distance" className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                Nearest
              </TabsTrigger>
              <TabsTrigger value="price" className="flex items-center gap-2">
                ₹ Price
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Food Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedFoods.map((food) => (
            <FoodCard key={food.id} food={food} onLike={() => handleLike(food.id)} />
          ))}
        </div>

        {/* Load More */}
        <div className="text-center mt-12">
          <Button variant="outline" size="lg">
            Load More Foods
          </Button>
        </div>
      </main>
    </div>
  )
}
