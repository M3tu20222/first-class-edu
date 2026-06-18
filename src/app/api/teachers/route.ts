import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { Teacher } from '@/types/models'

export async function GET() {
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
