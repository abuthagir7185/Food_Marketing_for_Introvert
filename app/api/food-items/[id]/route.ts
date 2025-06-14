import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

// Get a specific food item
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const foodItemId = params.id;
    
    const foodItem = await prisma.foodItem.findUnique({
      where: { id: foodItemId },
      include: {
        shop: true,
        likes: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        comments: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });
    
    if (!foodItem) {
      return NextResponse.json(
        { error: 'Food item not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(foodItem);
  } catch (error) {
    console.error('Error fetching food item:', error);
    return NextResponse.json(
      { error: 'Failed to fetch food item' },
      { status: 500 }
    );
  }
}

// Update a food item
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const foodItemId = params.id;
    const user = await getCurrentUser();
    
    if (!user || user.role !== 'SHOP_OWNER') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    // Get the food item to verify ownership
    const foodItem = await prisma.foodItem.findUnique({
      where: { id: foodItemId },
      include: { shop: true },
    });
    
    if (!foodItem) {
      return NextResponse.json(
        { error: 'Food item not found' },
        { status: 404 }
      );
    }
    
    // Verify shop ownership
    if (foodItem.shop.ownerId !== user.id) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }
    
    const { name, description, image, price, isCombo } = await req.json();
    
    const updatedFoodItem = await prisma.foodItem.update({
      where: { id: foodItemId },
      data: {
        name,
        description,
        image,
        price: parseFloat(price),
        isCombo: isCombo || false,
      },
    });
    
    return NextResponse.json(updatedFoodItem);
  } catch (error) {
    console.error('Error updating food item:', error);
    return NextResponse.json(
      { error: 'Failed to update food item' },
      { status: 500 }
    );
  }
}

// Delete a food item
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const foodItemId = params.id;
    const user = await getCurrentUser();
    
    if (!user || user.role !== 'SHOP_OWNER') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    // Get the food item to verify ownership
    const foodItem = await prisma.foodItem.findUnique({
      where: { id: foodItemId },
      include: { shop: true },
    });
    
    if (!foodItem) {
      return NextResponse.json(
        { error: 'Food item not found' },
        { status: 404 }
      );
    }
    
    // Verify shop ownership
    if (foodItem.shop.ownerId !== user.id) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }
    
    // Delete food item (will cascade to likes, comments, and notifications)
    await prisma.foodItem.delete({
      where: { id: foodItemId },
    });
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting food item:', error);
    return NextResponse.json(
      { error: 'Failed to delete food item' },
      { status: 500 }
    );
  }
}