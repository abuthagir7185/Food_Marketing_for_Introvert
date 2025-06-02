// Mock data to simulate database
import { UserRole, ShopType, ShopStatus, OrderStatus, OrderType } from "@prisma/client"

// Users
export const users = [
  {
    id: "user-1",
    name: "Admin",
    email: "admin@foodspot.com",
    password: "$2a$10$8DxmY5OuoHY1RzZ0LI0vAOX8Cdgm9U3ZJfGKLxBkX.2.3kEHWUOlC", // RedHat123@*
    phone: "+91 9876543210",
    location: "Central Office",
    latitude: 28.6139,
    longitude: 77.209,
    role: UserRole.ADMIN,
    createdAt: new Date("2023-01-01"),
    updatedAt: new Date("2023-01-01"),
  },
  {
    id: "user-2",
    name: "Shop Owner 1",
    email: "shop1@example.com",
    password: "$2a$10$8DxmY5OuoHY1RzZ0LI0vAOX8Cdgm9U3ZJfGKLxBkX.2.3kEHWUOlC", // password123
    phone: "+91 9876543211",
    location: "Spice Market",
    latitude: 28.6239,
    longitude: 77.219,
    role: UserRole.SHOP_OWNER,
    createdAt: new Date("2023-01-02"),
    updatedAt: new Date("2023-01-02"),
  },
  {
    id: "user-3",
    name: "Shop Owner 2",
    email: "shop2@example.com",
    password: "$2a$10$8DxmY5OuoHY1RzZ0LI0vAOX8Cdgm9U3ZJfGKLxBkX.2.3kEHWUOlC", // password123
    phone: "+91 9876543212",
    location: "Food Street",
    latitude: 28.6339,
    longitude: 77.229,
    role: UserRole.SHOP_OWNER,
    createdAt: new Date("2023-01-03"),
    updatedAt: new Date("2023-01-03"),
  },
  {
    id: "user-4",
    name: "Customer 1",
    email: "customer1@example.com",
    password: "$2a$10$8DxmY5OuoHY1RzZ0LI0vAOX8Cdgm9U3ZJfGKLxBkX.2.3kEHWUOlC", // password123
    phone: "+91 8765432101",
    location: "Residential Area 1",
    latitude: 28.6439,
    longitude: 77.239,
    role: UserRole.CUSTOMER,
    createdAt: new Date("2023-01-04"),
    updatedAt: new Date("2023-01-04"),
  },
  {
    id: "user-5",
    name: "Customer 2",
    email: "customer2@example.com",
    password: "$2a$10$8DxmY5OuoHY1RzZ0LI0vAOX8Cdgm9U3ZJfGKLxBkX.2.3kEHWUOlC", // password123
    phone: "+91 8765432102",
    location: "Residential Area 2",
    latitude: 28.6539,
    longitude: 77.249,
    role: UserRole.CUSTOMER,
    createdAt: new Date("2023-01-05"),
    updatedAt: new Date("2023-01-05"),
  },
]

// Shops
export const shops = [
  {
    id: "shop-1",
    name: "Spice Garden",
    description: "Authentic Indian cuisine with a modern twist",
    address: "123 Spice Lane, Sector 15",
    landmark: "Opposite Central Park",
    latitude: 28.6239,
    longitude: 77.219,
    phone: "+91 9876543211",
    email: "spice@example.com",
    avatar: "/placeholder.svg?height=60&width=60",
    shopType: ShopType.RESTAURANT,
    deliveryAvailable: true,
    openTime: "10:00 AM",
    closeTime: "10:00 PM",
    status: ShopStatus.APPROVED,
    warningCount: 0,
    ownerId: "user-2",
    createdAt: new Date("2023-01-02"),
    updatedAt: new Date("2023-01-02"),
  },
  {
    id: "shop-2",
    name: "Tony's Pizza Cart",
    description: "Quick and delicious street food from around the world",
    address: "456 Market Street, Near City Mall",
    landmark: "Next to City Mall",
    latitude: 28.6339,
    longitude: 77.229,
    phone: "+91 9876543212",
    email: "tony@example.com",
    avatar: "/placeholder.svg?height=60&width=60",
    shopType: ShopType.CART,
    deliveryAvailable: false,
    openTime: "11:00 AM",
    closeTime: "9:00 PM",
    status: ShopStatus.APPROVED,
    warningCount: 0,
    ownerId: "user-3",
    createdAt: new Date("2023-01-03"),
    updatedAt: new Date("2023-01-03"),
  },
  {
    id: "shop-3",
    name: "South Indian Delights",
    description: "Authentic South Indian cuisine",
    address: "789 Food Street, Sector 22",
    landmark: "Near Metro Station",
    latitude: 28.6439,
    longitude: 77.239,
    phone: "+91 9876543213",
    email: "south@example.com",
    avatar: "/placeholder.svg?height=60&width=60",
    shopType: ShopType.RESTAURANT,
    deliveryAvailable: true,
    openTime: "8:00 AM",
    closeTime: "10:00 PM",
    status: ShopStatus.APPROVED,
    warningCount: 0,
    ownerId: "user-2",
    createdAt: new Date("2023-01-04"),
    updatedAt: new Date("2023-01-04"),
  },
]

