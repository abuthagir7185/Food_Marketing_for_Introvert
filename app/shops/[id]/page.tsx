"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { MapPin, ArrowLeft, Phone, Mail, NavigationIcon, Heart, MessageCircle } from "lucide-react"
import Navigation from "@/components/navigation"
import Image from "next/image"
import Link from "next/link"

interface Shop {
  id: string
  name: string
  latitude: number
  longitude: number
  diningType: string
  avatar: string
  status: string
  owner: {
    id: string
    name: string
    email: string
  }
  foodItems: Array<{
    id: string
    name: string
    description: string
    image: string
    price: number
    isCombo: boolean
    _count: {
      likes: number
      comments: number
    }
  }>
}

export default function ShopDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [shop, setShop] = useState<Shop | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    fetchShopDetails()
  }, [params.id])

  const fetchShopDetails = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/shops/${params.id}`)

      if (!response.ok) {
        throw new Error("Shop not found")
      }

      const data = await response.json()
      setShop(data)
    } catch (err: any) {
      setError(err.message || "Failed to load shop details")
    } finally {
      setLoading(false)
    }
  }

  const openMaps = () => {
    if (shop) {
      const url = `https://maps.google.com/?q=${shop.latitude},${shop.longitude}`
      window.open(url, "_blank")
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation isLoggedIn={true} userType="customer" />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">Loading shop details...</div>
        </main>
      </div>
    )
  }

  if (error || !shop) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation isLoggedIn={true} userType="customer" />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Alert variant="destructive">
            <AlertDescription>{error || "Shop not found"}</AlertDescription>
          </Alert>
          <div className="mt-4">
            <Button onClick={() => router.back()} variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Go Back
            </Button>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation isLoggedIn={true} userType="customer" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <Button onClick={() => router.back()} variant="ghost" className="mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        {/* Shop Header */}
        <Card className="mb-8 overflow-hidden">
          <div className="h-48 bg-gradient-to-r from-orange-500 to-orange-300 relative">
            <div className="absolute bottom-0 left-0 w-full p-6 bg-gradient-to-t from-black/60 to-transparent text-white">
              <div className="flex items-center gap-4">
                <Image
                  src={shop.avatar || "/placeholder.svg?height=80&width=80"}
                  alt={shop.name}
                  width={80}
                  height={80}
                  className="rounded-full border-4 border-white"
                />
                <div>
                  <h1 className="text-3xl font-bold">{shop.name}</h1>
                  <div className="flex items-center gap-2 text-sm mt-1">
                    <Badge variant="secondary">{shop.diningType}</Badge>
                    <Badge variant={shop.status === "APPROVED" ? "default" : "secondary"}>{shop.status}</Badge>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2">
                <h2 className="text-lg font-medium mb-4">Shop Information</h2>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Mail className="w-5 h-5 text-gray-500" />
                    <span>{shop.owner.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-gray-500" />
                    <span>
                      Location: {shop.latitude.toFixed(4)}, {shop.longitude.toFixed(4)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Button onClick={openMaps} className="w-full flex items-center gap-2">
                  <NavigationIcon className="w-4 h-4" />
                  Get Directions
                </Button>
                <Button variant="outline" className="w-full flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  Contact Shop
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Menu */}
        <Card>
          <CardHeader>
            <CardTitle>Menu ({shop.foodItems.length} items)</CardTitle>
          </CardHeader>
          <CardContent>
            {shop.foodItems.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">No food items available</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {shop.foodItems.map((food) => (
                  <Card key={food.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="relative">
                      <Image
                        src={food.image || "/placeholder.svg?height=200&width=300"}
                        alt={food.name}
                        width={300}
                        height={200}
                        className="w-full h-48 object-cover"
                      />
                      <div className="absolute top-2 right-2">
                        {food.isCombo && <Badge className="bg-orange-500 text-white">Combo</Badge>}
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
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
