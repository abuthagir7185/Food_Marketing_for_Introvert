import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

// Create a new shop
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    
    if (!user || user.role !== 'SHOP_OWNER') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    const { name, latitude, longitude, diningType, avatar } = await req.json();
    
    if (!name || !latitude || !longitude) {
      return NextResponse.json(
        { error: 'Name and location are required' },
        { status: 400 }
      );
    }
    
    // Check if user already has a shop
    const existingShop = await prisma.shop.findUnique({
      where: { ownerId: user.id },
    });
    
    if (existingShop) {
      return NextResponse.json(
        { error: 'You already have a registered shop' },
        { status: 400 }
      );
    }
    
    const shop = await prisma.shop.create({
      data: {
        name,
        ownerId: user.id,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        diningType,
        avatar,
        status: 'PENDING',
      },
    });
    
    return NextResponse.json(shop);
  } catch (error) {
    console.error('Error creating shop:', error);
    return NextResponse.json(
      { error: 'Failed to create shop' },
      { status: 500 }
    );
  }
}

// Get all shops (with filters)
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const latitude = searchParams.get('latitude');
    const longitude = searchParams.get('longitude');
    const radius = searchParams.get('radius') ? parseFloat(searchParams.get('radius')!) : 25;
    
    let whereClause: any = {};
    
    if (status) {
      whereClause.status = status;
    }
    
    const shops = await prisma.shop.findMany({
      where: whereClause,
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        foodItems: {
          where: {
            isCombo: true,
          },
          orderBy: {
            createdAt: 'desc',
          },
          take: 5,
        },
      },
    });
    
    // If latitude and longitude are provided, calculate distance and filter by radius
    if (latitude && longitude) {
      const lat = parseFloat(latitude);
      const lng = parseFloat(longitude);
      
      // Calculate distance for each shop
      const shopsWithDistance = shops.map(shop => {
        const distance = calculateHaversineDistance(
          lat, lng,
          shop.latitude, shop.longitude
        );
        
        return { ...shop, distance };
      });
      
      // Filter by radius and sort by distance
      const filteredShops = shopsWithDistance
        .filter(shop => shop.distance <= radius)
        .sort((a, b) => a.distance - b.distance);
      
      return NextResponse.json(filteredShops);
    }
    
    return NextResponse.json(shops);
  } catch (error) {
    console.error('Error fetching shops:', error);
    return NextResponse.json(
      { error: 'Failed to fetch shops' },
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