from rest_framework import serializers
from .models import Model3D, Subject, Chapter, Topic, Subscription, Room, ChatMessage, RoomParticipant

class SubjectSerializer(serializers.ModelSerializer):
    is_subscribed = serializers.SerializerMethodField()

    class Meta:
        model = Subject
        fields = ['id', 'name', 'description', 'icon_name', 'image', 'is_subscribed', 'created_at']

    def get_is_subscribed(self, obj):
        user = self.context.get('request').user
        if user.is_authenticated:
            return Subscription.objects.filter(user=user, subject=obj).exists()
        return False

class ChapterSerializer(serializers.ModelSerializer):
    class Meta:
        model = Chapter
        fields = ['id', 'subject', 'name', 'order']

class TopicSerializer(serializers.ModelSerializer):
    class Meta:
        model = Topic
        fields = ['id', 'chapter', 'name', 'model_file', 'image', 'theory', 'is_preview', 'order']

    def to_representation(self, instance):
        ret = super().to_representation(instance)
        request = self.context.get('request')
        user = request.user if request else None

        # If it's a preview, the user is subscribed, or the user is a teacher, show everything.
        is_subscribed = False
        is_teacher = False
        if user and user.is_authenticated:
            is_teacher = getattr(user, 'role', None) == 'teacher'
            is_subscribed = Subscription.objects.filter(
                user=user, 
                subject=instance.chapter.subject
            ).exists()

        if not instance.is_preview and not is_subscribed and not is_teacher:
            ret['model_file'] = None
            ret['theory'] = "Subscribe to this subject to view full content."
        
        return ret

class SubscriptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Subscription
        fields = ['id', 'user', 'subject', 'subscribed_at']
        read_only_fields = ['user']

class Model3DSerializer(serializers.ModelSerializer):
    class Meta:
        model = Model3D
        fields = '__all__'
        read_only_fields = ['uploaded_by']

class RoomParticipantSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    class Meta:
        model = RoomParticipant
        fields = ['id', 'user', 'username', 'joined_at', 'is_online', 'has_control']

class ChatMessageSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    class Meta:
        model = ChatMessage
        fields = ['id', 'user', 'username', 'content', 'is_question', 'is_pinned', 'timestamp']

class RoomSerializer(serializers.ModelSerializer):
    created_by_username = serializers.CharField(source='created_by.username', read_only=True)
    participant_count = serializers.SerializerMethodField()
    subject_name = serializers.CharField(source='subject.name', read_only=True)

    class Meta:
        model = Room
        fields = [
            'id', 'name', 'room_type', 'privacy', 'created_by', 'created_by_username',
            'subject', 'subject_name', 'chapter', 'topic', 'is_active', 'is_locked',
            'current_model_state', 'created_at', 'participant_count'
        ]
        read_only_fields = ['created_by']

    def get_participant_count(self, obj):
        return obj.participants.filter(is_online=True).count()
