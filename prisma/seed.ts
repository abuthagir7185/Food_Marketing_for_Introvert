import { PrismaClient, UserRole, ShopType, ShopStatus } from "@prisma/client"
import * as bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  // Create admin user
  const adminPassword = await bcrypt.hash("RedHat123@*", 10)
  const admin = await prisma.user.upsert({
    where: { email: "admin@foodspot.com" },
    update: {},
    create: {
      name: "Admin",
      email: "admin@foodspot.com",
      password: adminPassword,
      role: UserRole.ADMIN,
    },
  })

  console.log("Admin created:", admin)

  // Create shop owners
  const shopOwners = []
  for (let i = 1; i <= 5; i++) {
    const password = await bcrypt.hash("password123", 10)
    const owner = await prisma.user.upsert({
      where: { email: `shop${i}@example.com` },
      update: {},
      create: {
        name: `Shop Owner ${i}`,
        email: `shop${i}@example.com`,
        password,
        phone: `+91 9876543${210 + i}`,
        role: UserRole.SHOP_OWNER,
      },
    })
    shopOwners.push(owner)
  }

  console.log("Shop owners created:", shopOwners.length)

  // Create shops
  const shopTypes = [ShopType.RESTAURANT, ShopType.CART, ShopType.HOTEL, ShopType.MULTICUISINE, ShopType.RESTAURANT]
  const shopNames = ["Spice Garden", "Street Food Express", "Royal Dining", "Fusion Flavors", "Coastal Delights"]
  const shopDescriptions = [
    "Authentic Indian cuisine with a modern twist",
    "Quick and delicious street food from around the world",
    "Luxury dining experience with royal ambiance",
    "Fusion of multiple cuisines for a unique taste",
    "Fresh seafood and coastal specialties",
  ]
  const shopAddresses = [
    "123 Spice Lane, Sector 15",
    "456 Market Street, Near City Mall",
    "789 Royal Avenue, Luxury District",
    "101 Fusion Road, Cultural Center",
    "202 Beach Road, Coastal Area",
  ]
  const shopLandmarks = [
    "Opposite Central Park",
    "Next to City Mall",
    "Near Grand Hotel",
    "Behind Cultural Museum",
    "Beside Ocean View",
  ]
  const shopAvatars = [
    "/images/shop-restaurant.png",
    "/images/shop-cart.png",
    "/images/shop-hotel.png",
    "/images/shop-multicuisine.png",
    "/images/shop-restaurant-2.png",
  ]

  const shops = []
  for (let i = 0; i < 5; i++) {
    const shop = await prisma.shop.upsert({
      where: { ownerId: shopOwners[i].id },
      update: {},
      create: {
        name: shopNames[i],
        description: shopDescriptions[i],
        address: shopAddresses[i],
        landmark: shopLandmarks[i],
        avatar: shopAvatars[i],
        shopType: shopTypes[i],
        deliveryAvailable: i % 2 === 0, // Every other shop offers delivery
        openTime: "10:00 AM",
        closeTime: "10:00 PM",
        status: i < 3 ? ShopStatus.APPROVED : ShopStatus.PENDING, // First 3 shops are approved
        latitude: 28.6139 + Math.random() * 0.05,
        longitude: 77.209 + Math.random() * 0.05,
        owner: { connect: { id: shopOwners[i].id } },
      },
    })
    shops.push(shop)
  }

  console.log("Shops created:", shops.length)

  // Create food items for each shop
  const foodCategories = [
    ["Biryani", "Curry", "Naan", "Tandoori", "Dessert"],
    ["Burger", "Sandwich", "Wrap", "Fries", "Shake"],
    ["Steak", "Pasta", "Soup", "Salad", "Cake"],
    ["Sushi", "Pizza", "Taco", "Noodles", "Ice Cream"],
    ["Fish Curry", "Prawn Fry", "Crab Masala", "Seafood Platter", "Coconut Dessert"],
  ]

  const foodDescriptions = [
    "Aromatic basmati rice cooked with tender meat and traditional spices",
    "Delicious patty with fresh vegetables and special sauce",
    "Premium cut cooked to perfection with side vegetables",
    "Fresh ingredients combined for an international taste experience",
    "Catch of the day prepared with coastal spices",
  ]

  const foodPrices = [
    [250, 180, 40, 220, 120],
    [120, 100, 150, 80, 90],
    [450, 280, 150, 180, 220],
    [350, 280, 180, 220, 150],
    [280, 320, 380, 450, 180],
  ]

  const foodImages = [
    "/images/biryani.png",
    "/images/burger.png",
    "/images/steak.png",
    "/images/sushi.png",
    "/images/fish-curry.png",
  ]

  let allFoods = []
  for (let i = 0; i < shops.length; i++) {
    const shopFoods = []
    for (let j = 0; j < 5; j++) {
      const food = await prisma.food.create({
        data: {
          name: foodCategories[i][j],
          description: `${foodDescriptions[i]} - ${foodCategories[i][j]} special`,
          price: foodPrices[i][j],
          image: foodImages[j % foodImages.length],
          shop: { connect: { id: shops[i].id } },
        },
      })
      shopFoods.push(food)
    }
    allFoods = [...allFoods, ...shopFoods]

    // Create combo for each shop
    await prisma.combo.create({
      data: {
        name: `${shops[i].name} Special Combo`,
        description: `Get our best items at a special price`,
        price: foodPrices[i][0] + foodPrices[i][1] - 50, // Discount of 50
        discount: 50,
        shop: { connect: { id: shops[i].id } },
        foods: {
          create: [
            { food: { connect: { id: shopFoods[0].id } }, quantity: 1 },
            { food: { connect: { id: shopFoods[1].id } }, quantity: 1 },
          ],
        },
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      },
    })
  }

  console.log("Foods created:", allFoods.length)

  // Create customers
  const customers = []
  for (let i = 1; i <= 10; i++) {
    const password = await bcrypt.hash("password123", 10)
    const customer = await prisma.user.create({
      data: {
        name: `Customer ${i}`,
        email: `customer${i}@example.com`,
        password,
        phone: `+91 8765432${100 + i}`,
        location: `Location ${i}`,
        latitude: 28.6139 + Math.random() * 0.1,
        longitude: 77.209 + Math.random() * 0.1,
        role: UserRole.CUSTOMER,
      },
    })
    customers.push(customer)
  }

  console.log("Customers created:", customers.length)

  // Create reviews and likes
  for (let i = 0; i < 20; i++) {
    const randomCustomer = customers[Math.floor(Math.random() * customers.length)]
    const randomFood = allFoods[Math.floor(Math.random() * allFoods.length)]

    await prisma.review.create({
      data: {
        comment: `This ${randomFood.name} is ${Math.random() > 0.3 ? "amazing" : "good"}! ${Math.random() > 0.5 ? "Will order again." : "Great value for money."}`,
        user: { connect: { id: randomCustomer.id } },
        food: { connect: { id: randomFood.id } },
        likes: Math.floor(Math.random() * 10),
      },
    })

    // Add likes
    if (Math.random() > 0.3) {
      try {
        await prisma.like.create({
          data: {
            user: { connect: { id: randomCustomer.id } },
            food: { connect: { id: randomFood.id } },
          },
        })
      } catch (e) {
        // Skip if like already exists
      }
    }
  }

  console.log("Reviews and likes created")

  // Create some orders
  for (let i = 0; i < 15; i++) {
    const randomCustomer = customers[Math.floor(Math.random() * customers.length)]
    const randomShop = shops[Math.floor(Math.random() * shops.length)]
    const shopFoods = allFoods.filter((food) => food.shopId === randomShop.id)

    const orderItems = []
    const itemCount = Math.floor(Math.random() * 3) + 1
    let totalAmount = 0

    for (let j = 0; j < itemCount; j++) {
      const randomFood = shopFoods[Math.floor(Math.random() * shopFoods.length)]
      const quantity = Math.floor(Math.random() * 2) + 1
      const price = randomFood.price * quantity
      totalAmount += price

      orderItems.push({
        food: { connect: { id: randomFood.id } },
        quantity,
        price,
      })
    }

    await prisma.order.create({
      data: {
        user: { connect: { id: randomCustomer.id } },
        totalAmount,
        orderType: randomShop.deliveryAvailable && Math.random() > 0.5 ? "DELIVERY" : "TAKEAWAY",
        status: ["PENDING", "CONFIRMED", "READY", "COMPLETED"][Math.floor(Math.random() * 4)],
        pickupTime: new Date(Date.now() + Math.floor(Math.random() * 24) * 60 * 60 * 1000),
        items: {
          create: orderItems,
        },
      },
    })
  }

  console.log("Orders created")

  // Create notifications
  for (let i = 0; i < customers.length; i++) {
    const notificationCount = Math.floor(Math.random() * 3) + 1

    for (let j = 0; j < notificationCount; j++) {
      const randomShop = shops[Math.floor(Math.random() * shops.length)]

      await prisma.notification.create({
        data: {
          user: { connect: { id: customers[i].id } },
          title: `New combo at ${randomShop.name}!`,
          message: `Check out the new special combo at ${randomShop.name}. Limited time offer!`,
          type: "COMBO",
          isRead: Math.random() > 0.7,
        },
      })
    }
  }

  console.log("Notifications created")

  // Create some complaints
  const complaintMessages = [
    "Food quality was poor and not as advertised",
    "Delivery was extremely late without any updates",
    "Staff was rude and unhelpful",
    "Found foreign object in food",
    "Wrong order delivered and no resolution provided",
  ]

  const severities = ["LOW", "MEDIUM", "HIGH"]
  const statuses = ["PENDING", "INVESTIGATING", "RESOLVED"]

  for (let i = 0; i < 5; i++) {
    const randomCustomer = customers[Math.floor(Math.random() * customers.length)]
    const randomShop = shops[Math.floor(Math.random() * shops.length)]

    await prisma.complaint.create({
      data: {
        user: { connect: { id: randomCustomer.id } },
        shopId: randomShop.id,
        message: complaintMessages[i],
        severity: severities[Math.floor(Math.random() * severities.length)],
        status: statuses[Math.floor(Math.random() * statuses.length)],
      },
    })
  }

  console.log("Complaints created")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
