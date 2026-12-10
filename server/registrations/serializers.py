
from rest_framework import serializers
from .models import Registration

class RegistrationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Registration
        fields = [
            "registration_id",
            "full_name",
            "email",
            "phone",
            "answers",
            "ticket_category",
            "created_at"
        ]
        read_only_fields = ["registration_id", "created_at"]
