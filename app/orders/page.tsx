"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ShoppingBag, Clock, CheckCircle, XCircle, Star } from "lucide-react"
import Navigation from "@/components/navigation"
import Image from "next/image"
import Link from "next/link"
import { orders, orderItems, foods, shops, users } from "@/lib/mock-data"

export default function UserOrdersPage() {
  const [userOrders, setUserOrders] = useState<any[]>([])
  const [filteredOrders, setFilteredOrders] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [activeTab, setActiveTab] = useState("all")

  useEffect(() => {
    // Simulate fetching user orders
    setTimeout(() => {
      try {
        // In a real app, we would get the user ID from the session
        const userId = users.find((u) => u.role === "CUSTOMER")?.id // Using the first customer as the current user

        if (!userId) {
          throw new Error("User not found")
        }

        // Get orders for this user
        const userOrdersData = orders
          .filter((order) => order.userId === userId)
          .map((order) => {
            // Add items to each order
            const items = orderItems
              .filter((item) => item.orderId === order.id)
              .map((item) => {
                const food = foods.find((f) => f.id === item.foodId)
                const shop = shops.find((s) => s.id === food?.shopId)
                return {
                  ...item,
                  food: {
                    ...food,
                    shop,
                  },
                }
              })

            return {
              ...order,
              items,
            }
          })
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

        setUserOrders(userOrdersData)
        setFilteredOrders(userOrdersData)
        setIsLoading(false)
      } catch (err: any) {
        setError(err.message || "Failed to load orders")
        setIsLoading(false)
      }
    }, 500)
  }, [])

  useEffect(() => {
    // Filter orders based on active tab
    let filtered = [...userOrders]

    if (activeTab !== "all") {
      filtered = filtered.filter((order) => order.status === activeTab.toUpperCase())
    }

    setFilteredOrders(filtered)
  }, [activeTab, userOrders])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return <CheckCircle className="w-5 h-5 text-green-600" />
      case "CANCELLED":
        return <XCircle className="w-5 h-5 text-red-600" />
      case "PENDING":
        return <Clock className="w-5 h-5 text-yellow-600" />
      default:
        return <ShoppingBag className="w-5 h-5 text-blue-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "success"
      case "CANCELLED":
        return "destructive"
      case "PENDING":
        return "secondary"
      case "CONFIRMED":
        return "outline"
      case "READY":
        return "default"
      default:
        return "secondary"
    }
  }

  const handleReorder = (order: any) => {
    // In a real app, we would add items to cart and redirect to checkout
    alert("Items added to cart! (This is a demo)")
  }

  const handleCancelOrder = (orderId: string) => {
    // In a real app, we would call an API to cancel the order
    const updatedOrders = userOrders.map((order) => {
      if (order.id === orderId && order.status === "PENDING") {
        return {
          ...order,
          status: "CANCELLED",
        }
      }
      return order
    })

    setUserOrders(updatedOrders)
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Orders</h1>
          <p className="text-gray-600">Track and manage your food orders</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Orders</p>
                  <p className="text-3xl font-bold text-blue-600">{userOrders.length}</p>
                </div>
                <ShoppingBag className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Completed</p>
                  <p className="text-3xl font-bold text-green-600">
                    {userOrders.filter((o) => o.status === "COMPLETED").length}
                  </p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Pending</p>
                  <p className="text-3xl font-bold text-yellow-600">
                    {userOrders.filter((o) => o.status === "PENDING").length}
                  </p>
                </div>
                <Clock className="w-8 h-8 text-yellow-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Spent</p>
                  <p className="text-3xl font-bold text-purple-600">
                    ₹{userOrders.reduce((sum, order) => sum + order.totalAmount, 0)}
                  </p>
                </div>
                <Star className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList>
            <TabsTrigger value="all">All Orders</TabsTrigger>
            <TabsTrigger value="pending">Pending</TabsTrigger>
            <TabsTrigger value="confirmed">Confirmed</TabsTrigger>
            <TabsTrigger value="ready">Ready</TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
            <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab}>
            <div className="space-y-6">
              {filteredOrders.length === 0 ? (
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center py-12">
                      <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No orders found</h3>
                      <p className="text-gray-500 mb-6">
                        {activeTab === "all" ? "You haven't placed any orders yet" : `No ${activeTab} orders found`}
                      </p>
                      <Link href="/">
                        <Button>Start Ordering</Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                filteredOrders.map((order) => (
                  <Card key={order.id}>
                    <CardHeader>
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                        <div className="flex items-center gap-3">
                          {getStatusIcon(order.status)}
                          <div>
                            <CardTitle className="text-lg">Order #{order.id.split("-")[1]}</CardTitle>
                            <p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleString()}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 mt-2 md:mt-0">
                          <Badge variant={getStatusColor(order.status) as any}>{order.status}</Badge>
                          <Badge variant="outline">{order.orderType === "TAKEAWAY" ? "Pickup" : "Delivery"}</Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {/* Order Items */}
                        <div className="space-y-3">
                          {order.items.map((item: any, index: number) => (
                            <div key={index} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                              <Image
                                src={item.food?.image || "/placeholder.svg"}
                                alt={item.food?.name || "Food item"}
                                width={60}
                                height={60}
                                className="rounded-md object-cover"
                              />
                              <div className="flex-1">
                                <div className="flex justify-between items-start">
                                  <div>
                                    <h4 className="font-medium">{item.food?.name || "Unknown Item"}</h4>
                                    <p className="text-sm text-gray-500">
                                      From {item.food?.shop?.name || "Unknown Shop"}
                                    </p>
                                    <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                                  </div>
                                  <div className="text-right">
                                    <p className="font-medium">₹{item.price * item.quantity}</p>
                                    <p className="text-sm text-gray-500">₹{item.price} each</p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Order Summary */}
                        <div className="border-t pt-4">
                          <div className="flex justify-between items-center mb-4">
                            <span className="text-lg font-medium">Total Amount</span>
                            <span className="text-xl font-bold">₹{order.totalAmount}</span>
                          </div>

                          {order.pickupTime && (
                            <div className="text-sm text-gray-600 mb-4">
                              <span className="font-medium">
                                {order.orderType === "TAKEAWAY" ? "Pickup" : "Delivery"} Time:
                              </span>{" "}
                              {new Date(order.pickupTime).toLocaleString()}
                            </div>
                          )}

                          {/* Action Buttons */}
                          <div className="flex flex-wrap gap-2">
                            {order.status === "PENDING" && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleCancelOrder(order.id)}
                                className="text-red-600 hover:text-red-700"
                              >
                                Cancel Order
                              </Button>
                            )}

                            {order.status === "COMPLETED" && (
                              <>
                                <Button variant="outline" size="sm" onClick={() => handleReorder(order)}>
                                  Reorder
                                </Button>
                                <Button variant="outline" size="sm">
                                  Rate & Review
                                </Button>
                              </>
                            )}

                            {order.items.length > 0 && order.items[0].food?.shop && (
                              <Link href={`/shop/${order.items[0].food.shop.id}`}>
                                <Button variant="outline" size="sm">
                                  Visit Shop
                                </Button>
                              </Link>
                            )}

                            <Button variant="outline" size="sm">
                              View Details
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
