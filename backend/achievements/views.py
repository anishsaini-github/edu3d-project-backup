from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework_simplejwt.authentication import JWTAuthentication
from .models import Achievement, UserAchievement, StudentProgress
from .serializers import (
    AchievementSerializer, UserAchievementSerializer, 
    StudentProgressSerializer, LeaderboardSerializer
)

class AchievementViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Achievement.objects.all()
    serializer_class = AchievementSerializer
    authentication_classes = [JWTAuthentication]
    permission_classes = [permissions.IsAuthenticated]

class UserAchievementViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = UserAchievementSerializer
    authentication_classes = [JWTAuthentication]
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return UserAchievement.objects.filter(user=self.request.user)

class ProgressViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = StudentProgressSerializer
    authentication_classes = [JWTAuthentication]
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return StudentProgress.objects.filter(user=self.request.user)

    @action(detail=False, methods=['get'])
    def my_progress(self, request):
        progress, created = StudentProgress.objects.get_or_create(user=request.user)
        # Update streak on access
        progress.update_streak()
        serializer = self.get_serializer(progress)
        return Response(serializer.data)

    @action(detail=False, methods=['post'])
    def track_interaction(self, request):
        progress, created = StudentProgress.objects.get_or_create(user=request.user)
        from .logic import award_achievement
        
        # We only track if they don't have the badge yet to save DB hits
        from .models import UserAchievement, Achievement
        badge_code = 'deep_learner'
        
        if not UserAchievement.objects.filter(user=request.user, achievement__code=badge_code).exists():
            progress.models_viewed_count += 1 # We use this as a proxy or add a new field
            # Actually let's use a specific counter if we want, but models_viewed_count is close enough for MVP
            # Or better, just increment a local count in frontend and send a "milestone reached" event?
            # No, let's just increment and check.
            
            # Award XP for interaction anyway? Maybe a small amount.
            from .logic import grant_xp
            grant_xp(request.user, 1) # 1 XP per interaction
            
            progress.save()
            
            if progress.models_viewed_count >= 10:
                earned, data = award_achievement(request.user, badge_code)
                return Response({'status': 'tracked', 'achievement_earned': data if earned else None})
        
        return Response({'status': 'tracked'})

    @action(detail=False, methods=['get'])
    def leaderboard(self, request):
        # Top 10 by XP
        top_students = StudentProgress.objects.select_related('user').order_by('-total_xp')[:10]
        serializer = LeaderboardSerializer(top_students, many=True)
        return Response(serializer.data)
