"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ShoppingBag, Utensils, Clock, AlertCircle, Plus, Star, Eye } from "lucide-react"
import Navigation from "@/components/navigation"
import Link from "next/link"
import Image from "next/image"
import { shops, foods, orders } from "@/lib/mock-data"

export default function ShopDashboard() {
  const [shop, setShop] = useState<any>(null)
  const [foodItems, setFoodItems] = useState<any[]>([])
  const [pendingOrders, setOrders] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    // Simulate fetching shop data for the logged-in user
    // In a real app, we would use the session user ID to fetch their shop
    setTimeout(() => {
      const userShop = shops[0] // Assume first shop belongs to logged-in user
      setShop(userShop)

      // Get foods for this shop
      const shopFoods = foods.filter((food) => food.shopId === userShop.id)
      setFoodItems(shopFoods)

      // Get orders for this shop
      const shopOrders = orders.filter((order) => {
        // Check if any order item contains food from this shop
        return order.items.some((item: any) => {
          const food = foods.find((f) => f.id === item.foodId)
          return food && food.shopId === userShop.id
        })
      })
      setOrders(shopOrders)

      setIsLoading(false)
    }, 500) // Simulate loading delay
  }, [])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation isLoggedIn={true} userType="shop_owner" />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">Loading...</div>
        </main>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation isLoggedIn={true} userType="shop_owner" />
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
        <Navigation isLoggedIn={true} userType="shop_owner" />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <h2 className="text-2xl font-bold mb-4">You don&apos;t have a shop yet</h2>
                <p className="text-gray-600 mb-6">Register your shop to start selling your delicious food</p>
                <Link href="/shop/register">
                  <Button>Register Shop</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation isLoggedIn={true} userType="shop_owner" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{shop.name}</h1>
            <div className="flex items-center gap-2">
              <Badge variant={shop.status === "APPROVED" ? "success" : "secondary"}>{shop.status}</Badge>
              {shop.warningCount > 0 && (
                <Badge variant="destructive" className="flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {shop.warningCount} Warning{shop.warningCount > 1 ? "s" : ""}
                </Badge>
              )}
            </div>
          </div>
          <div className="mt-4 md:mt-0 flex gap-2">
            <Link href="/shop/foods/add">
              <Button className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Add Food Item
              </Button>
            </Link>
            <Link href="/shop/edit">
              <Button variant="outline">Edit Shop</Button>
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Food Items</p>
                  <p className="text-3xl font-bold text-orange-600">{foodItems.length}</p>
                </div>
                <Utensils className="w-8 h-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Pending Orders</p>
                  <p className="text-3xl font-bold text-blue-600">
                    {pendingOrders.filter((o) => o.status === "PENDING").length}
                  </p>
                </div>
                <ShoppingBag className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Sales</p>
                  <p className="text-3xl font-bold text-green-600">
                    ₹{pendingOrders.reduce((sum, order) => sum + order.totalAmount, 0)}
                  </p>
                </div>
                <Clock className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="foods" className="space-y-6">
          <TabsList>
            <TabsTrigger value="foods">Food Items</TabsTrigger>
            <TabsTrigger value="orders">Recent Orders</TabsTrigger>
            <TabsTrigger value="combos">Daily Combos</TabsTrigger>
          </TabsList>

          <TabsContent value="foods">
            <Card>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {foodItems.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-gray-500 mb-4">You haven&apos;t added any food items yet</p>
                      <Link href="/shop/foods/add">
                        <Button>Add Your First Food Item</Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {foodItems.map((food) => (
                        <div key={food.id} className="border rounded-lg p-4 flex gap-4">
                          <Image
                            src={food.image || "/placeholder.svg"}
                            alt={food.name}
                            width={80}
                            height={80}
                            className="rounded-md object-cover"
                          />
                          <div className="flex-1">
                            <div className="flex justify-between">
                              <h3 className="font-medium">{food.name}</h3>
                              <p className="font-semibold">₹{food.price}</p>
                            </div>
                            <p className="text-sm text-gray-600 line-clamp-2 mt-1">{food.description}</p>
                            <div className="flex items-center justify-between mt-2">
                              <div className="flex items-center gap-1 text-sm text-gray-500">
                                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                <span>{food._count?.likes || 0} likes</span>
                              </div>
                              <div className="flex gap-2">
                                <Link href={`/food/${food.id}`}>
                                  <Button variant="ghost" size="sm" className="flex items-center gap-1">
                                    <Eye className="w-4 h-4" />
                                    View
                                  </Button>
                                </Link>
                                <Link href={`/shop/foods/edit/${food.id}`}>
                                  <Button variant="outline" size="sm">
                                    Edit
                                  </Button>
                                </Link>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="orders">
            <Card>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {pendingOrders.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-gray-500">No orders yet</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {pendingOrders.map((order) => (
                        <div key={order.id} className="border rounded-lg p-4">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <p className="font-medium">Order #{order.id.split("-")[1]}</p>
                              <p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleString()}</p>
                            </div>
                            <Badge
                              variant={
                                order.status === "COMPLETED"
                                  ? "success"
                                  : order.status === "PENDING"
                                    ? "secondary"
                                    : "outline"
                              }
                            >
                              {order.status}
                            </Badge>
                          </div>

                          <div className="space-y-2 mb-3">
                            {order.items.map((item: any, index: number) => {
                              const itemFood = foods.find((f) => f.id === item.foodId)
                              return (
                                <div key={index} className="flex justify-between text-sm">
                                  <span>
                                    {item.quantity}x {itemFood?.name || "Unknown Item"}
                                  </span>
                                  <span>₹{item.price * item.quantity}</span>
                                </div>
                              )
                            })}
                          </div>

                          <div className="flex justify-between border-t pt-2">
                            <span className="font-medium">Total</span>
                            <span className="font-bold">₹{order.totalAmount}</span>
                          </div>

                          <div className="flex justify-end gap-2 mt-3">
                            <Button variant="outline" size="sm">
                              View Details
                            </Button>
                            {order.status === "PENDING" && <Button size="sm">Mark as Ready</Button>}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="combos">
            <Card>
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-medium">Active Combos</h3>
                    <Link href="/shop/combos/add">
                      <Button size="sm">
                        <Plus className="w-4 h-4 mr-1" />
                        Create Combo
                      </Button>
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="border rounded-lg p-4 bg-orange-50 border-orange-200">
                      <div className="flex justify-between items-start mb-3">
                        <h4 className="font-medium text-orange-800">Biryani Special Combo</h4>
                        <Badge variant="outline" className="text-orange-600 bg-orange-100">
                          Save ₹50
                        </Badge>
                      </div>
                      <p className="text-sm text-orange-700 mb-3">Chicken Biryani + Raita + Soft Drink</p>
                      <div className="flex justify-between text-sm text-orange-800">
                        <span>Price</span>
                        <span className="font-bold">₹280</span>
                      </div>
                      <div className="flex justify-between text-xs text-orange-600 mb-3">
                        <span>Expires</span>
                        <span>June 10, 2025</span>
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-orange-300 text-orange-700 hover:bg-orange-100"
                        >
                          Edit
                        </Button>
                      </div>
                    </div>

                    <div className="border rounded-lg p-4 bg-green-50 border-green-200">
                      <div className="flex justify-between items-start mb-3">
                        <h4 className="font-medium text-green-800">Family Pack</h4>
                        <Badge variant="outline" className="text-green-600 bg-green-100">
                          Save ₹100
                        </Badge>
                      </div>
                      <p className="text-sm text-green-700 mb-3">2 Butter Chicken + 4 Naan + 2 Soft Drinks</p>
                      <div className="flex justify-between text-sm text-green-800">
                        <span>Price</span>
                        <span className="font-bold">₹580</span>
                      </div>
                      <div className="flex justify-between text-xs text-green-600 mb-3">
                        <span>Expires</span>
                        <span>June 15, 2025</span>
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-green-300 text-green-700 hover:bg-green-100"
                        >
                          Edit
                        </Button>
                      </div>
                    </div>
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
