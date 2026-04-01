from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AchievementViewSet, UserAchievementViewSet, ProgressViewSet

router = DefaultRouter()
router.register(r'badges', AchievementViewSet)
router.register(r'earned', UserAchievementViewSet, basename='userachievement')
router.register(r'progress', ProgressViewSet, basename='progress')

urlpatterns = [
    path('', include(router.urls)),
]
