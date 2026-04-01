from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import SubjectViewSet, ChapterViewSet, TopicViewSet, SubscriptionViewSet, Model3DViewSet, RoomViewSet, ChatMessageViewSet

router = DefaultRouter()
router.register(r'subjects', SubjectViewSet)
router.register(r'chapters', ChapterViewSet)
router.register(r'topics', TopicViewSet)
router.register(r'subscriptions', SubscriptionViewSet)
router.register(r'rooms', RoomViewSet)
router.register(r'messages', ChatMessageViewSet)
router.register(r'', Model3DViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
