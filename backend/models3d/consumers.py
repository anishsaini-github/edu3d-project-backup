import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from .models import Room, RoomParticipant, ChatMessage

class RoomConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.room_id = self.scope['url_route']['kwargs']['room_id']
        self.room_group_name = f'room_{self.room_id}'

        # Join room group
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )

        await self.accept()

    async def disconnect(self, close_code):
        # Leave room group
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )

    async def receive(self, text_data):
        data = json.loads(text_data)
        message_type = data.get('type')

        if message_type == 'model_sync':
            # Sync model rotation, zoom, etc.
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    'type': 'broadcast_model_state',
                    'state': data.get('state'),
                    'sender_channel_name': self.channel_name
                }
            )
        elif message_type == 'chat_message':
            # Handle chat/Q&A
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    'type': 'broadcast_chat',
                    'message': data.get('message'),
                    'user': data.get('user'),
                    'is_question': data.get('is_question', False)
                }
            )
        elif message_type == 'teacher_control':
            # Sync teacher specific actions (lock, highlight)
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    'type': 'broadcast_control',
                    'action': data.get('action'),
                    'params': data.get('params')
                }
            )

    async def broadcast_model_state(self, event):
        # Don't send back to the sender
        if self.channel_name != event.get('sender_channel_name'):
            await self.send(text_data=json.dumps({
                'type': 'model_sync',
                'state': event['state']
            }))

    async def broadcast_chat(self, event):
        await self.send(text_data=json.dumps({
            'type': 'chat_message',
            'message': event['message'],
            'user': event['user'],
            'is_question': event['is_question']
        }))

    async def broadcast_control(self, event):
        await self.send(text_data=json.dumps({
            'type': 'teacher_control',
            'action': event['action'],
            'params': event['params']
        }))
