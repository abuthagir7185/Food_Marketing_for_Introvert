"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Heart, MessageCircle, MapPin, Search } from "lucide-react"
import Navigation from "@/components/navigation"
import Image from "next/image"
import Link from "next/link"

interface FoodItem {
  id: string
  name: string
  description: string
  image: string
  price: number
  isCombo: boolean
  shop: {
    id: string
    name: string
    latitude: number
    longitude: number
    diningType: string
    avatar: string
  }
  _count: {
    likes: number
    comments: number
  }
  distance?: number
}

export default function FoodsPage() {
  const [foods, setFoods] = useState<FoodItem[]>([])
  const [filteredFoods, setFilteredFoods] = useState<FoodItem[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [sortBy, setSortBy] = useState("distance")
  const [filterType, setFilterType] = useState("all")
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)

  useEffect(() => {
    // Get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          })
        },
        (error) => {
          console.error("Error getting location:", error)
          // Use default location if geolocation fails
          setUserLocation({ lat: 28.6139, lng: 77.209 })
        },
      )
    } else {
      setUserLocation({ lat: 28.6139, lng: 77.209 })
    }
  }, [])

  useEffect(() => {
    if (userLocation) {
      fetchFoods()
    }
  }, [userLocation, sortBy])

  const fetchFoods = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        latitude: userLocation!.lat.toString(),
        longitude: userLocation!.lng.toString(),
        radius: "25",
        sortBy,
        sortOrder: sortBy === "price" ? "asc" : "desc",
      })

      if (filterType !== "all") {
        params.append("isCombo", filterType === "combo" ? "true" : "false")
      }

      const response = await fetch(`/api/food-items?${params}`)
      if (response.ok) {
        const data = await response.json()
        setFoods(data)
        setFilteredFoods(data)
      }
    } catch (error) {
      console.error("Error fetching foods:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // Filter foods based on search query
    if (searchQuery.trim() === "") {
      setFilteredFoods(foods)
    } else {
      const filtered = foods.filter(
        (food) =>
          food.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          food.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          food.shop.name.toLowerCase().includes(searchQuery.toLowerCase()),
      )
      setFilteredFoods(filtered)
    }
  }, [searchQuery, foods])

  const handleLike = async (foodId: string) => {
    try {
      const response = await fetch(`/api/food-items/${foodId}/like`, {
        method: "POST",
      })

      if (response.ok) {
        const data = await response.json()
        // Update the like count in the UI
        setFilteredFoods((prev) =>
          prev.map((food) =>
            food.id === foodId ? { ...food, _count: { ...food._count, likes: data.likeCount } } : food,
          ),
        )
      }
    } catch (error) {
      console.error("Error toggling like:", error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation isLoggedIn={true} userType="customer" />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">Loading foods...</div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation isLoggedIn={true} userType="customer" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Discover Food</h1>
          <p className="text-gray-600">Find delicious food near you</p>
        </div>

        {/* Search and Filters */}
        <div className="mb-8 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Search for food, restaurants..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <Tabs value={filterType} onValueChange={setFilterType} className="flex-1">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="all">All Foods</TabsTrigger>
                <TabsTrigger value="regular">Regular</TabsTrigger>
                <TabsTrigger value="combo">Combos</TabsTrigger>
              </TabsList>
            </Tabs>

            <Tabs value={sortBy} onValueChange={setSortBy} className="flex-1">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="distance">Nearest</TabsTrigger>
                <TabsTrigger value="likes">Most Liked</TabsTrigger>
                <TabsTrigger value="price">Price</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>

        {/* Results */}
        <div className="mb-4">
          <p className="text-gray-600">
            Found {filteredFoods.length} food{filteredFoods.length !== 1 ? "s" : ""} near you
          </p>
        </div>

        {/* Food Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredFoods.map((food) => (
            <Card key={food.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="relative">
                <Image
                  src={food.image || "/placeholder.svg?height=200&width=300"}
                  alt={food.name}
                  width={300}
                  height={200}
                  className="w-full h-48 object-cover"
                />
                <div className="absolute top-2 right-2 flex gap-2">
                  {food.isCombo && <Badge className="bg-orange-500 text-white">Combo</Badge>}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full bg-white/80 hover:bg-white"
                    onClick={() => handleLike(food.id)}
                  >
                    <Heart className="w-4 h-4" />
                  </Button>
                </div>
                <div className="absolute bottom-2 left-2">
                  <Badge className="bg-green-600 text-white">₹{food.price}</Badge>
                </div>
              </div>

              <CardContent className="p-4">
                <Link href={`/foods/${food.id}`}>
                  <h3 className="font-semibold text-lg mb-2 hover:text-orange-600 cursor-pointer">{food.name}</h3>
                </Link>

                <p className="text-gray-600 text-sm mb-3 line-clamp-2">{food.description}</p>

                {/* Shop Info */}
                <Link href={`/shops/${food.shop.id}`}>
                  <div className="flex items-center gap-2 mb-3 p-2 rounded-lg bg-gray-50 hover:bg-gray-100 cursor-pointer">
                    <Image
                      src={food.shop.avatar || "/placeholder.svg?height=32&width=32"}
                      alt={food.shop.name}
                      width={32}
                      height={32}
                      className="rounded-full"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-sm">{food.shop.name}</p>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <MapPin className="w-3 h-3" />
                        <span>{food.distance ? `${food.distance.toFixed(1)}km` : "Near you"}</span>
                        <span>•</span>
                        <span>{food.shop.diningType}</span>
                      </div>
                    </div>
                  </div>
                </Link>

                {/* Stats */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Heart className="w-4 h-4" />
                      <span>{food._count.likes}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MessageCircle className="w-4 h-4" />
                      <span>{food._count.comments}</span>
                    </div>
                  </div>
                  <Link href={`/foods/${food.id}`}>
                    <Button size="sm">View Details</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredFoods.length === 0 && !loading && (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">No foods found matching your criteria</p>
            <Button onClick={() => setSearchQuery("")} variant="outline">
              Clear Search
            </Button>
          </div>
        )}
      </main>
    </div>
  )
}
