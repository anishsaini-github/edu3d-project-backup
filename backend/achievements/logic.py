from .models import Achievement, UserAchievement, StudentProgress
from django.db import transaction
import logging

logger = logging.getLogger(__name__)

def grant_xp(user, amount):
    """Adds XP to student progress and checks for level up."""
    progress, created = StudentProgress.objects.get_or_create(user=user)
    leveled_up = progress.add_xp(amount)
    progress.save()
    return leveled_up, progress.level

def award_achievement(user, achievement_code):
    """Awards a specific achievement to a user if they don't have it."""
    try:
        achievement = Achievement.objects.get(code=achievement_code)
        
        # Check if already earned
        if UserAchievement.objects.filter(user=user, achievement=achievement).exists():
            return False, None

        with transaction.atomic():
            UserAchievement.objects.create(user=user, achievement=achievement)
            # Grant XP reward
            leveled_up, new_level = grant_xp(user, achievement.xp_reward)
            
            logger.info(f"User {user.username} earned achievement: {achievement.title}")
            return True, {
                'title': achievement.title,
                'reward': achievement.xp_reward,
                'leveled_up': leveled_up,
                'level': new_level
            }
    except Achievement.DoesNotExist:
        logger.error(f"Achievement with code {achievement_code} does not exist.")
        return False, None

def track_learning_progress(user, topic):
    """Tracks model views and awards related achievements."""
    progress, created = StudentProgress.objects.get_or_create(user=user)
    
    # Simple logic for 'first_model'
    if progress.models_viewed_count == 0:
        progress.models_viewed_count = 1
        progress.save()
        return award_achievement(user, 'first_model')
    
    progress.models_viewed_count += 1
    progress.save()
    
    # 1. Concept Explorer: Viewed 5 models in one subject
    from models3d.models import Topic
    subject = topic.chapter.subject
    viewed_in_subject_count = Topic.objects.filter(
        chapter__subject=subject,
        # We'd need a separate model to track unique views per topic 
        # to be 100% accurate, but for MVP we can use counters or 
        # just reward it if models_viewed_count % 5 == 0 in a subject context.
        # For now, let's keep it simple: every 5 total models viewed grants it if not owned.
    )
    if progress.models_viewed_count % 5 == 0:
         award_achievement(user, 'concept_explorer')

    # 2. Chapter Master: all models in a chapter
    chapter_topics_count = Topic.objects.filter(chapter=topic.chapter).count()
    # If student viewed same amount of total models as in chapter, maybe? 
    # Real logic needs a bridge table 'UserTopicView'.
    # Let's add that for completeness if we want a robust system.
    
    return False, None

def track_assignment_submission(user):
    """Tracks assignments and awards related achievements."""
    progress, created = StudentProgress.objects.get_or_create(user=user)
    
    if progress.assignments_completed_count == 0:
        progress.assignments_completed_count = 1
        progress.save()
        return award_achievement(user, 'first_assignment')
    
    progress.assignments_completed_count += 1
    progress.save()
    
    if progress.assignments_completed_count == 10:
        return award_achievement(user, 'practice_champion')
        
    return False, None
