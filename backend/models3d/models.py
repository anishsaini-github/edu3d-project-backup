from django.db import models
from users.models import User

class Subject(models.Model):
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    icon_name = models.CharField(max_length=50, default='BookOpen')
    image = models.ImageField(upload_to='subjects/', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

class Chapter(models.Model):
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='chapters')
    name = models.CharField(max_length=200)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order']

    def __str__(self):
        return f"{self.subject.name} - {self.name}"

class Topic(models.Model):
    chapter = models.ForeignKey(Chapter, on_delete=models.CASCADE, related_name='topics')
    name = models.CharField(max_length=200)
    model_file = models.FileField(upload_to='3d_models/', null=True, blank=True)
    image = models.ImageField(upload_to='topic_images/', null=True, blank=True)
    theory = models.TextField(blank=True)
    is_preview = models.BooleanField(default=False)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order']

    def __str__(self):
        return f"{self.chapter.name} - {self.name}"

class Subscription(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='subscriptions')
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='subscribers')
    subscribed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'subject')

    def __str__(self):
        return f"{self.user.username} subscribed to {self.subject.name}"

class Model3D(models.Model):
    title = models.CharField(max_length=200)
    subject = models.CharField(max_length=100)
    file = models.FileField(upload_to='3d_models/')
    uploaded_by = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="teacher_uploaded_models"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title

class Room(models.Model):
    ROOM_TYPES = [
        ('CLASS', 'Class Room'),
        ('GROUP', 'Group Study'),
        ('ASSIGNMENT', 'Assignment Discussion'),
    ]
    PRIVACY_TYPES = [
        ('PUBLIC', 'Public'),
        ('INVITE', 'Invite Only'),
    ]

    name = models.CharField(max_length=200)
    room_type = models.CharField(max_length=20, choices=ROOM_TYPES, default='GROUP')
    privacy = models.CharField(max_length=20, choices=PRIVACY_TYPES, default='PUBLIC')
    
    created_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='created_rooms')
    subject = models.ForeignKey(Subject, on_delete=models.SET_NULL, null=True, blank=True)
    chapter = models.ForeignKey(Chapter, on_delete=models.SET_NULL, null=True, blank=True)
    topic = models.ForeignKey(Topic, on_delete=models.SET_NULL, null=True, blank=True)
    
    # Live State
    is_active = models.BooleanField(default=True)
    is_locked = models.BooleanField(default=False) # Teacher can lock interaction
    current_model_state = models.TextField(default='{}', blank=True) # For syncing rotation/zoom (as JSON string)
    
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.room_type})"

class RoomParticipant(models.Model):
    room = models.ForeignKey(Room, on_delete=models.CASCADE, related_name='participants')
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    joined_at = models.DateTimeField(auto_now_add=True)
    is_online = models.BooleanField(default=True)
    has_control = models.BooleanField(default=False) # For student request control

    class Meta:
        unique_together = ('room', 'user')

class ChatMessage(models.Model):
    room = models.ForeignKey(Room, on_delete=models.CASCADE, related_name='messages')
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    content = models.TextField()
    is_question = models.BooleanField(default=False)
    is_pinned = models.BooleanField(default=False)
    upvotes = models.ManyToManyField(User, related_name='upvoted_messages', blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['timestamp']
