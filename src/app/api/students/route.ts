import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { requireRole } from '@/lib/auth/session'
import { Student } from '@/types/models'

export async function GET() {
  // Okul geneli PII (veli telefon/adres) — sadece ADMIN
  const denied = await requireRole(['ADMIN'])
  if (denied) return denied
  try {
    const db = await getDb()
    const students = await db
      .collection<Student>('students')
      .find({})
      .sort({ class: 1, number: 1 })
      .toArray()

    return NextResponse.json(students)
  } catch (error) {
    console.error('Öğrenciler yüklenirken hata:', error)
    return NextResponse.json(
      { error: 'Öğrenciler yüklenirken hata oluştu' },
      { status: 500 }
    )
  }
}
