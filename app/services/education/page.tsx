'use client'

import * as React from 'react'
import { RoleBasedSidebar } from '@/components/sidebar/RoleBasedSidebar'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@woodpecker/ui'
import { Button, Badge, Progress } from '@woodpecker/ui'
import { Icon } from '@iconify/react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@woodpecker/ui'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@woodpecker/ui'
import { useLocalStorage } from '@/lib/hooks/use-local-storage'
import { cn } from '@woodpecker/utils'
import { motion } from 'framer-motion'
import Link from 'next/link'

interface Course {
  id: string
  title: string
  description: string
  duration: string
  level: 'Beginner' | 'Intermediate' | 'Advanced'
  category: string
  lessons: number
  progress?: number
  thumbnail?: string
  instructor?: string
  rating?: number
  enrolled?: boolean
}

interface Lesson {
  id: string
  title: string
  duration: string
  type: 'video' | 'reading' | 'quiz'
  completed?: boolean
}

const courses: Course[] = [
  {
    id: '1',
    title: 'Introduction to Estate Planning',
    description: 'Learn the fundamentals of estate planning, why it matters, and how to get started on your journey to secure your legacy.',
    duration: '2h 30min',
    level: 'Beginner',
    category: 'Basics',
    lessons: 8,
    instructor: 'Sarah Johnson, Esq.',
    rating: 4.8,
  },
  {
    id: '2',
    title: 'Understanding Wills and Trusts',
    description: 'Deep dive into wills, trusts, and their differences. Learn when to use each and how they protect your assets.',
    duration: '3h 15min',
    level: 'Intermediate',
    category: 'Legal Documents',
    lessons: 12,
    instructor: 'Michael Chen, Esq.',
    rating: 4.9,
  },
  {
    id: '3',
    title: 'Tax Planning Strategies',
    description: 'Advanced strategies to minimize estate taxes and maximize inheritance for your beneficiaries.',
    duration: '4h 20min',
    level: 'Advanced',
    category: 'Tax Planning',
    lessons: 15,
    instructor: 'David Williams, CPA',
    rating: 4.7,
  },
  {
    id: '4',
    title: 'Beneficiary Management',
    description: 'How to choose and manage beneficiaries, executors, and trustees effectively.',
    duration: '1h 45min',
    level: 'Beginner',
    category: 'Planning',
    lessons: 6,
    instructor: 'Sarah Johnson, Esq.',
    rating: 4.6,
  },
  {
    id: '5',
    title: 'Healthcare Directives & Power of Attorney',
    description: 'Understanding living wills, healthcare proxies, and power of attorney documents.',
    duration: '2h 10min',
    level: 'Intermediate',
    category: 'Healthcare',
    lessons: 9,
    instructor: 'Emily Davis, Esq.',
    rating: 4.8,
  },
  {
    id: '6',
    title: 'Digital Estate Planning',
    description: 'How to manage your digital assets, passwords, and online accounts in your estate plan.',
    duration: '1h 30min',
    level: 'Intermediate',
    category: 'Modern Planning',
    lessons: 7,
    instructor: 'Tech Legal Advisors',
    rating: 4.5,
  },
]

