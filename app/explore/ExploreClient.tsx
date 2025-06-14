"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Heart, MessageCircle, MapPin, Bell } from "lucide-react"
import Navigation from "@/components/navigation"
import Image from "next/image"
import Link from "next/link"

interface User {
  id: string
  name: string
  email: string
  role: string
  latitude?: number
  longitude?: number
}

interface ExploreClientProps {
  currentUser: User | null
}

export default function ExploreClient({ currentUser }: ExploreClientProps) {
  const [foods, setFoods] = useState([])
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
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
          // Use user's stored location or default
          if (currentUser?.latitude && currentUser?.longitude) {
            setUserLocation({
              lat: currentUser.latitude,
              lng: currentUser.longitude,
            })
          } else {
            setUserLocation({ lat: 28.6139, lng: 77.209 })
          }
        },
      )
    }
  }, [currentUser])

  useEffect(() => {
    if (userLocation) {
      fetchFoods()
      fetchNotifications()
    }
  }, [userLocation])

  const fetchFoods = async () => {
    try {
      const params = new URLSearchParams({
        latitude: userLocation!.lat.toString(),
        longitude: userLocation!.lng.toString(),
        radius: "25",
        sortBy: "distance",
      })

      const response = await fetch(`/api/food-items?${params}`)
      if (response.ok) {
        const data = await response.json()
        setFoods(data)
      }
    } catch (error) {
      console.error("Error fetching foods:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchNotifications = async () => {
    try {
      const params = new URLSearchParams({
        latitude: userLocation!.lat.toString(),
        longitude: userLocation!.lng.toString(),
      })

      const response = await fetch(`/api/notifications?${params}`)
      if (response.ok) {
        const data = await response.json()
        setNotifications(data)
      }
    } catch (error) {
      console.error("Error fetching notifications:", error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation isLoggedIn={!!currentUser} userType={currentUser?.role as any} />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">Loading...</div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation isLoggedIn={!!currentUser} userType={currentUser?.role as any} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome back, {currentUser?.name || "Explorer"}!</h1>
          <p className="text-gray-600">Discover amazing food near you</p>
        </div>

        {/* Notifications */}
        {notifications.length > 0 && (
          <Card className="mb-8 border-orange-200 bg-orange-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <Bell className="w-5 h-5 text-orange-600" />
                <h3 className="font-medium text-orange-800">Special Offers Near You</h3>
              </div>
              <div className="space-y-2">
                {notifications.slice(0, 3).map((notification: any) => (
                  <div key={notification.id} className="text-sm text-orange-700">
                    <Link href={`/foods/${notification.foodItem.id}`} className="hover:underline">
                      {notification.message}
                    </Link>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Link href="/foods">
            <Button variant="outline" className="w-full h-20 flex flex-col gap-2">
              <span className="text-2xl">🍽️</span>
              <span>All Foods</span>
            </Button>
          </Link>
          <Link href="/foods?isCombo=true">
            <Button variant="outline" className="w-full h-20 flex flex-col gap-2">
              <span className="text-2xl">🎯</span>
              <span>Combos</span>
            </Button>
          </Link>
          <Link href="/shops">
            <Button variant="outline" className="w-full h-20 flex flex-col gap-2">
              <span className="text-2xl">🏪</span>
              <span>Shops</span>
            </Button>
          </Link>
          <Link href="/notifications">
            <Button variant="outline" className="w-full h-20 flex flex-col gap-2">
              <span className="text-2xl">🔔</span>
              <span>Notifications</span>
            </Button>
          </Link>
        </div>

        {/* Featured Foods */}
        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Featured Foods Near You</h2>
              <Link href="/foods">
                <Button variant="outline">View All</Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {foods.slice(0, 6).map((food: any) => (
                <Card key={food.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="relative">
                    <Image
                      src={food.image || "/placeholder.svg?height=200&width=300"}
                      alt={food.name}
                      width={300}
                      height={200}
                      className="w-full h-48 object-cover"
                    />
                    {food.isCombo && <Badge className="absolute top-2 right-2 bg-orange-500 text-white">Combo</Badge>}
                    <Badge className="absolute bottom-2 left-2 bg-green-600 text-white">₹{food.price}</Badge>
                  </div>

                  <CardContent className="p-4">
                    <Link href={`/foods/${food.id}`}>
                      <h3 className="font-semibold text-lg mb-2 hover:text-orange-600 cursor-pointer">{food.name}</h3>
                    </Link>

                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">{food.description}</p>

                    <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        <span>{food.shop.name}</span>
                      </div>
                      {food.distance && <span>{food.distance.toFixed(1)}km away</span>}
                    </div>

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
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
