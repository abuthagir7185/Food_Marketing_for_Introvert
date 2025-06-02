import { compare, hash } from "bcryptjs"
import {
  users,
  shops,
  foods,
  reviews,
  likes,
  orders,
  orderItems,
  combos,
  comboFoods,
  notifications,
  complaints,
} from "./mock-data"

// Helper function to generate IDs
const generateId = (prefix: string) => {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`
}

// Helper function to calculate distance between two points
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371 // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

// User operations
export const userService = {
  findByEmail: (email: string) => {
    return users.find((user) => user.email === email)
  },

  findById: (id: string) => {
    return users.find((user) => user.id === id)
  },

  create: async (userData: any) => {
    const hashedPassword = await hash(userData.password, 10)
    const newUser = {
      id: generateId("user"),
      ...userData,
      password: hashedPassword,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    users.push(newUser)
    return newUser
  },

  verifyPassword: async (plainPassword: string, hashedPassword: string) => {
    return await compare(plainPassword, hashedPassword)
  },
}

// Shop operations
export const shopService = {
  findAll: (filters: any = {}) => {
    let result = [...shops]

    if (filters.status) {
      result = result.filter((shop) => shop.status === filters.status)
    }

    if (filters.type) {
      result = result.filter((shop) => shop.shopType === filters.type)
    }

    // Add foods and combos to each shop
    return result.map((shop) => ({
      ...shop,
      foods: foods.filter((food) => food.shopId === shop.id && food.isAvailable && !food.isDeleted).slice(0, 3),
      combos: combos
        .filter((combo) => combo.shopId === shop.id && combo.isAvailable && new Date(combo.expiresAt) > new Date())
        .slice(0, 1),
    }))
  },

  findById: (id: string) => {
    const shop = shops.find((shop) => shop.id === id)
    if (!shop) return null

    return {
      ...shop,
      foods: foods.filter((food) => food.shopId === id && !food.isDeleted),
      combos: combos
        .filter((combo) => combo.shopId === id && combo.isAvailable)
        .map((combo) => ({
          ...combo,
          foods: comboFoods
            .filter((cf) => cf.comboId === combo.id)
            .map((cf) => ({
              food: foods.find((f) => f.id === cf.foodId),
              quantity: cf.quantity,
            })),
        })),
    }
  },

  findByOwnerId: (ownerId: string) => {
    return shops.find((shop) => shop.ownerId === ownerId)
  },

  create: (shopData: any) => {
    const newShop = {
      id: generateId("shop"),
      ...shopData,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    shops.push(newShop)
    return newShop
  },

  update: (id: string, shopData: any) => {
    const index = shops.findIndex((shop) => shop.id === id)
    if (index === -1) return null

    const updatedShop = {
      ...shops[index],
      ...shopData,
      updatedAt: new Date(),
    }
    shops[index] = updatedShop
    return updatedShop
  },
}

// Food operations
export const foodService = {
  findAll: (filters: any = {}) => {
    let result = [...foods]

    if (filters.shopId) {
      result = result.filter((food) => food.shopId === filters.shopId)
    }

    if (filters.isAvailable !== undefined) {
      result = result.filter((food) => food.isAvailable === filters.isAvailable)
    }

    if (filters.isDeleted !== undefined) {
      result = result.filter((food) => food.isDeleted === filters.isDeleted)
    }

    // Add shop, likes, and reviews to each food
    return result.map((food) => {
      const shop = shops.find((s) => s.id === food.shopId)
      const foodLikes = likes.filter((like) => like.foodId === food.id)
      const foodReviews = reviews
        .filter((review) => review.foodId === food.id)
        .map((review) => ({
          ...review,
          user: users.find((u) => u.id === review.userId),
        }))
        .slice(0, 2)

      return {
        ...food,
        shop,
        likes: foodLikes,
        reviews: foodReviews,
        _count: {
          likes: foodLikes.length,
        },
      }
    })
  },

  findById: (id: string) => {
    const food = foods.find((food) => food.id === id)
    if (!food) return null

    const shop = shops.find((s) => s.id === food.shopId)
    const foodLikes = likes.filter((like) => like.foodId === food.id)
    const foodReviews = reviews
      .filter((review) => review.foodId === food.id)
      .map((review) => ({
        ...review,
        user: users.find((u) => u.id === review.userId),
      }))

    return {
      ...food,
      shop,
      likes: foodLikes,
      reviews: foodReviews,
      _count: {
        likes: foodLikes.length,
      },
    }
  },

  create: (foodData: any) => {
    const newFood = {
      id: generateId("food"),
      ...foodData,
      isAvailable: true,
      isDeleted: false,
      deletedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    foods.push(newFood)
    return newFood
  },

  update: (id: string, foodData: any) => {
    const index = foods.findIndex((food) => food.id === id)
    if (index === -1) return null

    const updatedFood = {
      ...foods[index],
      ...foodData,
      updatedAt: new Date(),
    }
    foods[index] = updatedFood
    return updatedFood
  },

  delete: (id: string) => {
    const index = foods.findIndex((food) => food.id === id)
    if (index === -1) return null

    const deletedFood = {
      ...foods[index],
      isDeleted: true,
      deletedAt: new Date(),
      updatedAt: new Date(),
    }
    foods[index] = deletedFood
    return deletedFood
  },
}

// Like operations
export const likeService = {
  findByUserAndFood: (userId: string, foodId: string) => {
    return likes.find((like) => like.userId === userId && like.foodId === foodId)
  },

  create: (userId: string, foodId: string) => {
    const newLike = {
      userId,
      foodId,
      createdAt: new Date(),
    }
    likes.push(newLike)
    return newLike
  },

  delete: (userId: string, foodId: string) => {
    const index = likes.findIndex((like) => like.userId === userId && like.foodId === foodId)
    if (index === -1) return null

    const deletedLike = likes[index]
    likes.splice(index, 1)
    return deletedLike
  },
}

// Review operations
export const reviewService = {
  create: (reviewData: any) => {
    const newReview = {
      id: generateId("review"),
      ...reviewData,
      likes: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    reviews.push(newReview)
    return {
      ...newReview,
      user: users.find((u) => u.id === reviewData.userId),
    }
  },
}

// Order operations
export const orderService = {
  findByUser: (userId: string, status?: string) => {
    let userOrders = orders.filter((order) => order.userId === userId)

    if (status) {
      userOrders = userOrders.filter((order) => order.status === status)
    }

    return userOrders.map((order) => {
      const items = orderItems
        .filter((item) => item.orderId === order.id)
        .map((item) => {
          const food = foods.find((f) => f.id === item.foodId)
          return {
            ...item,
            food: {
              ...food,
              shop: shops.find((s) => s.id === food?.shopId),
            },
          }
        })

      return {
        ...order,
        items,
      }
    })
  },

  create: (orderData: any) => {
    const newOrder = {
      id: generateId("order"),
      ...orderData,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    orders.push(newOrder)

    // Create order items
    const items = orderData.items.map((item: any) => {
      const newItem = {
        id: generateId("item"),
        orderId: newOrder.id,
        ...item,
      }
      orderItems.push(newItem)
      return newItem
    })

    return {
      ...newOrder,
      items,
    }
  },
}

// Combo operations
export const comboService = {
  create: (comboData: any) => {
    const newCombo = {
      id: generateId("combo"),
      ...comboData,
      isAvailable: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    combos.push(newCombo)

    // Create combo foods
    const foods = comboData.foods.map((item: any) => {
      const newComboFood = {
        comboId: newCombo.id,
        foodId: item.foodId,
        quantity: item.quantity || 1,
      }
      comboFoods.push(newComboFood)
      return newComboFood
    })

    return {
      ...newCombo,
      foods: foods.map((cf) => ({
        food: foodService.findById(cf.foodId),
        quantity: cf.quantity,
      })),
    }
  },
}

// Notification operations
export const notificationService = {
  findByUser: (userId: string) => {
    return notifications.filter((notif) => notif.userId === userId)
  },

  create: (notificationData: any) => {
    const newNotification = {
      id: generateId("notif"),
      ...notificationData,
      isRead: false,
      createdAt: new Date(),
    }
    notifications.push(newNotification)
    return newNotification
  },

  createMany: (notificationsData: any[]) => {
    const newNotifications = notificationsData.map((data) => {
      const newNotification = {
        id: generateId("notif"),
        ...data,
        isRead: false,
        createdAt: new Date(),
      }
      notifications.push(newNotification)
      return newNotification
    })
    return newNotifications
  },
}

// Complaint operations
export const complaintService = {
  findAll: (filters: any = {}) => {
    let result = [...complaints]

    if (filters.status) {
      result = result.filter((complaint) => complaint.status === filters.status)
    }

    return result.map((complaint) => ({
      ...complaint,
      user: users.find((u) => u.id === complaint.userId),
    }))
  },

  create: (complaintData: any) => {
    const newComplaint = {
      id: generateId("complaint"),
      ...complaintData,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    complaints.push(newComplaint)
    return newComplaint
  },

  update: (id: string, complaintData: any) => {
    const index = complaints.findIndex((complaint) => complaint.id === id)
    if (index === -1) return null

    const updatedComplaint = {
      ...complaints[index],
      ...complaintData,
      updatedAt: new Date(),
    }
    complaints[index] = updatedComplaint
    return updatedComplaint
  },
}
