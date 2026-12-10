from rest_framework import serializers
from .models import Event
class EventSerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        fields = ["id", "name", "slug", "description", "status", "created_at"]
        read_only_fields = ["id", "created_at"]

