
from rest_framework import serializers
from .models import Organization

class SignupSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = Organization
        fields = [
            "id",
            "username",
            "email",
            "organization_name",
            "phone",
            "password"
        ]

    def create(self, validated_data):
        return Organization.objects.create_user(**validated_data)
