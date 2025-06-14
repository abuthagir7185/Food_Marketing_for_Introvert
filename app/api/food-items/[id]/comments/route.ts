import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

// Add a comment to a food item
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
    
    const { text } = await req.json();
    
    if (!text || typeof text !== 'string' || text.trim() === '') {
      return NextResponse.json(
        { error: 'Comment text is required' },
        { status: 400 }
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
    
    // Create comment
    const comment = await prisma.comment.create({
      data: {
        text,
        userId: user.id,
        foodItemId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
    
    return NextResponse.json(comment);
  } catch (error) {
    console.error('Error creating comment:', error);
    return NextResponse.json(
      { error: 'Failed to create comment' },
      { status: 500 }
    );
  }
}

// Get comments for a food item
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const foodItemId = params.id;
    
    const comments = await prisma.comment.findMany({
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
    
    return NextResponse.json(comments);
  } catch (error) {
    console.error('Error fetching comments:', error);
    return NextResponse.json(
      { error: 'Failed to fetch comments' },
      { status: 500 }
    );
  }
}