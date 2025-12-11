/**
 * Invitations API
 * Handle sending and managing invitations
 */

import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/middleware/access-control'
import { prisma } from '@/lib/db/client'
import { z } from 'zod'

const invitationSchema = z.object({
  email: z.string().email(),
  role: z.enum(['lawyer', 'executor', 'agency']),
  accessLevel: z.enum(['view', 'edit', 'full']),
  legacyId: z.string().optional(),
})

/**
 * POST /api/invitations - Send invitation
 */
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    const body = await request.json()
    
    const validated = invitationSchema.parse(body)
    
    // Generate unique token using crypto
    const { randomUUID } = await import('crypto')
    const token = randomUUID()
    
    // Determine inviter type based on role
    // Clients, lawyers, and agencies can all send invitations
    let inviterType: 'client' | 'professional' = 'client'
    if (user.role === 'lawyer' || user.role === 'agency') {
      inviterType = 'professional'
    }

    // Validate that user can invite this role
    // Clients can invite lawyers and executors
    // Lawyers can invite other lawyers (as assignees)
    // Agencies can invite lawyers
    if (user.role === 'client' && !['lawyer', 'executor'].includes(validated.role)) {
      return NextResponse.json(
        { error: 'Clients can only invite lawyers or executors' },
        { status: 403 }
      )
    }
    if (user.role === 'lawyer' && validated.role !== 'lawyer') {
      return NextResponse.json(
        { error: 'Lawyers can only invite other lawyers' },
        { status: 403 }
      )
    }
    if (user.role === 'agency' && validated.role !== 'lawyer') {
      return NextResponse.json(
        { error: 'Agencies can only invite lawyers' },
        { status: 403 }
      )
    }

    // Create invitation
    const invitation = await prisma.invitation.create({
      data: {
        inviterId: user.userId,
        inviterType,
        recipientEmail: validated.email,
        recipientType: validated.role,
        legacyId: validated.legacyId,
        accessLevel: validated.accessLevel,
        token,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    })
    
    // TODO: Send email notification
    
    return NextResponse.json({
      data: invitation,
      message: 'Invitation sent successfully',
    })
  } catch (error) {
    console.error('Error creating invitation:', error)
    return NextResponse.json(
      { error: 'Failed to send invitation' },
      { status: 500 }
    )
  }
}

/**
 * GET /api/invitations - List invitations
 */
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const invitations = await prisma.invitation.findMany({
      where: {
        inviterId: user.userId,
      },
      orderBy: {
        createdAt: 'desc',
      },
    })
    
    return NextResponse.json({ data: invitations })
  } catch (error) {
    console.error('Error fetching invitations:', error)
    return NextResponse.json(
      { error: 'Failed to fetch invitations' },
      { status: 500 }
    )
  }
}

