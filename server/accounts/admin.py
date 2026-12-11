
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import Organization

@admin.register(Organization)
class OrganizationAdmin(UserAdmin):
    list_display = ("username", "organization_name", "email", "phone", "is_staff", "is_active")
    search_fields = ("username", "organization_name", "email", "phone")
    list_filter = ("is_staff", "is_active", "is_superuser")
    ordering = ("organization_name",)

    fieldsets = UserAdmin.fieldsets + (
        ("Organization Details", {
            "fields": ("organization_name", "phone", "description", "logo")
        }),
    )

    add_fieldsets = UserAdmin.add_fieldsets + (
        ("Organization Details", {
            "fields": ("organization_name", "email", "phone", "description", "logo")
        }),
    )
