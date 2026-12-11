
from django.contrib import admin
from .models import Registration

@admin.register(Registration)
class RegistrationAdmin(admin.ModelAdmin):
    list_display = (
        "registration_id",
        "full_name",
        "email",
        "phone",
        "event",
        "ticket_category",
        "created_at"
    )
    search_fields = (
        "registration_id",
        "full_name",
        "email",
        "phone",
        "event__name"
    )
    list_filter = (
        "event",
        "ticket_category",
        "created_at"
    )
    ordering = ("-created_at",)
    readonly_fields = ("registration_id", "created_at", "answers")
    date_hierarchy = "created_at"
