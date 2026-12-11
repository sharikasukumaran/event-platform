
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.shortcuts import get_object_or_404

from .models import Event, LandingSection, RegistrationField, TicketCategory
from .serializers import (
    EventSerializer,
    SectionSerializer,
    RegistrationFieldSerializer,
    TicketCategorySerializer,
)


class EventViewSet(viewsets.ModelViewSet):
    serializer_class = EventSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Event.objects.filter(
            organization=self.request.user
        ).order_by("-created_at")

    def perform_create(self, serializer):
        serializer.save(organization=self.request.user)

    @action(detail=True, methods=["post"])
    def publish(self, request, pk=None):
        event = self.get_object()

        if not event.description:
            return Response(
                {"detail": "Add an event description before publishing."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not event.ticket_categories.exists():
            return Response(
                {"detail": "Add at least one ticket category before publishing."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        event.is_published = True
        event.save()
        return Response({
            "message": "Event published successfully.",
            "public_url": f"/event/{event.slug}",
        })

    @action(detail=True, methods=["post"])
    def unpublish(self, request, pk=None):
        event = self.get_object()
        event.is_published = False
        event.save()
        return Response({"message": "Event unpublished successfully."})

    @action(detail=True, methods=["post"])
    def close_registrations(self, request, pk=None):
        event = self.get_object()
        event.registrations_open = False
        event.save()
        return Response({"message": "Registrations closed successfully."})

    @action(detail=True, methods=["post"])
    def open_registrations(self, request, pk=None):
        event = self.get_object()
        event.registrations_open = True
        event.save()
        return Response({"message": "Registrations opened successfully."})


class OwnedNestedViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]

    def get_event(self):
        return get_object_or_404(
            Event,
            pk=self.kwargs["event_pk"],
            organization=self.request.user,
        )

    def get_queryset(self):
        return self.queryset.filter(event=self.get_event())

    def perform_create(self, serializer):
        serializer.save(event=self.get_event())


class LandingSectionViewSet(OwnedNestedViewSet):
    serializer_class = SectionSerializer
    queryset = LandingSection.objects.all()


class RegistrationFieldViewSet(OwnedNestedViewSet):
    serializer_class = RegistrationFieldSerializer
    queryset = RegistrationField.objects.all()


class TicketCategoryViewSet(OwnedNestedViewSet):
    serializer_class = TicketCategorySerializer
    queryset = TicketCategory.objects.all()
