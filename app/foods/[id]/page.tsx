"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Heart, MessageCircle, ArrowLeft, Send, Phone, NavigationIcon } from "lucide-react"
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
    owner: {
      id: string
      name: string
      email: string
    }
  }
  likes: Array<{
    id: string
    user: {
      id: string
      name: string
    }
  }>
  comments: Array<{
    id: string
    text: string
    createdAt: string
    user: {
      id: string
      name: string
    }
  }>
}

export default function FoodDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [food, setFood] = useState<FoodItem | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [newComment, setNewComment] = useState("")
  const [isLiked, setIsLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(0)
  const [submittingComment, setSubmittingComment] = useState(false)

  useEffect(() => {
    fetchFoodDetails()
  }, [params.id])

  const fetchFoodDetails = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/food-items/${params.id}`)

      if (!response.ok) {
        throw new Error("Food item not found")
      }

      const data = await response.json()
      setFood(data)
      setLikeCount(data.likes.length)

      // Check if current user has liked this food (you'll need to implement user context)
      // For now, we'll assume user is not logged in or hasn't liked
      setIsLiked(false)
    } catch (err: any) {
      setError(err.message || "Failed to load food details")
    } finally {
      setLoading(false)
    }
  }

  const handleLike = async () => {
    try {
      const response = await fetch(`/api/food-items/${params.id}/like`, {
        method: "POST",
      })

      if (response.ok) {
        const data = await response.json()
        setLikeCount(data.likeCount)
        setIsLiked(data.action === "liked")
      }
    } catch (error) {
      console.error("Error toggling like:", error)
    }
  }

  const handleSubmitComment = async () => {
    if (!newComment.trim()) return

    try {
      setSubmittingComment(true)
      const response = await fetch(`/api/food-items/${params.id}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text: newComment }),
      })

      if (response.ok) {
        const newCommentData = await response.json()
        setFood((prev) => ({
          ...prev!,
          comments: [newCommentData, ...prev!.comments],
        }))
        setNewComment("")
      }
    } catch (error) {
      console.error("Error submitting comment:", error)
    } finally {
      setSubmittingComment(false)
    }
  }

  const openMaps = () => {
    if (food?.shop) {
      const url = `https://maps.google.com/?q=${food.shop.latitude},${food.shop.longitude}`
      window.open(url, "_blank")
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation isLoggedIn={true} userType="customer" />
        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">Loading food details...</div>
        </main>
      </div>
    )
  }

  if (error || !food) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation isLoggedIn={true} userType="customer" />
        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Alert variant="destructive">
            <AlertDescription>{error || "Food item not found"}</AlertDescription>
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

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <Button onClick={() => router.back()} variant="ghost" className="mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Food Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Food Image and Basic Info */}
            <Card>
              <CardContent className="p-0">
                <div className="relative">
                  <Image
                    src={food.image || "/placeholder.svg?height=400&width=600"}
                    alt={food.name}
                    width={600}
                    height={400}
                    className="w-full h-64 sm:h-80 object-cover rounded-t-lg"
                  />
                  <div className="absolute top-4 right-4 flex gap-2">
                    {food.isCombo && <Badge className="bg-orange-500 text-white">Combo Deal</Badge>}
                  </div>
                  <div className="absolute bottom-4 left-4">
                    <Badge className="bg-green-600 text-white text-lg px-3 py-1">₹{food.price}</Badge>
                  </div>
                </div>

                <div className="p-6">
                  <h1 className="text-3xl font-bold mb-4">{food.name}</h1>
                  <p className="text-gray-600 mb-6">{food.description}</p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-6">
                      <Button
                        onClick={handleLike}
                        variant={isLiked ? "default" : "outline"}
                        className="flex items-center gap-2"
                      >
                        <Heart className={`w-5 h-5 ${isLiked ? "fill-current" : ""}`} />
                        {likeCount} Likes
                      </Button>
                      <div className="flex items-center gap-1 text-gray-500">
                        <MessageCircle className="w-5 h-5" />
                        <span>{food.comments.length} Comments</span>
                      </div>
                    </div>

                    <Button size="lg" className="bg-orange-600 hover:bg-orange-700">
                      Order Now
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
                    rows={3}
                  />
                  <Button
                    onClick={handleSubmitComment}
                    disabled={!newComment.trim() || submittingComment}
                    className="flex items-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    {submittingComment ? "Posting..." : "Post Comment"}
                  </Button>
                </div>

                <Separator />

                {/* Comments List */}
                <div className="space-y-4">
                  {food.comments.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">
                      No comments yet. Be the first to share your thoughts!
                    </p>
                  ) : (
                    food.comments.map((comment) => (
                      <div key={comment.id} className="flex gap-3 p-3 bg-gray-50 rounded-lg">
                        <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                          <span className="text-sm font-medium">{comment.user.name.charAt(0).toUpperCase()}</span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium">{comment.user.name}</span>
                            <span className="text-sm text-gray-500">
                              {new Date(comment.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-gray-700">{comment.text}</p>
                        </div>
                      </div>
                    ))
                  )}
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
                    src={food.shop.avatar || "/placeholder.svg?height=60&width=60"}
                    alt={food.shop.name}
                    width={60}
                    height={60}
                    className="rounded-full"
                  />
                  <div>
                    <Link href={`/shops/${food.shop.id}`}>
                      <h3 className="font-bold text-lg hover:text-orange-600 cursor-pointer">{food.shop.name}</h3>
                    </Link>
                    <p className="text-sm text-gray-500">{food.shop.diningType}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Shop Owner */}
                <div>
                  <p className="text-sm text-gray-600">Owner: {food.shop.owner.name}</p>
                  <p className="text-sm text-gray-500">{food.shop.owner.email}</p>
                </div>

                <Separator />

                {/* Actions */}
                <div className="space-y-2">
                  <Button onClick={openMaps} variant="outline" className="w-full flex items-center gap-2">
                    <NavigationIcon className="w-4 h-4" />
                    Get Directions
                  </Button>
                  <Link href={`/shops/${food.shop.id}`}>
                    <Button variant="outline" className="w-full">
                      View Shop Profile
                    </Button>
                  </Link>
                  <Button className="w-full bg-green-600 hover:bg-green-700">
                    <Phone className="w-4 h-4 mr-2" />
                    Contact Shop
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Likes Section */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Liked by ({likeCount})</CardTitle>
              </CardHeader>
              <CardContent>
                {food.likes.length === 0 ? (
                  <p className="text-gray-500 text-sm">No likes yet</p>
                ) : (
                  <div className="space-y-2">
                    {food.likes.slice(0, 5).map((like) => (
                      <div key={like.id} className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center">
                          <span className="text-xs font-medium">{like.user.name.charAt(0).toUpperCase()}</span>
                        </div>
                        <span className="text-sm">{like.user.name}</span>
                      </div>
                    ))}
                    {food.likes.length > 5 && (
                      <p className="text-sm text-gray-500">+{food.likes.length - 5} more people liked this</p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
