"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Heart, MapPin, Star, Clock, Phone } from "lucide-react"
import Navigation from "@/components/navigation"
import Image from "next/image"
import Link from "next/link"
import { shops, foods, likes, users } from "@/lib/mock-data"

export default function LikedShopsPage() {
  const [likedShops, setLikedShops] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    // Simulate fetching liked shops
    setTimeout(() => {
      try {
        // In a real app, we would get the user ID from the session
        const userId = users.find((u) => u.role === "CUSTOMER")?.id // Using the first customer as the current user

        if (!userId) {
          throw new Error("User not found")
        }

        // Get all foods liked by this user
        const userLikes = likes.filter((like) => like.userId === userId)
        const likedFoodIds = userLikes.map((like) => like.foodId)

        // Get unique shop IDs from liked foods
        const likedFoods = foods.filter((food) => likedFoodIds.includes(food.id))
        const uniqueShopIds = [...new Set(likedFoods.map((food) => food.shopId))]

        // Get shop details with additional info
        const likedShopsData = uniqueShopIds
          .map((shopId) => {
            const shop = shops.find((s) => s.id === shopId)
            if (!shop) return null

            // Get foods from this shop that the user liked
            const shopLikedFoods = likedFoods.filter((food) => food.shopId === shopId)

            // Get all foods from this shop for menu preview
            const allShopFoods = foods.filter((food) => food.shopId === shopId && food.isAvailable && !food.isDeleted)

            return {
              ...shop,
              likedFoods: shopLikedFoods,
              totalFoods: allShopFoods.length,
              previewFoods: allShopFoods.slice(0, 3),
              distance: Math.random() * 5 + 0.5, // Mock distance
              rating: 4.0 + Math.random() * 1, // Mock rating
            }
          })
          .filter(Boolean)

        setLikedShops(likedShopsData)
        setIsLoading(false)
      } catch (err: any) {
        setError(err.message || "Failed to load liked shops")
        setIsLoading(false)
      }
    }, 500)
  }, [])

  const handleUnlikeShop = (shopId: string) => {
    // In a real app, we would call an API to unlike all foods from this shop
    setLikedShops(likedShops.filter((shop) => shop.id !== shopId))
  }

  const getShopTypeIcon = (type: string) => {
    switch (type) {
      case "CART":
        return "🛒"
      case "HOTEL":
        return "🏨"
      case "RESTAURANT":
        return "🍽️"
      case "MULTICUISINE":
        return "🍲"
      default:
        return "🍽️"
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation isLoggedIn={true} userType="customer" />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">Loading...</div>
        </main>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation isLoggedIn={true} userType="customer" />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation isLoggedIn={true} userType="customer" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Liked Shops</h1>
          <p className="text-gray-600">Your favorite food places in one place</p>
        </div>

        {likedShops.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-12">
                <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No liked shops yet</h3>
                <p className="text-gray-500 mb-6">Start exploring and like your favorite food shops to see them here</p>
                <Link href="/">
                  <Button>Discover Shops</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {likedShops.map((shop) => (
              <Card key={shop.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <CardContent className="p-0">
                  <div className="relative h-48 bg-gradient-to-r from-orange-500 to-orange-300">
                    <div className="absolute top-4 right-4">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="rounded-full bg-white/20 hover:bg-white/30 text-red-500"
                        onClick={() => handleUnlikeShop(shop.id)}
                      >
                        <Heart className="w-5 h-5 fill-current" />
                      </Button>
                    </div>
                    <div className="absolute bottom-0 left-0 w-full p-4 bg-gradient-to-t from-black/60 to-transparent text-white">
                      <h3 className="text-xl font-bold">{shop.name}</h3>
                      <div className="flex items-center gap-2 text-sm mt-1">
                        <span>{getShopTypeIcon(shop.shopType)}</span>
                        <span>{shop.shopType.charAt(0) + shop.shopType.slice(1).toLowerCase()}</span>
                        <span>•</span>
                        <div className="flex items-center">
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400 mr-1" />
                          <span>{shop.rating.toFixed(1)}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4">
                    <div className="space-y-3">
                      {/* Shop Info */}
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="flex items-center gap-1 text-gray-600">
                          <MapPin className="w-4 h-4" />
                          <span>{shop.distance.toFixed(1)}km away</span>
                        </div>
                        <div className="flex items-center gap-1 text-gray-600">
                          <Clock className="w-4 h-4" />
                          <span>
                            {shop.openTime} - {shop.closeTime}
                          </span>
                        </div>
                        {shop.phone && (
                          <div className="flex items-center gap-1 text-gray-600">
                            <Phone className="w-4 h-4" />
                            <span>{shop.phone}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1">
                          {shop.deliveryAvailable && <Badge variant="secondary">Delivery</Badge>}
                        </div>
                      </div>

                      {/* Address */}
                      <div>
                        <p className="text-sm text-gray-600">{shop.address}</p>
                        {shop.landmark && <p className="text-xs text-gray-500">{shop.landmark}</p>}
                      </div>

                      {/* Liked Foods Preview */}
                      <div>
                        <h4 className="font-medium text-sm mb-2">Your Liked Items ({shop.likedFoods.length})</h4>
                        <div className="flex gap-2 overflow-x-auto">
                          {shop.likedFoods.slice(0, 3).map((food: any) => (
                            <div key={food.id} className="flex-shrink-0">
                              <Image
                                src={food.image || "/placeholder.svg"}
                                alt={food.name}
                                width={60}
                                height={60}
                                className="rounded-md object-cover"
                              />
                              <p className="text-xs text-center mt-1 w-15 truncate">{food.name}</p>
                            </div>
                          ))}
                          {shop.likedFoods.length > 3 && (
                            <div className="flex-shrink-0 w-15 h-15 bg-gray-100 rounded-md flex items-center justify-center">
                              <span className="text-xs text-gray-500">+{shop.likedFoods.length - 3}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Menu Preview */}
                      <div>
                        <h4 className="font-medium text-sm mb-2">Menu Preview</h4>
                        <div className="space-y-1">
                          {shop.previewFoods.map((food: any) => (
                            <div key={food.id} className="flex justify-between text-sm">
                              <span className="truncate">{food.name}</span>
                              <span className="font-medium">₹{food.price}</span>
                            </div>
                          ))}
                          {shop.totalFoods > 3 && (
                            <p className="text-xs text-gray-500">+{shop.totalFoods - 3} more items</p>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 pt-2">
                        <Link href={`/shop/${shop.id}`} className="flex-1">
                          <Button className="w-full">View Shop</Button>
                        </Link>
                        <Button
                          variant="outline"
                          onClick={() =>
                            window.open(`https://maps.google.com/?q=${encodeURIComponent(shop.address)}`, "_blank")
                          }
                        >
                          Directions
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
