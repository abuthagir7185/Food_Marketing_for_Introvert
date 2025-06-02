"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { MapPin, Clock, Phone, Mail, Heart, Star, NavigationIcon } from "lucide-react"
import Navigation from "@/components/navigation"
import { shops, foods, combos, comboFoods } from "@/lib/mock-data"

export default function ShopProfilePage() {
  const params = useParams()
  const [shop, setShop] = useState<any>(null)
  const [shopFoods, setShopFoods] = useState<any[]>([])
  const [shopCombos, setShopCombos] = useState<any[]>([])
  const [isLiked, setIsLiked] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    // Simulate fetching shop data
    setTimeout(() => {
      try {
        const shopId = params.id as string
        const shopData = shops.find((s) => s.id === shopId)

        if (!shopData) {
          throw new Error("Shop not found")
        }

        setShop(shopData)

        // Get foods for this shop
        const foodsData = foods.filter((food) => food.shopId === shopId && food.isAvailable && !food.isDeleted)
        setShopFoods(foodsData)

        // Get combos for this shop
        const combosData = combos.filter((combo) => combo.shopId === shopId)

        // Add foods to each combo
        const combosWithFoods = combosData.map((combo) => {
          const comboFoodItems = comboFoods
            .filter((cf) => cf.comboId === combo.id)
            .map((cf) => {
              const food = foods.find((f) => f.id === cf.foodId)
              return {
                ...cf,
                food,
              }
            })

          return {
            ...combo,
            foods: comboFoodItems,
          }
        })

        setShopCombos(combosWithFoods)
        setIsLoading(false)
      } catch (err: any) {
        setError(err.message || "Failed to load shop data")
        setIsLoading(false)
      }
    }, 500)
  }, [params.id])

  const handleLikeShop = () => {
    // In a real app, we would call an API to like/unlike the shop
    setIsLiked(!isLiked)
  }

  const openMaps = () => {
    if (shop?.latitude && shop?.longitude) {
      window.open(`https://maps.google.com/?q=${shop.latitude},${shop.longitude}`, "_blank")
    } else if (shop?.address) {
      window.open(`https://maps.google.com/?q=${encodeURIComponent(shop.address)}`, "_blank")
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

  if (!shop) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation isLoggedIn={true} userType="customer" />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold mb-2">Shop not found</h2>
            <p className="text-gray-600 mb-4">The shop you're looking for doesn't exist or has been removed</p>
            <Link href="/">
              <Button>Back to Home</Button>
            </Link>
          </div>
        </main>
      </div>
    )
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

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation isLoggedIn={true} userType="customer" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="mb-8 overflow-hidden">
          <div className="h-48 bg-gradient-to-r from-orange-500 to-orange-300 relative">
            <div className="absolute bottom-0 left-0 w-full p-6 bg-gradient-to-t from-black/60 to-transparent text-white">
              <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold">{shop.name}</h1>
                <Button
                  variant="ghost"
                  size="icon"
                  className={`rounded-full bg-white/20 hover:bg-white/30 ${isLiked ? "text-red-500" : "text-white"}`}
                  onClick={handleLikeShop}
                >
                  <Heart className={`w-5 h-5 ${isLiked ? "fill-current" : ""}`} />
                </Button>
              </div>
              <div className="flex items-center gap-2 text-sm mt-1">
                <span>{getShopTypeIcon(shop.shopType)}</span>
                <span>{shop.shopType.charAt(0) + shop.shopType.slice(1).toLowerCase()}</span>
                <span>•</span>
                <div className="flex items-center">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400 mr-1" />
                  <span>4.5</span>
                </div>
              </div>
            </div>
          </div>

          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2">
                <div className="space-y-4">
                  <div>
                    <h2 className="text-lg font-medium mb-2">About</h2>
                    <p className="text-gray-600">{shop.description || "No description available."}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-5 h-5 text-gray-500 mt-0.5" />
                      <div>
                        <p className="font-medium">Address</p>
                        <p className="text-sm text-gray-600">{shop.address}</p>
                        {shop.landmark && <p className="text-sm text-gray-500">{shop.landmark}</p>}
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <Clock className="w-5 h-5 text-gray-500 mt-0.5" />
                      <div>
                        <p className="font-medium">Opening Hours</p>
                        <p className="text-sm text-gray-600">
                          {shop.openTime} - {shop.closeTime}
                        </p>
                      </div>
                    </div>

                    {shop.phone && (
                      <div className="flex items-start gap-2">
                        <Phone className="w-5 h-5 text-gray-500 mt-0.5" />
                        <div>
                          <p className="font-medium">Phone</p>
                          <p className="text-sm text-gray-600">{shop.phone}</p>
                        </div>
                      </div>
                    )}

                    {shop.email && (
                      <div className="flex items-start gap-2">
                        <Mail className="w-5 h-5 text-gray-500 mt-0.5" />
                        <div>
                          <p className="font-medium">Email</p>
                          <p className="text-sm text-gray-600">{shop.email}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {shop.deliveryAvailable && <Badge variant="secondary">Delivery Available</Badge>}
                    <Badge variant="outline" className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {shop.distance ? `${shop.distance}km away` : "View on map"}
                    </Badge>
                    <Button variant="outline" size="sm" className="flex items-center gap-1" onClick={openMaps}>
                      <NavigationIcon className="w-4 h-4" />
                      Get Directions
                    </Button>
                  </div>
                </div>
              </div>

              <div>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Today's Combos</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {shopCombos.length > 0 ? (
                      <div className="space-y-3">
                        {shopCombos.map((combo) => (
                          <div key={combo.id} className="p-3 bg-orange-50 rounded-lg border border-orange-200">
                            <h4 className="font-medium text-orange-800">{combo.name}</h4>
                            <p className="text-sm text-orange-600 mb-1">
                              ₹{combo.price} (Save ₹{combo.discount})
                            </p>
                            <div className="text-xs text-orange-700">
                              {combo.foods.map((item: any, index: number) => (
                                <span key={index}>
                                  {item.quantity}x {item.food?.name}
                                  {index < combo.foods.length - 1 ? " + " : ""}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500 text-center py-2">No combos available today</p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="menu" className="space-y-6">
          <TabsList>
            <TabsTrigger value="menu">Menu</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
          </TabsList>

          <TabsContent value="menu">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {shopFoods.length > 0 ? (
                shopFoods.map((food) => (
                  <Card key={food.id} className="overflow-hidden">
                    <div className="relative">
                      <Image
                        src={food.image || "/placeholder.svg"}
                        alt={food.name}
                        width={300}
                        height={200}
                        className="w-full h-48 object-cover"
                      />
                      <Badge className="absolute bottom-2 left-2 bg-green-600 text-white">₹{food.price}</Badge>
                    </div>
                    <CardContent className="p-4">
                      <Link href={`/food/${food.id}`}>
                        <h3 className="font-semibold text-lg mb-2 hover:text-orange-600 cursor-pointer">{food.name}</h3>
                      </Link>
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">{food.description}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1 text-sm text-gray-500">
                          <Heart className="w-4 h-4" />
                          <span>{food._count?.likes || 0} likes</span>
                        </div>
                        <Link href={`/food/${food.id}`}>
                          <Button size="sm">View Details</Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="col-span-full text-center py-12">
                  <p className="text-gray-500">No food items available</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="reviews">
            <Card>
              <CardContent className="p-6">
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-medium">Customer Reviews</h3>
                      <div className="flex items-center gap-1 mt-1">
                        <div className="flex">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`w-4 h-4 ${star <= 4.5 ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
                            />
                          ))}
                        </div>
                        <span className="text-sm text-gray-600">4.5 out of 5</span>
                      </div>
                    </div>
                    <Button>Write a Review</Button>
                  </div>

                  <div className="space-y-4">
                    <div className="border rounded-lg p-4">
                      <div className="flex items-start gap-3">
                        <Image
                          src="/placeholder.svg?height=40&width=40"
                          alt="User"
                          width={40}
                          height={40}
                          className="rounded-full"
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium">Rahul Kumar</h4>
                            <span className="text-xs text-gray-500">2 days ago</span>
                          </div>
                          <div className="flex my-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-3 h-3 ${star <= 5 ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
                              />
                            ))}
                          </div>
                          <p className="text-gray-700 text-sm">
                            Amazing food! The biryani was delicious and the service was quick. Will definitely order
                            again.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="border rounded-lg p-4">
                      <div className="flex items-start gap-3">
                        <Image
                          src="/placeholder.svg?height=40&width=40"
                          alt="User"
                          width={40}
                          height={40}
                          className="rounded-full"
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium">Priya Sharma</h4>
                            <span className="text-xs text-gray-500">1 week ago</span>
                          </div>
                          <div className="flex my-1">
                            {[1, 2, 3, 4].map((star) => (
                              <Star
                                key={star}
                                className={`w-3 h-3 ${star <= 4 ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
                              />
                            ))}
                          </div>
                          <p className="text-gray-700 text-sm">
                            Good food but the delivery was a bit late. The butter chicken was excellent though!
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="text-center">
                    <Button variant="outline">Load More Reviews</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
