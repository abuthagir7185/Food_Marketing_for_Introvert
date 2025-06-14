import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { calculateDistance } from '@/lib/location';

// Get notifications for a user based on their location
export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    // Get user's location
    const { searchParams } = new URL(req.url);
    let latitude = searchParams.get('latitude');
    let longitude = searchParams.get('longitude');
    
    // If location not provided in request, try to use user's stored location
    if ((!latitude || !longitude) && user.latitude && user.longitude) {
      latitude = user.latitude.toString();
      longitude = user.longitude.toString();
    }
    
    // If still no location, return error
    if (!latitude || !longitude) {
      return NextResponse.json(
        { error: 'User location is required' },
        { status: 400 }
      );
    }
    
    const userLat = parseFloat(latitude as string);
    const userLng = parseFloat(longitude as string);
    
    // Get active notifications (not expired)
    const now = new Date();
    const notifications = await prisma.notification.findMany({
      where: {
        expiresAt: {
          gt: now,
        },
      },
      include: {
        foodItem: {
          include: {
            shop: true,
          },
        },
      },
    });
    
    // Filter notifications based on user's location and notification radius
    const relevantNotifications = notifications.filter(notification => {
      const shop = notification.foodItem.shop;
      const distance = calculateDistance(
        { latitude: userLat, longitude: userLng },
        { latitude: shop.latitude, longitude: shop.longitude }
      );
      
      return distance <= notification.radius;
    });
    
    return NextResponse.json(relevantNotifications);
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return NextResponse.json(
      { error: 'Failed to fetch notifications' },
      { status: 500 }
    );
  }
}