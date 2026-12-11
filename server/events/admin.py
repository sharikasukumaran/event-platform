
from django.contrib import admin
from .models import Event, LandingSection, RegistrationField, TicketCategory


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "organization",
        "category",
        "date",
        "is_published",
        "registrations_open",
        "created_at",
    )
    list_filter = ("category", "is_published", "registrations_open")
    search_fields = ("name", "organization__email", "slug")
    readonly_fields = ("slug", "created_at")


@admin.register(LandingSection)
class LandingSectionAdmin(admin.ModelAdmin):
    list_display = ("event", "title", "position", "is_visible")
    list_filter = ("is_visible",)
    search_fields = ("event__name", "title")


@admin.register(RegistrationField)
class RegistrationFieldAdmin(admin.ModelAdmin):
    list_display = ("event", "label", "field_type", "is_required", "position")
    list_filter = ("field_type", "is_required")
    search_fields = ("event__name", "label")


@admin.register(TicketCategory)
class TicketCategoryAdmin(admin.ModelAdmin):
    list_display = (
        "event",
        "name",
        "quantity",
        "registration_start",
        "registration_end",
    )
    search_fields = ("event__name", "name")
