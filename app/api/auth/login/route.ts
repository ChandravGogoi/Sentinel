import { NextRequest, NextResponse } from 'next/server'
import { getCollection } from '@/lib/mongo'
import bcrypt from 'bcryptjs'

interface User {
  _id?: any
  name: string
  email: string
  password: string
  createdAt: Date
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    // Validate input
    if (!email || !password) {
      return NextResponse.json({ message: 'Missing credentials' }, { status: 400 })
    }

    try {
      const usersCollection = await getCollection<User>('users')

      // Find user
      const user = await usersCollection.findOne({ email })

      if (!user) {
        return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 })
      }

      // Compare passwords
      const isPasswordValid = await bcrypt.compare(password, user.password)
      if (!isPasswordValid) {
        return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 })
      }

      const userId = user._id.toString()

      // Create mock JWT token
      const token = Buffer.from(
        JSON.stringify({ id: userId, email: user.email, name: user.name })
      ).toString('base64')

      return NextResponse.json({
        token,
        user: { id: userId, name: user.name, email: user.email },
      })
    } catch (dbError) {
      console.error('Database error:', dbError)
      return NextResponse.json(
        { message: 'Database connection failed. Please try again.' },
        { status: 503 }
      )
    }
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json({ message: 'Invalid request' }, { status: 400 })
  }
}
