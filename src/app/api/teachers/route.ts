import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { requireRole } from '@/lib/auth/session'
import { Teacher } from '@/types/models'

export async function GET() {
  // Öğretmen iletişim PII'ı — sadece ADMIN
  const denied = await requireRole(['ADMIN'])
  if (denied) return denied
  try {
    const db = await getDb()
    const teachers = await db
      .collection<Teacher>('teachers')
      .find({})
      .sort({ createdAt: -1 })
      .toArray()

    return NextResponse.json(teachers)
  } catch (error) {
    console.error('Öğretmenler yüklenirken hata:', error)
    return NextResponse.json(
      { error: 'Öğretmenler yüklenirken hata oluştu' },
      { status: 500 }
    )
  }
}
