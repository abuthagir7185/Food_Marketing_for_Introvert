"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Heart, MapPin, Star, ShoppingBag } from "lucide-react"

interface Food {
  id: number
  name: string
  price: number
  image: string
  shop: {
    id: number
    name: string
    avatar: string
    type: "restaurant" | "cart" | "hotel"
    distance: number
    rating: number
  }
  likes: number
  isLiked: boolean
  description: string
}

interface FoodCardProps {
  food: Food
  onLike: () => void
}

export default function FoodCard({ food, onLike }: FoodCardProps) {
  const [isPreOrdering, setIsPreOrdering] = useState(false)

  const handlePreOrder = () => {
    setIsPreOrdering(true)
    // Simulate API call
    setTimeout(() => {
      setIsPreOrdering(false)
      alert("Pre-order placed! Pay cash on pickup.")
    }, 1000)
  }

  const getShopTypeIcon = (type: string) => {
    switch (type) {
      case "cart":
        return "🛒"
      case "hotel":
        return "🏨"
      case "restaurant":
        return "🍽️"
      default:
        return "🍽️"
    }
  }

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative">
        <Link href={`/food/${food.id}`}>
          <Image
            src={food.image || "/placeholder.svg"}
            alt={food.name}
            width={300}
            height={200}
            className="w-full h-48 object-cover cursor-pointer hover:scale-105 transition-transform"
          />
        </Link>

        {/* Like Button */}
        <Button
          variant="ghost"
          size="icon"
          className={`absolute top-2 right-2 rounded-full ${
            food.isLiked ? "text-red-500 bg-white/90" : "text-gray-600 bg-white/90"
          }`}
          onClick={onLike}
        >
          <Heart className={`w-5 h-5 ${food.isLiked ? "fill-current" : ""}`} />
        </Button>

        {/* Price Badge */}
        <Badge className="absolute bottom-2 left-2 bg-green-600 text-white">₹{food.price}</Badge>
      </div>

      <CardContent className="p-4">
        {/* Food Name */}
        <Link href={`/food/${food.id}`}>
          <h3 className="font-semibold text-lg mb-2 hover:text-orange-600 cursor-pointer">{food.name}</h3>
        </Link>

        {/* Description */}
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{food.description}</p>

        {/* Shop Info */}
        <Link href={`/shop/${food.shop.id}`}>
          <div className="flex items-center gap-2 mb-3 p-2 rounded-lg bg-gray-50 hover:bg-gray-100 cursor-pointer">
            <div className="relative">
              <Image
                src={food.shop.avatar || "/placeholder.svg"}
                alt={food.shop.name}
                width={40}
                height={40}
                className="rounded-full"
              />
              <span className="absolute -bottom-1 -right-1 text-xs">{getShopTypeIcon(food.shop.type)}</span>
            </div>
            <div className="flex-1">
              <p className="font-medium text-sm">{food.shop.name}</p>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <MapPin className="w-3 h-3" />
                <span>{food.shop.distance}km away</span>
                <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                <span>{food.shop.rating}</span>
              </div>
            </div>
          </div>
        </Link>

        {/* Actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 text-sm text-gray-500">
            <Heart className="w-4 h-4" />
            <span>{food.likes} likes</span>
          </div>

          <Button size="sm" onClick={handlePreOrder} disabled={isPreOrdering} className="flex items-center gap-1">
            <ShoppingBag className="w-4 h-4" />
            {isPreOrdering ? "Ordering..." : "Pre-Order"}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
