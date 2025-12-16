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
    const { name, email, password } = body

    // Validate input
    if (!name || !email || !password) {
      return NextResponse.json({ message: 'Missing required fields' }, { status: 400 })
    }

    try {
      const usersCollection = await getCollection<User>('users')

      // Check if user exists
      const userExists = await usersCollection.findOne({ email })
      if (userExists) {
        return NextResponse.json({ message: 'User already exists' }, { status: 409 })
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10)

      // Create new user
      const result = await usersCollection.insertOne({
        name,
        email,
        password: hashedPassword,
        createdAt: new Date(),
      })

      const userId = result.insertedId.toString()

      // Create mock JWT token
      const token = Buffer.from(
        JSON.stringify({ id: userId, email, name })
      ).toString('base64')

      return NextResponse.json(
        {
          token,
          user: { id: userId, name, email },
        },
        { status: 201 }
      )
    } catch (dbError) {
      console.error('Database error:', dbError)
      return NextResponse.json(
        { message: 'Database connection failed. Please try again.' },
        { status: 503 }
      )
    }
  } catch (error) {
    console.error('Signup error:', error)
    return NextResponse.json({ message: 'Invalid request' }, { status: 400 })
  }
}