// Foods
export const foods = [
  {
    id: "food-1",
    name: "Chicken Biryani",
    description: "Aromatic basmati rice cooked with tender chicken and traditional spices",
    price: 250,
    image: "/placeholder.svg?height=200&width=300",
    isAvailable: true,
    isDeleted: false,
    deletedAt: null,
    shopId: "shop-1",
    createdAt: new Date("2023-01-02"),
    updatedAt: new Date("2023-01-02"),
  },
  {
    id: "food-2",
    name: "Margherita Pizza",
    description: "Fresh mozzarella, tomato sauce, and basil on crispy thin crust",
    price: 180,
    image: "/placeholder.svg?height=200&width=300",
    isAvailable: true,
    isDeleted: false,
    deletedAt: null,
    shopId: "shop-2",
    createdAt: new Date("2023-01-03"),
    updatedAt: new Date("2023-01-03"),
  },
  {
    id: "food-3",
    name: "Masala Dosa",
    description: "Crispy rice crepe filled with spiced potato curry, served with chutneys",
    price: 120,
    image: "/placeholder.svg?height=200&width=300",
    isAvailable: true,
    isDeleted: false,
    deletedAt: null,
    shopId: "shop-3",
    createdAt: new Date("2023-01-04"),
    updatedAt: new Date("2023-01-04"),
  },
  {
    id: "food-4",
    name: "Butter Chicken",
    description: "Tender chicken pieces in a rich, creamy tomato sauce",
    price: 280,
    image: "/placeholder.svg?height=200&width=300",
    isAvailable: true,
    isDeleted: false,
    deletedAt: null,
    shopId: "shop-1",
    createdAt: new Date("2023-01-05"),
    updatedAt: new Date("2023-01-05"),
  },
  {
    id: "food-5",
    name: "Pepperoni Pizza",
    description: "Classic pizza topped with pepperoni slices and cheese",
    price: 220,
    image: "/placeholder.svg?height=200&width=300",
    isAvailable: true,
    isDeleted: false,
    deletedAt: null,
    shopId: "shop-2",
    createdAt: new Date("2023-01-06"),
    updatedAt: new Date("2023-01-06"),
  },
]

// Reviews
export const reviews = [
  {
    id: "review-1",
    comment: "Amazing biryani! The chicken was so tender and the rice was perfectly cooked.",
    userId: "user-4",
    foodId: "food-1",
    likes: 12,
    createdAt: new Date("2023-01-10"),
    updatedAt: new Date("2023-01-10"),
  },
  {
    id: "review-2",
    comment: "Best pizza in the area. The portion size is also very good for the price.",
    userId: "user-5",
    foodId: "food-2",
    likes: 8,
    createdAt: new Date("2023-01-11"),
    updatedAt: new Date("2023-01-11"),
  },
  {
    id: "review-3",
    comment: "Authentic South Indian taste. Loved the dosa and chutneys!",
    userId: "user-4",
    foodId: "food-3",
    likes: 15,
    createdAt: new Date("2023-01-12"),
    updatedAt: new Date("2023-01-12"),
  },
]

