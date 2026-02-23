import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { connectDB } from '@/lib/db'
import { Bookmark } from '@/lib/models'

export async function GET() {
  const session = await getServerSession()
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  await connectDB()
  const userId = (session.user as any).id || session.user.email
  const bookmarks = await Bookmark.find({ userId }).sort({ createdAt: -1 }).lean()
  return NextResponse.json(bookmarks)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession()
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { url, title } = await req.json()
  if (!url || !title) {
    return NextResponse.json({ error: 'URL and title required' }, { status: 400 })
  }

  await connectDB()
  const userId = (session.user as any).id || session.user.email
  const bookmark = await Bookmark.create({ userId, url, title })
  return NextResponse.json(bookmark, { status: 201 })
}
