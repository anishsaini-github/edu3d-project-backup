import os
import django
from django.utils import timezone
from datetime import timedelta
import json

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "backend.settings")
django.setup()

from users.models import User
from models3d.models import Subject, Chapter, Topic, Model3D, Room
from assignments.models import Assignment, Submission

# Create Teacher
teacher, created = User.objects.get_or_create(username='testteacher', defaults={'email': 'teacher@test.com', 'role': 'teacher'})
teacher.set_password('testpass123')
teacher.save()
print("Teacher 'testteacher' created/updated.")

# Ensure we have our teststudent
student, _ = User.objects.get_or_create(username='teststudent', defaults={'email': 'student@test.com', 'role': 'student'})

# Create Subject
subject, _ = Subject.objects.get_or_create(name="Biology", defaults={'description': "Study of life."})
print("Subject created.")

# Create Chapter
chapter, _ = Chapter.objects.get_or_create(subject=subject, name="Human Anatomy", defaults={'order': 1})
print("Chapter created.")

# Create Topic
topic, _ = Topic.objects.get_or_create(chapter=chapter, name="The Heart", defaults={'theory': "The heart pumps blood."})
print("Topic created.")

# Create Model3D
model3d, _ = Model3D.objects.get_or_create(
    title="Human Heart 3D Model",
    subject="Biology",
    uploaded_by=teacher,
    defaults={'file': '3d_models/dummy_heart.glb'}
)
print("Model3D created.")

# Create an Assignment
assignment, _ = Assignment.objects.get_or_create(
    title="Anatomy Quiz 1",
    teacher=teacher,
    model=model3d,
    defaults={
        'description': "Identify the parts of the heart.",
        'due_date': timezone.now() + timedelta(days=7),
        'tasks': json.dumps([{"id": 1, "task": "Find the left atrium"}, {"id": 2, "task": "Find the right ventricle"}])
    }
)
assignment.assigned_students.add(student)
print("Assignment created.")

# Create a Room
room, _ = Room.objects.get_or_create(
    name="Biology Q&A Session",
    created_by=teacher,
    defaults={
        'room_type': 'CLASS',
        'subject': subject,
        'chapter': chapter,
        'topic': topic
    }
)
print("Room created.")

print("Dummy data seeding complete!")
