import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { requireRole } from '@/lib/auth/session'
import { Course } from '@/types/models'

export async function GET() {
  // Okul yönetim verisi — sadece ADMIN
  const denied = await requireRole(['ADMIN'])
  if (denied) return denied
  try {
    const db = await getDb()
    const courses = await db
      .collection<Course>('courses')
      .find({})
      .sort({ name: 1 })
      .toArray()

    return NextResponse.json(courses)
  } catch (error) {
    console.error('Dersler yüklenirken hata:', error)
    return NextResponse.json(
      { error: 'Dersler yüklenirken hata oluştu' },
      { status: 500 }
    )
  }
}
