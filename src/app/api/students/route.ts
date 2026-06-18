import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { Student } from '@/types/models'

export async function GET() {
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
