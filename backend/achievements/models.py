from django.db import models
from django.conf import settings
from django.utils import timezone

class Achievement(models.Model):
    CATEGORY_CHOICES = [
        ('LEARNING', 'Learning Achievements'),
        ('ASSIGNMENT', 'Assignment Achievements'),
        ('COLLABORATION', 'Collaboration Achievements'),
        ('STREAK', 'Streak & Consistency'),
        ('SPECIAL', 'Special / Rare Badges'),
    ]

    title = models.CharField(max_length=200)
    description = models.TextField()
    icon_name = models.CharField(max_length=50, default='Award') # Lucide icon name
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES)
    xp_reward = models.PositiveIntegerField(default=10)
    
    # Condition matching keys (e.g. 'first_model', 'chapter_complete')
    code = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return f"{self.title} ({self.category})"

class UserAchievement(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='earned_achievements')
    achievement = models.ForeignKey(Achievement, on_delete=models.CASCADE)
    earned_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'achievement')

    def __str__(self):
        return f"{self.user.username} earned {self.achievement.title}"

class StudentProgress(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='progress')
    total_xp = models.PositiveIntegerField(default=0)
    level = models.PositiveIntegerField(default=1)
    
    # Streak tracking
    streak_count = models.PositiveIntegerField(default=0)
    longest_streak = models.PositiveIntegerField(default=0)
    last_active_date = models.DateField(null=True, blank=True)
    
    # Counters for logic
    models_viewed_count = models.PositiveIntegerField(default=0)
    assignments_completed_count = models.PositiveIntegerField(default=0)
    collaborations_joined_count = models.PositiveIntegerField(default=0)
    questions_asked_count = models.PositiveIntegerField(default=0)

    def __str__(self):
        return f"{self.user.username} - Level {self.level} ({self.total_xp} XP)"

    def add_xp(self, amount):
        self.total_xp += amount
        # Basic level up logic: level = (xp // 100) + 1
        new_level = (self.total_xp // 100) + 1
        if new_level > self.level:
            self.level = new_level
            return True # Leveled up
        return False

    def update_streak(self):
        today = timezone.now().date()
        if self.last_active_date is None:
            self.streak_count = 1
        else:
            diff = (today - self.last_active_date).days
            if diff == 1:
                self.streak_count += 1
            elif diff > 1:
                self.streak_count = 1
            # if diff == 0, keep as is
        
        if self.streak_count > self.longest_streak:
            self.longest_streak = self.streak_count
        
        self.last_active_date = today
        self.save()
