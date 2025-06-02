"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useParams } from "next/navigation"
import Navigation from "@/components/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { Heart, MapPin, Star, ShoppingBag, MessageCircle, ArrowLeft, NavigationIcon, Clock, Phone } from "lucide-react"

// Mock data - in real app, fetch based on params.id
const mockFood = {
  id: 1,
  name: "Chicken Biryani",
  price: 250,
  image: "/placeholder.svg?height=400&width=600",
  shop: {
    id: 1,
    name: "Spice Garden",
    avatar: "/placeholder.svg?height=80&width=80",
    type: "restaurant",
    distance: 1.2,
    rating: 4.5,
    address: "123 Food Street, Sector 15, Near City Mall",
    landmark: "Opposite Blue Mart, Next to SBI Bank",
    phone: "+91 98765 43210",
    deliveryAvailable: true,
    openTime: "10:00 AM - 11:00 PM",
  },
  likes: 156,
  isLiked: false,
  description:
    "Aromatic basmati rice cooked with tender chicken pieces and traditional spices. Served with raita and pickle. A perfect blend of flavors that will transport you to the streets of Hyderabad.",
  comments: [
    {
      id: 1,
      user: "Rahul Kumar",
      avatar: "/placeholder.svg?height=40&width=40",
      comment: "Amazing biryani! The chicken was so tender and the rice was perfectly cooked.",
      time: "2 hours ago",
      likes: 12,
    },
    {
      id: 2,
      user: "Priya Sharma",
      avatar: "/placeholder.svg?height=40&width=40",
      comment: "Best biryani in the area. The portion size is also very good for the price.",
      time: "1 day ago",
      likes: 8,
    },
  ],
}

export default function FoodDetailPage() {
  const params = useParams()
  const [food, setFood] = useState(mockFood)
  const [newComment, setNewComment] = useState("")
  const [isPreOrdering, setIsPreOrdering] = useState(false)

  const handleLike = () => {
    setFood((prev) => ({
      ...prev,
      isLiked: !prev.isLiked,
      likes: prev.isLiked ? prev.likes - 1 : prev.likes + 1,
    }))
  }

  const handlePreOrder = () => {
    setIsPreOrdering(true)
    setTimeout(() => {
      setIsPreOrdering(false)
      alert("Pre-order placed! Pay cash on pickup.")
    }, 1000)
  }

  const handleCommentSubmit = () => {
    if (newComment.trim()) {
      // Add comment logic here
      setNewComment("")
      alert("Comment added!")
    }
  }

  const openMaps = () => {
    // Open Google Maps with shop location
    window.open(`https://maps.google.com/?q=${encodeURIComponent(food.shop.address)}`, "_blank")
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation isLoggedIn={true} userType="customer" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <Link href="/">
          <Button variant="ghost" className="mb-6 flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Foods
          </Button>
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Food Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Food Image and Basic Info */}
            <Card>
              <CardContent className="p-0">
                <div className="relative">
                  <Image
                    src={food.image || "/placeholder.svg"}
                    alt={food.name}
                    width={600}
                    height={400}
                    className="w-full h-64 sm:h-80 object-cover rounded-t-lg"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className={`absolute top-4 right-4 rounded-full ${
                      food.isLiked ? "text-red-500 bg-white/90" : "text-gray-600 bg-white/90"
                    }`}
                    onClick={handleLike}
                  >
                    <Heart className={`w-6 h-6 ${food.isLiked ? "fill-current" : ""}`} />
                  </Button>
                  <Badge className="absolute bottom-4 left-4 bg-green-600 text-white text-lg px-3 py-1">
                    ₹{food.price}
                  </Badge>
                </div>

                <div className="p-6">
                  <h1 className="text-3xl font-bold mb-4">{food.name}</h1>
                  <p className="text-gray-600 mb-4">{food.description}</p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1 text-gray-500">
                        <Heart className="w-5 h-5" />
                        <span>{food.likes} likes</span>
                      </div>
                      <div className="flex items-center gap-1 text-gray-500">
                        <MessageCircle className="w-5 h-5" />
                        <span>{food.comments.length} comments</span>
                      </div>
                    </div>

                    <Button
                      size="lg"
                      onClick={handlePreOrder}
                      disabled={isPreOrdering}
                      className="flex items-center gap-2"
                    >
                      <ShoppingBag className="w-5 h-5" />
                      {isPreOrdering ? "Ordering..." : "Pre-Order"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Comments Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="w-5 h-5" />
                  Comments ({food.comments.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Add Comment */}
                <div className="space-y-3">
                  <Textarea
                    placeholder="Share your thoughts about this food..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                  />
                  <Button onClick={handleCommentSubmit} disabled={!newComment.trim()}>
                    Post Comment
                  </Button>
                </div>

                <Separator />

                {/* Comments List */}
                <div className="space-y-4">
                  {food.comments.map((comment) => (
                    <div key={comment.id} className="flex gap-3">
                      <Image
                        src={comment.avatar || "/placeholder.svg"}
                        alt={comment.user}
                        width={40}
                        height={40}
                        className="rounded-full"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium">{comment.user}</span>
                          <span className="text-sm text-gray-500">{comment.time}</span>
                        </div>
                        <p className="text-gray-700 mb-2">{comment.comment}</p>
                        <Button variant="ghost" size="sm" className="text-gray-500">
                          <Heart className="w-4 h-4 mr-1" />
                          {comment.likes}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Shop Details Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Image
                    src={food.shop.avatar || "/placeholder.svg"}
                    alt={food.shop.name}
                    width={60}
                    height={60}
                    className="rounded-full"
                  />
                  <div>
                    <Link href={`/shop/${food.shop.id}`}>
                      <h3 className="font-bold text-lg hover:text-orange-600 cursor-pointer">{food.shop.name}</h3>
                    </Link>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span>{food.shop.rating}</span>
                      <span>•</span>
                      <MapPin className="w-4 h-4" />
                      <span>{food.shop.distance}km away</span>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Contact Info */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="w-4 h-4" />
                    <span>{food.shop.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="w-4 h-4" />
                    <span>{food.shop.openTime}</span>
                  </div>
                  {food.shop.deliveryAvailable && (
                    <Badge variant="secondary" className="text-xs">
                      Delivery Available
                    </Badge>
                  )}
                </div>

                <Separator />

                {/* Address */}
                <div className="space-y-2">
                  <h4 className="font-medium">Address</h4>
                  <p className="text-sm text-gray-600">{food.shop.address}</p>
                  <p className="text-sm text-gray-500">{food.shop.landmark}</p>
                </div>

                {/* Actions */}
                <div className="space-y-2">
                  <Button onClick={openMaps} variant="outline" className="w-full flex items-center gap-2">
                    <NavigationIcon className="w-4 h-4" />
                    Get Directions
                  </Button>
                  <Link href={`/shop/${food.shop.id}`}>
                    <Button variant="outline" className="w-full">
                      View Shop Profile
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Daily Combos */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Today's Combos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 bg-orange-50 rounded-lg border border-orange-200">
                    <h4 className="font-medium text-orange-800">Biryani + Raita + Pickle</h4>
                    <p className="text-sm text-orange-600">₹280 (Save ₹20)</p>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                    <h4 className="font-medium text-green-800">Family Pack</h4>
                    <p className="text-sm text-green-600">2 Biryani + 2 Drinks - ₹480</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
