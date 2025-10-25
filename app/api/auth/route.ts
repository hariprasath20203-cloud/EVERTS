import { NextRequest, NextResponse } from 'next/server'
import clientPromise from '@/lib/mongodbClient'

export async function POST(request: NextRequest) {
  try {
    console.log('🔐 Auth API called')
    const { name, email, password, action } = await request.json()
    console.log('Request data:', { action, email })

    const client = await clientPromise
    const db = client.db("EVENTS")

    if (action === 'register') {
      // Check if user already exists - try different collections
      const existingUser = await db.collection('users').findOne({ email })
      if (existingUser) {
        return NextResponse.json(
          { error: 'User already exists with this email' },
          { status: 400 }
        )
      }

      // Create user with plain password
      const result = await db.collection('users').insertOne({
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
      console.log('🔍 Searching for user:', email)
      
      // Try different collections - users, AUTH, or EVENTS
      let user = await db.collection('users').findOne({ email })
      if (!user) {
        user = await db.collection('AUTH').findOne({ email })
      }
      if (!user) {
        user = await db.collection('EVENTS').findOne({ email })
      }
      
      console.log('User found:', user)
      
      if (!user) {
        console.log('❌ User not found')
        return NextResponse.json(
          { error: 'Invalid email or password' },
          { status: 400 }
        )
      }

      // Check password (plain text comparison)
      if (user.password !== password) {
        console.log('❌ Password mismatch')
        return NextResponse.json(
          { error: 'Invalid email or password' },
          { status: 400 }
        )
      }

      console.log('✅ Login successful')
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
    console.error('❌ Auth error:', error)
    return NextResponse.json(
      { error: 'Internal server error: ' + (error as Error).message },
      { status: 500 }
    )
  }
}