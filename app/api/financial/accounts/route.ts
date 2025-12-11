/**
 * API Route: Bank Accounts CRUD
 * GET /api/financial/accounts - Get all accounts
 * POST /api/financial/accounts - Create new account
 * PUT /api/financial/accounts - Update account
 * DELETE /api/financial/accounts - Delete account
 */

import { NextRequest, NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { prisma } from '@/lib/db/client'

export async function GET(request: NextRequest) {
  try {
    let user
    try {
      user = await currentUser()
    } catch (error: any) {
      // If currentUser fails, return empty array
      if (error?.status === 404 || error?.clerkError) {
        console.log('User not found in Clerk, returning empty accounts')
        return NextResponse.json({ data: [] })
      }
      throw error
    }
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if database is available
    if (!prisma.bankAccount || typeof prisma.bankAccount.findMany !== 'function') {
      console.log('Database not configured, returning empty accounts')
      return NextResponse.json({ data: [] })
    }

    const accounts = await prisma.bankAccount.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: 'desc' },
      include: {
        transactions: {
          orderBy: { date: 'desc' },
          take: 10, // Recent transactions
        },
      },
    })

    return NextResponse.json({
      data: accounts.map((acc) => ({
        id: acc.id,
        accountName: acc.accountName,
        bankName: acc.bankName || 'Manual Entry',
        accountType: acc.accountType,
        accountNumber: acc.accountNumber,
        currentBalance: acc.balance || 0,
        availableBalance: acc.balance || 0,
        currency: acc.currency || 'ZAR',
        status: acc.status,
        lastUpdated: acc.updatedAt.toISOString(),
        createdAt: acc.createdAt.toISOString(),
      })),
    })
  } catch (error: any) {
    console.error('Error fetching accounts:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch accounts' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await currentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const {
      accountName,
      bankName,
      accountType,
      accountNumber,
      currentBalance,
      currency = 'ZAR',
    } = body

    if (!accountName || accountType === undefined || currentBalance === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields: accountName, accountType, currentBalance' },
        { status: 400 }
      )
    }

    const account = await prisma.bankAccount.create({
      data: {
        userId: user.id,
        userType: 'client',
        accountName,
        bankName: bankName || 'Manual Entry',
        accountType: accountType === 'cheque' ? 'checking' : accountType,
        accountNumber: accountNumber || undefined,
        balance: parseFloat(currentBalance) || 0,
        currency,
        status: 'connected',
      },
    })

    return NextResponse.json({
      data: {
        id: account.id,
        accountName: account.accountName,
        bankName: account.bankName,
        accountType: account.accountType,
        accountNumber: account.accountNumber,
        currentBalance: account.balance || 0,
        availableBalance: account.balance || 0,
        currency: account.currency,
        status: account.status,
        lastUpdated: account.updatedAt.toISOString(),
        createdAt: account.createdAt.toISOString(),
      },
    }, { status: 201 })
  } catch (error: any) {
    console.error('Error creating account:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create account' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await currentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { id, ...updates } = body

    if (!id) {
      return NextResponse.json({ error: 'Account ID is required' }, { status: 400 })
    }

    // Verify account belongs to user
    const existingAccount = await prisma.bankAccount.findFirst({
      where: { id, userId: user.id },
    })

    if (!existingAccount) {
      return NextResponse.json({ error: 'Account not found' }, { status: 404 })
    }

    const updateData: any = {}
    if (updates.accountName) updateData.accountName = updates.accountName
    if (updates.bankName) updateData.bankName = updates.bankName
    if (updates.accountType) updateData.accountType = updates.accountType === 'cheque' ? 'checking' : updates.accountType
    if (updates.accountNumber !== undefined) updateData.accountNumber = updates.accountNumber
    if (updates.currentBalance !== undefined) updateData.balance = parseFloat(updates.currentBalance) || 0
    if (updates.currency) updateData.currency = updates.currency

    const account = await prisma.bankAccount.update({
      where: { id },
      data: updateData,
    })

    return NextResponse.json({
      data: {
        id: account.id,
        accountName: account.accountName,
        bankName: account.bankName,
        accountType: account.accountType,
        accountNumber: account.accountNumber,
        currentBalance: account.balance || 0,
        availableBalance: account.balance || 0,
        currency: account.currency,
        status: account.status,
        lastUpdated: account.updatedAt.toISOString(),
        createdAt: account.createdAt.toISOString(),
      },
    })
  } catch (error: any) {
    console.error('Error updating account:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to update account' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await currentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Account ID is required' }, { status: 400 })
    }

    // Verify account belongs to user
    const existingAccount = await prisma.bankAccount.findFirst({
      where: { id, userId: user.id },
    })

    if (!existingAccount) {
      return NextResponse.json({ error: 'Account not found' }, { status: 404 })
    }

    // Delete account (transactions will be cascade deleted)
    await prisma.bankAccount.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Error deleting account:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to delete account' },
      { status: 500 }
    )
  }
}
