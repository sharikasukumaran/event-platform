
import csv
from django.db import transaction
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from django.core.mail import send_mail
from django.conf import settings
from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from events.models import Event, TicketCategory
from events.serializers import (
    EventSerializer,
    SectionSerializer,
    RegistrationFieldSerializer,
    TicketCategorySerializer,
)
from .models import Registration
from .serializers import RegistrationSerializer, OrganizerRegistrationSerializer


class PublicEventView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, slug):
        event = get_object_or_404(Event, slug=slug, is_published=True)
        tickets = TicketCategory.objects.filter(event=event)
        data = EventSerializer(event, context={"request": request}).data

        data.update({
            "sections": SectionSerializer(
                event.sections.filter(is_visible=True), many=True
            ).data,
            "fields": RegistrationFieldSerializer(
                event.form_fields.all(), many=True
            ).data,
            "tickets": TicketCategorySerializer(tickets, many=True).data,
            "registration_available": (
                event.registrations_open
                and (
                    event.max_registrations is None
                    or event.registrations.count() < event.max_registrations
                )
            ),
        })

        return Response(data)



class PublicRegistrationView(APIView):
    permission_classes = [AllowAny]

    def post(self, request, slug):
        with transaction.atomic():
            event = get_object_or_404(
                Event.objects.select_for_update(),
                slug=slug,
                is_published=True,
            )

            if not event.registrations_open:
                return Response(
                    {"detail": "Registrations are closed."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if (
                event.max_registrations is not None
                and event.registrations.count() >= event.max_registrations
            ):
                return Response(
                    {"detail": "Event registration limit reached."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            serializer = RegistrationSerializer(
                data=request.data,
                context={
                    "event": event,
                    "request": request,
                },
            )

            serializer.is_valid(raise_exception=True)

            # The serializer already gets the event from its context.
            # Do not pass event=event again here.
            registration = serializer.save()

        if registration.email:
            send_mail(
                subject=f"Registration confirmed: {event.name}",
                message=(
                    f"Hello {registration.full_name},\n\n"
                    f"Your registration for {event.name} is confirmed.\n"
                    f"Registration ID: {registration.registration_id}\n"
                    f"Ticket: {registration.ticket_category.name}\n\n"
                    "Thank you."
                ),
                from_email=getattr(settings, "DEFAULT_FROM_EMAIL", None),
                recipient_list=[registration.email],
                fail_silently=True,
            )

        return Response(
            {
                "message": "Registration successful.",
                "registration_id": str(registration.registration_id),
                "full_name": registration.full_name,
                "event_name": event.name,
                "ticket_name": registration.ticket_category.name,
            },
            status=status.HTTP_201_CREATED,
        )



class OrganizerParticipantsView(generics.ListAPIView):
    serializer_class = OrganizerRegistrationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        event = get_object_or_404(
            Event,
            pk=self.kwargs["event_id"],
            organization=self.request.user,
        )

        queryset = Registration.objects.filter(event=event).select_related(
            "ticket_category"
        ).order_by("-created_at")

        search = self.request.query_params.get("search")
        if search:
            from django.db.models import Q
            queryset = queryset.filter(
                Q(full_name__icontains=search)
                | Q(email__icontains=search)
                | Q(phone__icontains=search)
            )

        ticket = self.request.query_params.get("ticket")
        if ticket:
            queryset = queryset.filter(ticket_category_id=ticket)

        date = self.request.query_params.get("date")
        if date:
            queryset = queryset.filter(created_at__date=date)

        return queryset


class ExportParticipantsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, event_id):
        event = get_object_or_404(
            Event, pk=event_id, organization=request.user
        )

        response = HttpResponse(content_type="text/csv")
        response["Content-Disposition"] = (
            f'attachment; filename="event-{event.id}-participants.csv"'
        )

        writer = csv.writer(response)
        writer.writerow([
            "Registration ID",
            "Name",
            "Email",
            "Phone",
            "Ticket",
            "Registered At",
            "Answers",
        ])

        registrations = event.registrations.select_related(
            "ticket_category"
        ).order_by("-created_at")

        for registration in registrations:
            writer.writerow([
                registration.registration_id,
                registration.full_name,
                registration.email,
                registration.phone,
                registration.ticket_category.name,
                registration.created_at,
                registration.answers,
            ])

        return response


class AllOrganizerRegistrationsView(generics.ListAPIView):
    serializer_class = OrganizerRegistrationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Registration.objects.filter(
            event__organization=self.request.user
        ).select_related(
            "event", "ticket_category"
        ).order_by("-created_at")
