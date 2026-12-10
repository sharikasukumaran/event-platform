
from rest_framework import serializers
from .models import Event, LandingSection, RegistrationField, TicketCategory

class EventSerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        exclude = ["organization"]

class SectionSerializer(serializers.ModelSerializer):
    class Meta:
        model = LandingSection
        fields = "__all__"
        read_only_fields = ["event"]

class RegistrationFieldSerializer(serializers.ModelSerializer):
    class Meta:
        model = RegistrationField
        fields = "__all__"
        read_only_fields = ["event"]

class TicketCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = TicketCategory
        fields = "__all__"
        read_only_fields = ["event"]
