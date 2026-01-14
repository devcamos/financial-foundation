require('dotenv').config({ path: '.env.local' })
const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function hashPassword(password) {
  const saltRounds = 12
  return await bcrypt.hash(password, saltRounds)
}

async function createTestUser() {
  const testEmail = 'test@financialfoundation.com'
  const testPassword = 'Test123!@#'
  const testName = 'Test User'

  try {
    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: testEmail }
    })

    if (existingUser) {
      console.log('✅ Test user already exists!')
      console.log(`Email: ${testEmail}`)
      console.log(`Password: ${testPassword}`)
      await prisma.$disconnect()
      return
    }

    // Hash password
    const passwordHash = await hashPassword(testPassword)

    // Create user
    const user = await prisma.user.create({
      data: {
        email: testEmail,
        name: testName,
        passwordHash,
        emailVerified: new Date(),
        isActive: true,
      }
    })

    console.log('✅ Test user created successfully!')
    console.log(`Email: ${testEmail}`)
    console.log(`Password: ${testPassword}`)
    console.log(`User ID: ${user.id}`)
  } catch (error) {
    console.error('❌ Error creating test user:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

createTestUser()


