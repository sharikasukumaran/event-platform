
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_nested.routers import NestedDefaultRouter

from .views import (
    EventViewSet,
    LandingSectionViewSet,
    RegistrationFieldViewSet,
    TicketCategoryViewSet,
)

router = DefaultRouter()
router.register("events", EventViewSet, basename="event")

nested_router = NestedDefaultRouter(router, "events", lookup="event")
nested_router.register("sections", LandingSectionViewSet, basename="event-sections")
nested_router.register("fields", RegistrationFieldViewSet, basename="event-fields")
nested_router.register("tickets", TicketCategoryViewSet, basename="event-tickets")

urlpatterns = [
    path("", include(router.urls)),
    path("", include(nested_router.urls)),
]
