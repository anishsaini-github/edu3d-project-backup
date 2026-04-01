from django.core.management.base import BaseCommand
from achievements.models import Achievement

class Command(BaseCommand):
    help = 'Seeds initial achievements data'

    def handle(self, *args, **options):
        achievements_data = [
            # 1. Learning Achievements
            {
                'code': 'first_model',
                'title': 'First Model Viewed',
                'description': 'First 3D model opened',
                'category': 'LEARNING',
                'icon_name': 'Box',
                'xp_reward': 50
            },
            {
                'code': 'concept_explorer',
                'title': 'Concept Explorer',
                'description': 'Viewed 5 models in one subject',
                'category': 'LEARNING',
                'icon_name': 'Search',
                'xp_reward': 150
            },
            {
                'code': 'deep_learner',
                'title': 'Deep Learner',
                'description': 'Interacted with model (rotate/zoom) 10+ times',
                'category': 'LEARNING',
                'icon_name': 'Rotate3d',
                'xp_reward': 100
            },
            {
                'code': 'chapter_master',
                'title': 'Chapter Master',
                'description': 'Completed all models of a chapter',
                'category': 'LEARNING',
                'icon_name': 'CheckSquare',
                'xp_reward': 300
            },
            {
                'code': 'subject_finisher',
                'title': 'Subject Finisher',
                'description': 'Completed full subject',
                'category': 'LEARNING',
                'icon_name': 'Trophy',
                'xp_reward': 1000
            },
            # 2. Assignment Achievements
            {
                'code': 'first_assignment',
                'title': 'First Assignment',
                'description': 'Submitted first assignment',
                'category': 'ASSIGNMENT',
                'icon_name': 'FileText',
                'xp_reward': 100
            },
            {
                'code': 'on_time_star',
                'title': 'On-Time Star',
                'description': 'Submitted before deadline',
                'category': 'ASSIGNMENT',
                'icon_name': 'Clock',
                'xp_reward': 50
            },
            {
                'code': 'perfect_score',
                'title': 'Perfect Score',
                'description': '100% marks',
                'category': 'ASSIGNMENT',
                'icon_name': 'Star',
                'xp_reward': 200
            },
            {
                'code': 'practice_champion',
                'title': 'Practice Champion',
                'description': '10 assignments completed',
                'category': 'ASSIGNMENT',
                'icon_name': 'BarChart',
                'xp_reward': 500
            },
            # 3. Collaboration Achievements
            {
                'code': 'team_player',
                'title': 'Team Player',
                'description': 'Joined first collaboration room',
                'category': 'COLLABORATION',
                'icon_name': 'Users',
                'xp_reward': 100
            },
            {
                'code': 'curious_mind',
                'title': 'Curious Mind',
                'description': 'Asked 5 questions',
                'category': 'COLLABORATION',
                'icon_name': 'HelpCircle',
                'xp_reward': 150
            },
            {
                'code': 'active_learner',
                'title': 'Active Learner',
                'description': 'Active in 5 sessions',
                'category': 'COLLABORATION',
                'icon_name': 'Activity',
                'xp_reward': 300
            },
            # 4. Streak & Consistency
            {
                'code': 'streak_3',
                'title': '3-Day Streak',
                'description': 'Logged in 3 days in a row',
                'category': 'STREAK',
                'icon_name': 'Flame',
                'xp_reward': 100
            },
            {
                'code': 'streak_7',
                'title': '7-Day Streak',
                'description': 'Logged in 7 days in a row',
                'category': 'STREAK',
                'icon_name': 'Flame',
                'xp_reward': 300
            },
            {
                'code': 'consistency_king',
                'title': 'Consistency King',
                'description': 'No break in 30 days',
                'category': 'STREAK',
                'icon_name': 'Crown',
                'xp_reward': 2000
            },
        ]

        for data in achievements_data:
            obj, created = Achievement.objects.update_or_create(
                code=data['code'],
                defaults=data
            )
            if created:
                self.stdout.write(self.style.SUCCESS(f'Created achievement: {obj.title}'))
            else:
                self.stdout.write(self.style.WARNING(f'Updated achievement: {obj.title}'))
