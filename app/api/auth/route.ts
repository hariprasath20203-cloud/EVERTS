import { NextRequest, NextResponse } from 'next/server'
import clientPromise from '@/lib/mongodbClient'

export async function POST(request: NextRequest) {
  try {
    const { name, email, password, action } = await request.json()

    const client = await clientPromise
    const db = client.db("EVENTS")

    if (action === 'register') {
      // Check if user already exists
      const existingUser = await db.collection('AUTH').findOne({ email })
      if (existingUser) {
        return NextResponse.json(
          { error: 'User already exists with this email' },
          { status: 400 }
        )
      }

      // Create user with plain password (no hashing)
      const result = await db.collection('AUTH').insertOne({
        name,
        email,
        password, // Store plain password
        createdAt: new Date()
      })

      return NextResponse.json(
        { 
          message: 'User registered successfully', 
          userId: result.insertedId,
          user: { name, email }
        },
        { status: 201 }
      )
    }

    if (action === 'login') {
      // Find user by email and check plain password
      const user = await db.collection('AUTH').findOne({ 
        email: email,
        password: password // Check plain password directly
      })
      
      if (!user) {
        return NextResponse.json(
          { error: 'Invalid email or password' },
          { status: 400 }
        )
      }

      // Return user data without password
      const { password: _, ...userWithoutPassword } = user
      return NextResponse.json(
        { 
          message: 'Login successful', 
          user: userWithoutPassword 
        },
        { status: 200 }
      )
    }

    return NextResponse.json(
      { error: 'Invalid action' },
      { status: 400 }
    )

  } catch (error) {
    console.error('Auth error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}