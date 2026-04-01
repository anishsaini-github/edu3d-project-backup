from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework_simplejwt.authentication import JWTAuthentication

from .models import Model3D, Subject, Chapter, Topic, Subscription, Room, ChatMessage, RoomParticipant
from .serializers import (
    Model3DSerializer, SubjectSerializer, ChapterSerializer, 
    TopicSerializer, SubscriptionSerializer, RoomSerializer,
    ChatMessageSerializer, RoomParticipantSerializer
)
from achievements.logic import track_learning_progress, award_achievement

class SubjectViewSet(viewsets.ModelViewSet):
    queryset = Subject.objects.all()
    serializer_class = SubjectSerializer
    authentication_classes = [JWTAuthentication]
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

class ChapterViewSet(viewsets.ModelViewSet):
    queryset = Chapter.objects.all()
    serializer_class = ChapterSerializer
    authentication_classes = [JWTAuthentication]
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = Chapter.objects.all()
        subject_id = self.request.query_params.get('subject_id')
        if subject_id:
            queryset = queryset.filter(subject_id=subject_id)
        return queryset

class TopicViewSet(viewsets.ModelViewSet):
    queryset = Topic.objects.all()
    serializer_class = TopicSerializer
    authentication_classes = [JWTAuthentication]
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = Topic.objects.all()
        chapter_id = self.request.query_params.get('chapter_id')
        if chapter_id:
            queryset = queryset.filter(chapter_id=chapter_id)
        return queryset

    def retrieve(self, request, *args, **kwargs):
        response = super().retrieve(request, *args, **kwargs)
        if request.user.is_authenticated and request.user.role == 'student':
            instance = self.get_object()
            # Trigger achievement logic
            earned, data = track_learning_progress(request.user, instance)
            if earned:
                response.data['achievement_earned'] = data
        return response

class SubscriptionViewSet(viewsets.ModelViewSet):
    queryset = Subscription.objects.all()
    serializer_class = SubscriptionSerializer
    authentication_classes = [JWTAuthentication]
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Subscription.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class Model3DViewSet(viewsets.ModelViewSet):
    queryset = Model3D.objects.all()
    serializer_class = Model3DSerializer
    authentication_classes = [JWTAuthentication]
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(uploaded_by=self.request.user)

class RoomViewSet(viewsets.ModelViewSet):
    queryset = Room.objects.all()
    serializer_class = RoomSerializer
    authentication_classes = [JWTAuthentication]
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = Room.objects.filter(is_active=True)
        # Filter by type if provided
        room_type = self.request.query_params.get('room_type')
        if room_type:
            queryset = queryset.filter(room_type=room_type)
        return queryset

    def perform_create(self, serializer):
        user = self.request.user
        # Logic: Student can ONLY create GROUP rooms
        room_type = self.request.data.get('room_type', 'GROUP')
        if user.role == 'student' and room_type != 'GROUP':
             from rest_framework.exceptions import ValidationError
             raise ValidationError("Students can only create Group Study rooms.")
        
        room = serializer.save(created_by=user)
        # Automatically add creator as an online participant
        RoomParticipant.objects.create(room=room, user=user, is_online=True, has_control=True)
        
        # Trigger 'team_player' achievement
        if user.role == 'student':
            award_achievement(user, 'team_player')

    @action(detail=True, methods=['post'])
    def join(self, request, pk=None):
        room = self.get_object()
        user = request.user
        
        participant, created = RoomParticipant.objects.get_or_create(
            room=room, user=user,
            defaults={'is_online': True}
        )
        if not created:
            participant.is_online = True
            participant.save()
            
        # Trigger 'team_player' achievement
        if user.role == 'student':
             earned, data = award_achievement(user, 'team_player')
             # Note: We might want to pass this to frontend somehow
             return Response({'status': 'joined', 'achievement_earned': data if earned else None})
             
        return Response({'status': 'joined'})

class ChatMessageViewSet(viewsets.ModelViewSet):
    queryset = ChatMessage.objects.all()
    serializer_class = ChatMessageSerializer
    authentication_classes = [JWTAuthentication]
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        room_id = self.request.query_params.get('room_id')
        if room_id:
            return ChatMessage.objects.filter(room_id=room_id)
        return ChatMessage.objects.none()

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
