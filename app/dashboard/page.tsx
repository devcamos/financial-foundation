import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { DashboardContent } from '@/components/DashboardContent'

export default async function DashboardPage() {
  const session = await auth()
  
  // Require authentication - redirect to login if not authenticated
  if (!session?.user) {
    redirect('/login?callbackUrl=/dashboard')
  }

  return <DashboardContent user={session.user} />
}
