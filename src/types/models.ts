// MongoDB Document Types

export interface Teacher {
  _id?: string
  firstName: string
  lastName: string
  branch: string
  experience: string
  classes: string[]
  studentCount: number
  email: string
  phone: string
  room: string
  education: string
  status: string
  createdAt?: Date
  updatedAt?: Date
}

export interface Student {
  _id?: string
  firstName: string
  lastName: string
  class: string
  number: number
  age: number
  parentName: string
  parentPhone: string
  address: string
  enrolledDate: string
  attendance: string
  averageGrade: number
  status: string
  createdAt?: Date
  updatedAt?: Date
}

export interface Course {
  _id?: string
  name: string
  code: string
  teacher: string
  classes: string[]
  weeklyHours: number
  room: string
  schedule: string[]
  description: string
  color: string
  createdAt?: Date
  updatedAt?: Date
}

export interface ClassRoom {
  _id?: string
  name: string
  teacher: string
  assistant?: string
  room: string
  capacity: number
  currentStudents: number
  maleStudents: number
  femaleStudents: number
  averageGrade: number
  attendance: number
  topStudent: string
  topGrade: number
  subjects: string[]
  schedule: {
    [key: string]: string[]
  }
  color: string
  createdAt?: Date
  updatedAt?: Date
}
