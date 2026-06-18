import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { Course } from '@/types/models'

export async function GET() {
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
