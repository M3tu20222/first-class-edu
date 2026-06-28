import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { requireRole } from '@/lib/auth/session'
import { ClassRoom } from '@/types/models'

export async function GET() {
  // Okul geneli sınıf/öğrenci verisi — sadece ADMIN
  const denied = await requireRole(['ADMIN'])
  if (denied) return denied
  try {
    const db = await getDb()
    const classRooms = await db
      .collection<ClassRoom>('classRooms')
      .find({})
      .sort({ name: 1 })
      .toArray()

    return NextResponse.json(classRooms)
  } catch (error) {
    console.error('Sınıflar yüklenirken hata:', error)
    return NextResponse.json(
      { error: 'Sınıflar yüklenirken hata oluştu' },
      { status: 500 }
    )
  }
}
