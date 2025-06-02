"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Switch } from "@/components/ui/switch"
import { ImagePlus } from "lucide-react"
import Navigation from "@/components/navigation"
import { foodService } from "@/lib/mock-db-service"
import { shops } from "@/lib/mock-data"

export default function AddFoodPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    isAvailable: true,
  })
  const [image, setImage] = useState<string | null>(null)
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSwitchChange = (checked: boolean) => {
    setFormData((prev) => ({ ...prev, isAvailable: checked }))
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      // In a real app, we would upload the image to a storage service
      // For now, we'll just use a placeholder
      setImage("/placeholder.svg?height=200&width=300")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    try {
      // In a real app, we would get the shop ID from the session
      const shopId = shops[0].id // Using the first shop as the current user's shop

      // Validate price
      const price = Number.parseFloat(formData.price)
      if (isNaN(price) || price <= 0) {
        throw new Error("Please enter a valid price")
      }

      // Create food item
      const newFood = foodService.create({
        name: formData.name,
        description: formData.description,
        price,
        image: image || "/placeholder.svg?height=200&width=300",
        shopId,
      })

      router.push("/shop/dashboard")
    } catch (error: any) {
      setError(error.message)
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation isLoggedIn={true} userType="shop_owner" />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Add New Food Item</CardTitle>
            <p className="text-gray-600">Add details about your food item to showcase it to customers</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Food Name</Label>
                <Input id="name" name="name" value={formData.name} onChange={handleChange} required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe your food item, ingredients, taste, etc."
                  rows={3}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">Price (₹)</Label>
                <Input
                  id="price"
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.price}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="image">Food Image</Label>
                <div className="flex items-center gap-4">
                  <div className="border border-dashed border-gray-300 rounded-lg p-4 flex flex-col items-center justify-center w-40 h-40">
                    {image ? (
                      <img src={image || "/placeholder.svg"} alt="Food preview" className="max-h-full object-cover" />
                    ) : (
                      <>
                        <ImagePlus className="w-8 h-8 text-gray-400 mb-2" />
                        <p className="text-sm text-gray-500">Upload Image</p>
                      </>
                    )}
                  </div>
                  <Input id="image" type="file" accept="image/*" onChange={handleImageChange} className="max-w-xs" />
                </div>
                <p className="text-xs text-gray-500">Recommended size: 600x400 pixels. Max file size: 2MB.</p>
              </div>

              <div className="flex items-center space-x-2">
                <Switch id="isAvailable" checked={formData.isAvailable} onCheckedChange={handleSwitchChange} />
                <Label htmlFor="isAvailable">Available for ordering</Label>
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="flex justify-end gap-4">
                <Button type="button" variant="outline" onClick={() => router.back()}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? "Adding..." : "Add Food Item"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
