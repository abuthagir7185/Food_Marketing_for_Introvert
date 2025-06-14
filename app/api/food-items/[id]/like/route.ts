import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

// Like or unlike a food item
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const foodItemId = params.id;
    const user = await getCurrentUser();
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    // Check if food item exists
    const foodItem = await prisma.foodItem.findUnique({
      where: { id: foodItemId },
    });
    
    if (!foodItem) {
      return NextResponse.json(
        { error: 'Food item not found' },
        { status: 404 }
      );
    }
    
    // Check if user already liked this food item
    const existingLike = await prisma.like.findFirst({
      where: {
        userId: user.id,
        foodItemId,
      },
    });
    
    let like;
    let action;
    
    if (existingLike) {
      // Unlike: remove existing like
      await prisma.like.delete({
        where: { id: existingLike.id },
      });
      action = 'unliked';
    } else {
      // Like: create new like
      like = await prisma.like.create({
        data: {
          userId: user.id,
          foodItemId,
        },
      });
      action = 'liked';
    }
    
    // Get updated like count
    const likeCount = await prisma.like.count({
      where: { foodItemId },
    });
    
    return NextResponse.json({
      action,
      likeCount,
    });
  } catch (error) {
    console.error('Error handling like:', error);
    return NextResponse.json(
      { error: 'Failed to process like' },
      { status: 500 }
    );
  }
}

// Get likes for a food item
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const foodItemId = params.id;
    
    const likes = await prisma.like.findMany({
      where: { foodItemId },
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
    });
    
    return NextResponse.json(likes);
  } catch (error) {
    console.error('Error fetching likes:', error);
    return NextResponse.json(
      { error: 'Failed to fetch likes' },
      { status: 500 }
    );
  }
}