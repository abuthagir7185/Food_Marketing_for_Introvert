"use client"

import { Input } from "@/components/ui/input"

import { useState } from "react"
import Navigation from "@/components/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Store, Users, AlertTriangle, CheckCircle, XCircle, Phone, Mail } from "lucide-react"

// Mock data
const pendingShops = [
  {
    id: 1,
    name: "New Taste Corner",
    owner: "Rajesh Kumar",
    phone: "+91 98765 43210",
    email: "rajesh@email.com",
    address: "456 Market Street, Sector 22",
    type: "restaurant",
    submittedAt: "2 hours ago",
  },
  {
    id: 2,
    name: "Street Food Express",
    owner: "Amit Singh",
    phone: "+91 87654 32109",
    email: "amit@email.com",
    address: "789 Food Lane, Near Metro",
    type: "cart",
    submittedAt: "1 day ago",
  },
]

const complaints = [
  {
    id: 1,
    customer: "Priya Sharma",
    shop: "Spice Garden",
    complaint: "Food quality was poor and service was very slow",
    severity: "high",
    submittedAt: "3 hours ago",
    status: "pending",
  },
  {
    id: 2,
    customer: "Rohit Verma",
    shop: "Tony's Pizza Cart",
    complaint: "Wrong order delivered and no response from shop",
    severity: "medium",
    submittedAt: "1 day ago",
    status: "investigating",
  },
]

export default function AdminDashboard() {
  const [shops, setShops] = useState(pendingShops)
  const [complaintsList, setComplaintsList] = useState(complaints)

  const handleShopApproval = (shopId: number, approved: boolean) => {
    setShops(shops.filter((shop) => shop.id !== shopId))
    alert(`Shop ${approved ? "approved" : "rejected"} successfully!`)
  }

  const inviteShopOwner = (method: "whatsapp" | "email", contact: string) => {
    const message = "You're invited to join FoodSpot! Register your shop and start reaching more customers."

    if (method === "whatsapp") {
      window.open(`https://wa.me/${contact.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(message)}`, "_blank")
    } else {
      window.open(`mailto:${contact}?subject=Invitation to join FoodSpot&body=${encodeURIComponent(message)}`, "_blank")
    }
  }

  const handleComplaint = (complaintId: number, action: "warn" | "ban" | "dismiss") => {
    setComplaintsList(
      complaintsList.map((complaint) =>
        complaint.id === complaintId
          ? { ...complaint, status: action === "dismiss" ? "resolved" : "action_taken" }
          : complaint,
      ),
    )

    if (action === "warn") {
      alert("Warning sent to shop owner")
    } else if (action === "ban") {
      alert("Shop has been banned")
    } else {
      alert("Complaint dismissed")
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation isLoggedIn={true} userType="admin" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
          <p className="text-gray-600">Manage shops, handle complaints, and oversee platform operations</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Pending Approvals</p>
                  <p className="text-3xl font-bold text-orange-600">{shops.length}</p>
                </div>
                <Store className="w-8 h-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Active Shops</p>
                  <p className="text-3xl font-bold text-green-600">127</p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Users</p>
                  <p className="text-3xl font-bold text-blue-600">2,543</p>
                </div>
                <Users className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Open Complaints</p>
                  <p className="text-3xl font-bold text-red-600">
                    {complaintsList.filter((c) => c.status === "pending").length}
                  </p>
                </div>
                <AlertTriangle className="w-8 h-8 text-red-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="shops" className="space-y-6">
          <TabsList>
            <TabsTrigger value="shops">Shop Approvals</TabsTrigger>
            <TabsTrigger value="complaints">Complaints</TabsTrigger>
            <TabsTrigger value="invite">Invite Shops</TabsTrigger>
          </TabsList>

          {/* Shop Approvals */}
          <TabsContent value="shops">
            <Card>
              <CardHeader>
                <CardTitle>Pending Shop Approvals</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {shops.map((shop) => (
                    <div key={shop.id} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-semibold text-lg">{shop.name}</h3>
                            <Badge variant="outline">
                              {shop.type === "cart" ? "🛒 Cart" : shop.type === "hotel" ? "🏨 Hotel" : "🍽️ Restaurant"}
                            </Badge>
                          </div>

                          <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-600">
                            <div>
                              <p>
                                <strong>Owner:</strong> {shop.owner}
                              </p>
                              <p>
                                <strong>Phone:</strong> {shop.phone}
                              </p>
                              <p>
                                <strong>Email:</strong> {shop.email}
                              </p>
                            </div>
                            <div>
                              <p>
                                <strong>Address:</strong> {shop.address}
                              </p>
                              <p>
                                <strong>Submitted:</strong> {shop.submittedAt}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2 ml-4">
                          <Button
                            size="sm"
                            onClick={() => handleShopApproval(shop.id, true)}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Approve
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => handleShopApproval(shop.id, false)}>
                            <XCircle className="w-4 h-4 mr-1" />
                            Reject
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}

                  {shops.length === 0 && (
                    <div className="text-center py-8 text-gray-500">No pending shop approvals</div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Complaints */}
          <TabsContent value="complaints">
            <Card>
              <CardHeader>
                <CardTitle>Customer Complaints</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {complaintsList.map((complaint) => (
                    <div key={complaint.id} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-semibold">{complaint.shop}</h3>
                            <Badge variant={complaint.severity === "high" ? "destructive" : "secondary"}>
                              {complaint.severity} priority
                            </Badge>
                            <Badge variant="outline">{complaint.status}</Badge>
                          </div>

                          <p className="text-gray-700 mb-2">{complaint.complaint}</p>

                          <div className="text-sm text-gray-500">
                            <span>
                              By {complaint.customer} • {complaint.submittedAt}
                            </span>
                          </div>
                        </div>

                        {complaint.status === "pending" && (
                          <div className="flex gap-2 ml-4">
                            <Button size="sm" variant="outline" onClick={() => handleComplaint(complaint.id, "warn")}>
                              Warn Shop
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleComplaint(complaint.id, "ban")}
                            >
                              Ban Shop
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => handleComplaint(complaint.id, "dismiss")}>
                              Dismiss
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Invite Shops */}
          <TabsContent value="invite">
            <Card>
              <CardHeader>
                <CardTitle>Invite Shop Owners</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h3 className="font-medium">Invite via WhatsApp</h3>
                      <div className="flex gap-2">
                        <Input placeholder="Enter phone number" />
                        <Button onClick={() => inviteShopOwner("whatsapp", "+91 98765 43210")}>
                          <Phone className="w-4 h-4 mr-1" />
                          Send
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="font-medium">Invite via Email</h3>
                      <div className="flex gap-2">
                        <Input placeholder="Enter email address" />
                        <Button onClick={() => inviteShopOwner("email", "shop@example.com")}>
                          <Mail className="w-4 h-4 mr-1" />
                          Send
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-medium text-blue-800 mb-2">Invitation Message Preview</h4>
                    <p className="text-blue-700 text-sm">
                      "You're invited to join FoodSpot! Register your shop and start reaching more customers. Our
                      platform helps local food businesses connect with hungry customers in their area."
                    </p>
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
