import type { ComponentProps } from 'react'
import { editorials, problems } from '../arena/problems'
import { LessonPage } from './LessonPage'

type Props = Omit<ComponentProps<typeof LessonPage>, 'problem' | 'editorial'> & { problemId: string }

// Only the lesson/arena routes need the full statements, examples and solutions.
export default function LessonContent({problemId,...props}:Props) {
 const problem=problems.find(p=>p.id===problemId), editorial=editorials[problemId]
 if(!problem||!editorial) throw new Error('Lesson index does not match content')
 return <LessonPage {...props} problem={problem} editorial={editorial}/>
}
