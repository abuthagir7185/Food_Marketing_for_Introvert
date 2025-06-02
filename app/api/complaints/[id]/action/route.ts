import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"

// Take action on a complaint
export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }
    
    const { action } = await req.json()
    
    // Check if complaint exists
    const complaint = await prisma.complaint.findUnique({
      where: {
        id: params.id,
      },
    })
    
    if (!complaint) {
      return NextResponse.json(
        { error: "Complaint not found" },
        { status: 404 }
      )
    }
    
    // Check if shop exists
    const shop = await prisma.shop.findUnique({
      where: {
        id: complaint.shopId,
      },
    })
    
    if (!shop) {
      return NextResponse.json(
        { error: "Shop not found" },
        { status: 404 }
      )
    }
    
    // Update complaint status
    await prisma.complaint.update({
      where: {
        id: params.id,
      },
      data: {
        status: "RESOLVED",
      },
    })
    
    if (action === "warn" || action === "ban") {
      // Increment warning count
      const updatedShop = await prisma.shop.update({
        where: {
          id: complaint.shopId,
        },
        data: {
          warningCount: {
            increment: 1,
          },
        },
      })
      
      // Check if shop should be banned (3 warnings)
      if (updatedShop.warningCount >= 3) {
        await prisma.shop.update({
          where: {
            id: complaint.shopId,
          },
          data: {
            status: "BANNED",
          },
        })
        
        return NextResponse.json({ 
          success: true, 
          action:\
