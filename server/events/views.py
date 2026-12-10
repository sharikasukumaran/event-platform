from django.shortcuts import render

# Create your views here.
from rest_framework import viewsets, permissions
from .models import Event
from .serializers import EventSerializer
class EventViewSet(viewsets.ModelViewSet):
    serializer_class = EventSerializer
    permission_classes = [permissions.IsAuthenticated]
    def get_queryset(self):
        return Event.objects.filter(organization=self.request.user)
    def perform_create(self, serializer):
        serializer.save(organization=self.request.user)