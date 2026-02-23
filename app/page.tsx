import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import BookmarkApp from '@/components/BookmarkApp'
import LoginPage from '@/components/LoginPage'

export default async function Home() {
  const session = await getServerSession()
  if (!session) return <LoginPage />
  return <BookmarkApp user={session.user} />
}
