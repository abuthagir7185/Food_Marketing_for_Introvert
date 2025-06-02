"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import Navigation from "@/components/navigation"
import { orders, foods, shops, orderItems } from "@/lib/mock-data"

export default function ShopOrdersPage() {
  const [shopOrders, setShopOrders] = useState<any[]>([])
  const [filteredOrders, setFilteredOrders] = useState<any[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [activeTab, setActiveTab] = useState("all")

  useEffect(() => {
    // Simulate fetching orders for the shop
    setTimeout(() => {
      try {
        // In a real app, we would get the shop ID from the session
        const shopId = shops[0].id // Using the first shop as the current user's shop

        // Get all foods for this shop
        const shopFoodIds = foods.filter((food) => food.shopId === shopId).map((food) => food.id)

        // Get all order items containing these foods
        const relevantOrderItemIds = orderItems
          .filter((item) => shopFoodIds.includes(item.foodId))
          .map((item) => item.orderId)

        // Get the orders
        const shopOrdersData = orders
          .filter((order) => relevantOrderItemIds.includes(order.id))
          .map((order) => {
            // Add items to each order
            const items = orderItems
              .filter((item) => item.orderId === order.id && shopFoodIds.includes(item.foodId))
              .map((item) => {
                const food = foods.find((f) => f.id === item.foodId)
                return {
                  ...item,
                  food,
                }
              })

            return {
              ...order,
              items,
            }
          })

        setShopOrders(shopOrdersData)
        setFilteredOrders(shopOrdersData)
        setIsLoading(false)
      } catch (err: any) {
        setError(err.message || "Failed to load orders")
        setIsLoading(false)
      }
    }, 500)
  }, [])

  useEffect(() => {
    // Filter orders based on search query and active tab
    let filtered = [...shopOrders]

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (order) =>
          order.id.toLowerCase().includes(query) ||
          order.items.some((item: any) => item.food?.name.toLowerCase().includes(query)),
      )
    }

    // Apply status filter
    if (activeTab !== "all") {
      filtered = filtered.filter((order) => order.status === activeTab.toUpperCase())
    }

    setFilteredOrders(filtered)
  }, [searchQuery, activeTab, shopOrders])

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      // In a real app, we would call an API to update the order status
      // For now, we'll update the local state
      const updatedOrders = shopOrders.map((order) => {
        if (order.id === orderId) {
          return {
            ...order,
            status: newStatus,
          }
        }
        return order
      })

      setShopOrders(updatedOrders)

      // Re-apply filters
      setActiveTab(activeTab) // This will trigger the useEffect
    } catch (err: any) {
      setError(err.message || "Failed to update order status")
    }
  }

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

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation isLoggedIn={true} userType="shop_owner" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Manage Orders</h1>
            <p className="text-gray-600">View and manage all your customer orders</p>
          </div>
        </div>

        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4 items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search orders by ID or food name..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">Total Orders:</span>
                <Badge variant="secondary">{shopOrders.length}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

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
            <Card>
              <CardHeader>
                <CardTitle>
                  {activeTab === "all"
                    ? "All Orders"
                    : `${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Orders`}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredOrders.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-gray-500">No orders found</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredOrders.map((order) => (
                        <div key={order.id} className="border rounded-lg p-4">
                          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-3">
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="font-medium">Order #{order.id.split("-")[1]}</p>
                                <Badge
                                  variant={
                                    order.status === "COMPLETED"
                                      ? "success"
                                      : order.status === "PENDING"
                                        ? "secondary"
                                        : order.status === "CANCELLED"
                                          ? "destructive"
                                          : "outline"
                                  }
                                >
                                  {order.status}
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleString()}</p>
                            </div>
                            <div className="mt-2 md:mt-0">
                              <p className="text-sm text-gray-500">
                                {order.orderType === "TAKEAWAY" ? "Pickup" : "Delivery"}
                                {order.pickupTime && ` at ${new Date(order.pickupTime).toLocaleTimeString()}`}
                              </p>
                            </div>
                          </div>

                          <div className="space-y-2 mb-3">
                            {order.items.map((item: any, index: number) => (
                              <div key={index} className="flex justify-between text-sm">
                                <span>
                                  {item.quantity}x {item.food?.name || "Unknown Item"}
                                </span>
                                <span>₹{item.price * item.quantity}</span>
                              </div>
                            ))}
                          </div>

                          <div className="flex justify-between border-t pt-2">
                            <span className="font-medium">Total</span>
                            <span className="font-bold">₹{order.totalAmount}</span>
                          </div>

                          <div className="flex flex-wrap justify-end gap-2 mt-3">
                            {order.status === "PENDING" && (
                              <>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleStatusChange(order.id, "CANCELLED")}
                                >
                                  Cancel
                                </Button>
                                <Button size="sm" onClick={() => handleStatusChange(order.id, "CONFIRMED")}>
                                  Confirm
                                </Button>
                              </>
                            )}
                            {order.status === "CONFIRMED" && (
                              <Button size="sm" onClick={() => handleStatusChange(order.id, "READY")}>
                                Mark as Ready
                              </Button>
                            )}
                            {order.status === "READY" && (
                              <Button size="sm" onClick={() => handleStatusChange(order.id, "COMPLETED")}>
                                Complete Order
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