export default function EstateEducationPage() {
  const [enrolledCourses, setEnrolledCourses] = useLocalStorage<string[]>('enrolled-courses', [])
  const [courseProgress, setCourseProgress] = useLocalStorage<Record<string, number>>('course-progress', {})
  const [selectedCourse, setSelectedCourse] = React.useState<Course | null>(null)
  const [isCourseOpen, setIsCourseOpen] = React.useState(false)
  const [activeTab, setActiveTab] = React.useState<'all' | 'enrolled' | 'completed'>('all')

  const enrolledCoursesList = courses.filter(c => enrolledCourses.includes(c.id))
  const completedCourses = enrolledCoursesList.filter(c => (courseProgress[c.id] || 0) >= 100)

  const filteredCourses = React.useMemo(() => {
    if (activeTab === 'all') return courses
    if (activeTab === 'enrolled') return enrolledCoursesList
    if (activeTab === 'completed') return completedCourses
    return courses
  }, [activeTab, enrolledCoursesList, completedCourses])

  const handleEnroll = (courseId: string) => {
    if (!enrolledCourses.includes(courseId)) {
      setEnrolledCourses([...enrolledCourses, courseId])
      setCourseProgress({ ...courseProgress, [courseId]: 0 })
    }
    setSelectedCourse(courses.find(c => c.id === courseId) || null)
    setIsCourseOpen(true)
  }

  const handleViewCourse = (course: Course) => {
    setSelectedCourse(course)
    setIsCourseOpen(true)
  }

  const stats = React.useMemo(() => ({
    total: courses.length,
    enrolled: enrolledCourses.length,
    completed: completedCourses.length,
    inProgress: enrolledCoursesList.filter(c => (courseProgress[c.id] || 0) > 0 && (courseProgress[c.id] || 0) < 100).length,
  }), [courses.length, enrolledCourses.length, completedCourses.length, enrolledCoursesList, courseProgress])

  return (
    <div className="flex h-screen bg-background">
      <RoleBasedSidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Estate Education
            </h1>
            <p className="text-muted-foreground">
              Learn about estate planning, wills, trusts, and more with our comprehensive courses
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
            <Card className="border border-border/60">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Total Courses</p>
                    <p className="text-2xl font-bold">{stats.total}</p>
                  </div>
                  <Icon icon="solar:academic-cap-bold-duotone" className="h-8 w-8 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
            <Card className="border border-border/60">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Enrolled</p>
                    <p className="text-2xl font-bold text-blue-600">{stats.enrolled}</p>
                  </div>
                  <Icon icon="solar:book-bookmark-bold-duotone" className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>
            <Card className="border border-border/60">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">In Progress</p>
                    <p className="text-2xl font-bold text-amber-600">{stats.inProgress}</p>
                  </div>
                  <Icon icon="solar:refresh-bold-duotone" className="h-8 w-8 text-amber-600" />
                </div>
              </CardContent>
            </Card>
            <Card className="border border-border/60">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Completed</p>
                    <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
                  </div>
                  <Icon icon="solar:check-circle-bold-duotone" className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
            <TabsList className="mb-6">
              <TabsTrigger value="all">All Courses ({courses.length})</TabsTrigger>
              <TabsTrigger value="enrolled">My Courses ({stats.enrolled})</TabsTrigger>
              <TabsTrigger value="completed">Completed ({stats.completed})</TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab}>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCourses.map((course) => {
                  const isEnrolled = enrolledCourses.includes(course.id)
                  const progress = courseProgress[course.id] || 0
                  const isCompleted = progress >= 100

                  return (
                    <motion.div
                      key={course.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Card className={cn(
                        "border border-border/60 hover:shadow-xl transition-all h-full flex flex-col",
                        isEnrolled && "ring-2 ring-blue-500/20"
                      )}>
                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between mb-2">
                            <Badge variant="outline" className="text-xs">
                              {course.category}
                            </Badge>
                            {course.rating && (
                              <div className="flex items-center gap-1 text-xs">
                                <Icon icon="solar:star-bold" className="h-3 w-3 text-yellow-500" />
                                <span className="font-medium">{course.rating}</span>
                              </div>
                            )}
                          </div>
                          <CardTitle className="text-lg mb-1">{course.title}</CardTitle>
                          <CardDescription className="text-sm line-clamp-2">
                            {course.description}
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="flex-1 flex flex-col">
                          <div className="space-y-3 flex-1">
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Icon icon="solar:clock-circle-bold" className="h-3.5 w-3.5" />
                                {course.duration}
                              </span>
                              <span className="flex items-center gap-1">
                                <Icon icon="solar:document-text-bold" className="h-3.5 w-3.5" />
                                {course.lessons} lessons
                              </span>
                            </div>
                            {course.instructor && (
                              <p className="text-xs text-muted-foreground">
                                Instructor: <span className="font-medium">{course.instructor}</span>
                              </p>
                            )}
                            <Badge
                              variant="outline"
                              className={cn(
                                "text-xs w-fit",
                                course.level === 'Beginner' && "border-green-500 text-green-700",
                                course.level === 'Intermediate' && "border-blue-500 text-blue-700",
                                course.level === 'Advanced' && "border-purple-500 text-purple-700"
                              )}
                            >
                              {course.level}
                            </Badge>
                            {isEnrolled && (
                              <div className="space-y-1 pt-2">
                                <div className="flex items-center justify-between text-xs">
                                  <span className="text-muted-foreground">Progress</span>
                                  <span className="font-medium">{Math.round(progress)}%</span>
                                </div>
                                <Progress value={progress} className="h-1.5" />
                              </div>
                            )}
                          </div>
                          <div className="pt-4 mt-auto">
                            {isEnrolled ? (
                              <Button
                                onClick={() => handleViewCourse(course)}
                                className="w-full"
                                variant={isCompleted ? "outline" : "default"}
                              >
                                {isCompleted ? (
                                  <>
                                    <Icon icon="solar:check-circle-bold-duotone" className="h-4 w-4 mr-2" />
                                    Review Course
                                  </>
                                ) : (
                                  <>
                                    <Icon icon="solar:play-bold-duotone" className="h-4 w-4 mr-2" />
                                    Continue Learning
                                  </>
                                )}
                              </Button>
                            ) : (
                              <Button
                                onClick={() => handleEnroll(course.id)}
                                className="w-full"
                                variant="outline"
                              >
                                <Icon icon="solar:book-bookmark-bold-duotone" className="h-4 w-4 mr-2" />
                                Enroll Now
                              </Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  )
                })}
              </div>
            </TabsContent>
          </Tabs>

          {filteredCourses.length === 0 && (
            <Card className="border border-dashed border-border/60">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <Icon icon="solar:academic-cap-bold-duotone" className="h-16 w-16 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {activeTab === 'enrolled' ? 'No enrolled courses' : activeTab === 'completed' ? 'No completed courses' : 'No courses found'}
                </h3>
                <p className="text-sm text-muted-foreground text-center max-w-md">
                  {activeTab === 'enrolled' 
                    ? 'Enroll in courses to start learning about estate planning.'
                    : activeTab === 'completed'
                    ? 'Complete courses to see them here.'
                    : 'Try adjusting your filters.'}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      {/* Course Detail Dialog */}
      <Dialog open={isCourseOpen} onOpenChange={setIsCourseOpen}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
          {selectedCourse && (
            <>
              <DialogHeader>
                <div className="flex items-start justify-between mb-2">
                  <Badge variant="outline">{selectedCourse.category}</Badge>
                  {selectedCourse.rating && (
                    <div className="flex items-center gap-1">
                      <Icon icon="solar:star-bold" className="h-4 w-4 text-yellow-500" />
                      <span className="font-medium">{selectedCourse.rating}</span>
                    </div>
                  )}
                </div>
                <DialogTitle className="text-2xl">{selectedCourse.title}</DialogTitle>
                <DialogDescription className="text-base">
                  {selectedCourse.description}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6 py-4">
                <div className="grid grid-cols-3 gap-4 p-4 bg-muted/30 rounded-lg">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Duration</p>
                    <p className="font-semibold">{selectedCourse.duration}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Lessons</p>
                    <p className="font-semibold">{selectedCourse.lessons}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Level</p>
                    <Badge variant="outline" className="text-xs">
                      {selectedCourse.level}
                    </Badge>
                  </div>
                </div>
                {selectedCourse.instructor && (
                  <div className="p-4 border border-border/60 rounded-lg">
                    <p className="text-sm text-muted-foreground mb-1">Instructor</p>
                    <p className="font-semibold">{selectedCourse.instructor}</p>
                  </div>
                )}
                {enrolledCourses.includes(selectedCourse.id) && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Your Progress</span>
                      <span className="font-semibold">{Math.round(courseProgress[selectedCourse.id] || 0)}%</span>
                    </div>
                    <Progress value={courseProgress[selectedCourse.id] || 0} className="h-2" />
                  </div>
                )}
                <div className="p-4 bg-muted/30 rounded-lg">
                  <h4 className="font-semibold mb-3">What you'll learn</h4>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-start gap-2">
                      <Icon icon="solar:check-circle-bold" className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span>Fundamental concepts and best practices</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Icon icon="solar:check-circle-bold" className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span>Step-by-step guidance for implementation</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Icon icon="solar:check-circle-bold" className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span>Real-world examples and case studies</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Icon icon="solar:check-circle-bold" className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span>Interactive quizzes and assessments</span>
                    </li>
                  </ul>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCourseOpen(false)}>
                  Close
                </Button>
                {enrolledCourses.includes(selectedCourse.id) ? (
                  <Button onClick={() => {
                    // Navigate to course content
                    setIsCourseOpen(false)
                  }}>
                    <Icon icon="solar:play-bold-duotone" className="h-4 w-4 mr-2" />
                    Continue Learning
                  </Button>
                ) : (
                  <Button onClick={() => {
                    handleEnroll(selectedCourse.id)
                  }}>
                    <Icon icon="solar:book-bookmark-bold-duotone" className="h-4 w-4 mr-2" />
                    Enroll in Course
                  </Button>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