// Likes
export const likes = [
  {
    userId: "user-4",
    foodId: "food-1",
    createdAt: new Date("2023-01-10"),
  },
  {
    userId: "user-5",
    foodId: "food-1",
    createdAt: new Date("2023-01-11"),
  },
  {
    userId: "user-4",
    foodId: "food-2",
    createdAt: new Date("2023-01-12"),
  },
  {
    userId: "user-5",
    foodId: "food-3",
    createdAt: new Date("2023-01-13"),
  },
]

// Orders
export const orders = [
  {
    id: "order-1",
    userId: "user-4",
    status: OrderStatus.COMPLETED,
    totalAmount: 250,
    orderType: OrderType.TAKEAWAY,
    pickupTime: new Date("2023-01-15"),
    createdAt: new Date("2023-01-14"),
    updatedAt: new Date("2023-01-15"),
  },
  {
    id: "order-2",
    userId: "user-5",
    status: OrderStatus.PENDING,
    totalAmount: 400,
    orderType: OrderType.DELIVERY,
    pickupTime: new Date("2023-01-20"),
    createdAt: new Date("2023-01-19"),
    updatedAt: new Date("2023-01-19"),
  },
]

// Order Items
export const orderItems = [
  {
    id: "item-1",
    orderId: "order-1",
    foodId: "food-1",
    quantity: 1,
    price: 250,
    notes: "Extra spicy",
  },
  {
    id: "item-2",
    orderId: "order-2",
    foodId: "food-2",
    quantity: 1,
    price: 180,
    notes: "",
  },
  {
    id: "item-3",
    orderId: "order-2",
    foodId: "food-4",
    quantity: 1,
    price: 220,
    notes: "No onions",
  },
]

// Combos
export const combos = [
  {
    id: "combo-1",
    name: "Spice Garden Special",
    description: "Biryani + Butter Chicken at a special price",
    price: 480,
    discount: 50,
    isAvailable: true,
    shopId: "shop-1",
    createdAt: new Date("2023-01-05"),
    updatedAt: new Date("2023-01-05"),
    expiresAt: new Date("2023-12-31"),
  },
  {
    id: "combo-2",
    name: "Pizza Party",
    description: "2 Pizzas + Garlic Bread",
    price: 350,
    discount: 30,
    isAvailable: true,
    shopId: "shop-2",
    createdAt: new Date("2023-01-06"),
    updatedAt: new Date("2023-01-06"),
    expiresAt: new Date("2023-12-31"),
  },
]

// Combo Foods
export const comboFoods = [
  {
    comboId: "combo-1",
    foodId: "food-1",
    quantity: 1,
  },
  {
    comboId: "combo-1",
    foodId: "food-4",
    quantity: 1,
  },
  {
    comboId: "combo-2",
    foodId: "food-2",
    quantity: 2,
  },
]

// Notifications
export const notifications = [
  {
    id: "notif-1",
    userId: "user-4",
    title: "New combo at Spice Garden!",
    message: "Check out the new Spice Garden Special combo. Limited time offer!",
    isRead: false,
    type: "COMBO",
    createdAt: new Date("2023-01-05"),
  },
  {
    id: "notif-2",
    userId: "user-5",
    title: "Your order is ready!",
    message: "Your order #order-1 is ready for pickup.",
    isRead: true,
    type: "ORDER",
    createdAt: new Date("2023-01-15"),
  },
]

// Complaints
export const complaints = [
  {
    id: "complaint-1",
    userId: "user-4",
    shopId: "shop-2",
    message: "Food quality was poor and service was very slow",
    severity: "HIGH",
    status: "PENDING",
    createdAt: new Date("2023-01-16"),
    updatedAt: new Date("2023-01-16"),
  },
  {
    id: "complaint-2",
    userId: "user-5",
    shopId: "shop-1",
    message: "Wrong order delivered and no response from shop",
    severity: "MEDIUM",
    status: "INVESTIGATING",
    createdAt: new Date("2023-01-17"),
    updatedAt: new Date("2023-01-17"),
  },
]
