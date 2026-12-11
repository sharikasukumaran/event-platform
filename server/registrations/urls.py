
from django.urls import path

from .views import (
    PublicEventView,
    PublicRegistrationView,
    OrganizerParticipantsView,
    ExportParticipantsView,
    AllOrganizerRegistrationsView,
)

urlpatterns = [
    path("public/events/<slug:slug>/", PublicEventView.as_view(), name="public-event"),
    path("public/events/<slug:slug>/register/", PublicRegistrationView.as_view(), name="public-register"),
    path("events/<int:event_id>/participants/", OrganizerParticipantsView.as_view(), name="event-participants"),
    path("events/<int:event_id>/participants/export/", ExportParticipantsView.as_view(), name="event-participants-export"),
    path("all/", AllOrganizerRegistrationsView.as_view(), name="all-registrations"),
]
