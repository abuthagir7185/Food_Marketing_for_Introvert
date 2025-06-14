import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

// Add new food item
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    
    if (!user || user.role !== 'SHOP_OWNER') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    const { name, description, image, price, isCombo, notifyRadius, notificationMessage } = await req.json();
    
    // Get the user's shop
    const shop = await prisma.shop.findUnique({
      where: { ownerId: user.id },
    });
    
    if (!shop) {
      return NextResponse.json(
        { error: 'Shop not found' },
        { status: 404 }
      );
    }
    
    // Check if shop is approved
    if (shop.status !== 'APPROVED') {
      return NextResponse.json(
        { error: 'Shop is not approved yet' },
        { status: 403 }
      );
    }
    
    // Create food item
    const foodItem = await prisma.foodItem.create({
      data: {
        name,
        description,
        image,
        price: parseFloat(price),
        isCombo: isCombo || false,
        shopId: shop.id,
      },
    });
    
    // Create notification if it's a combo and notification info is provided
    if (isCombo && notifyRadius && notificationMessage) {
      // Set expiration date (24 hours from now)
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 24);
      
      await prisma.notification.create({
        data: {
          foodItemId: foodItem.id,
          radius: parseFloat(notifyRadius),
          message: notificationMessage,
          expiresAt,
        },
      });
    }
    
    return NextResponse.json(foodItem);
  } catch (error) {
    console.error('Error creating food item:', error);
    return NextResponse.json(
      { error: 'Failed to create food item' },
      { status: 500 }
    );
  }
}

// Get food items with filtering options
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const shopId = searchParams.get('shopId');
    const isCombo = searchParams.get('isCombo');
    const latitude = searchParams.get('latitude');
    const longitude = searchParams.get('longitude');
    const radius = searchParams.get('radius') ? parseFloat(searchParams.get('radius')!) : 25;
    const sortBy = searchParams.get('sortBy') || 'distance'; // distance, likes, price
    const sortOrder = searchParams.get('sortOrder') || 'asc';
    
    let whereClause: any = {};
    
    if (shopId) {
      whereClause.shopId = shopId;
    }
    
    if (isCombo === 'true') {
      whereClause.isCombo = true;
    } else if (isCombo === 'false') {
      whereClause.isCombo = false;
    }
    
    // Get food items with their shops
    const foodItems = await prisma.foodItem.findMany({
      where: whereClause,
      include: {
        shop: true,
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
      },
    });
    
    // If latitude and longitude are provided, calculate distance and filter by radius
    if (latitude && longitude) {
      const lat = parseFloat(latitude);
      const lng = parseFloat(longitude);
      
      // Calculate distance for each food item's shop
      const foodItemsWithDistance = foodItems.map(item => {
        const distance = calculateHaversineDistance(
          lat, lng,
          item.shop.latitude, item.shop.longitude
        );
        
        return { ...item, distance };
      });
      
      // Filter by radius
      const filteredItems = foodItemsWithDistance.filter(item => item.distance <= radius);
      
      // Sort items
      let sortedItems;
      
      if (sortBy === 'distance') {
        sortedItems = filteredItems.sort((a, b) => 
          sortOrder === 'asc' ? a.distance - b.distance : b.distance - a.distance
        );
      } else if (sortBy === 'likes') {
        sortedItems = filteredItems.sort((a, b) => 
          sortOrder === 'asc' ? a._count.likes - b._count.likes : b._count.likes - a._count.likes
        );
      } else if (sortBy === 'price') {
        sortedItems = filteredItems.sort((a, b) => 
          sortOrder === 'asc' ? a.price - b.price : b.price - a.price
        );
      } else {
        sortedItems = filteredItems;
      }
      
      return NextResponse.json(sortedItems);
    }
    
    return NextResponse.json(foodItems);
  } catch (error) {
    console.error('Error fetching food items:', error);
    return NextResponse.json(
      { error: 'Failed to fetch food items' },
      { status: 500 }
    );
  }
}

// Helper function to calculate distance using Haversine formula
function calculateHaversineDistance(
  lat1: number, lon1: number,
  lat2: number, lon2: number
): number {
  const R = 6371; // Radius of the Earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c; // Distance in km
  
  return distance;
}