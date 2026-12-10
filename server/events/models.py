from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import MinLengthValidator, MinValueValidator
from django.db import models
from django.utils import timezone
from django.utils.text import slugify


class Event(models.Model):
    organization = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="events"
    )
    name = models.CharField(
        max_length=200,
        validators=[MinLengthValidator(3, message="Event name must be at least 3 characters long.")]
    )
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    description = models.TextField(
        validators=[MinLengthValidator(10, message="Description must be at least 10 characters long.")]
    )
    category = models.CharField(max_length=100, blank=True)
    event_date = models.DateField()
    start_time = models.TimeField()
    end_time = models.TimeField()
    venue = models.CharField(max_length=250, blank=True)
    is_online = models.BooleanField(default=False)
    contact_email = models.EmailField(blank=True)
    banner = models.ImageField(upload_to="events/banners/", blank=True, null=True)
    logo = models.ImageField(upload_to="events/logos/", blank=True, null=True)
    is_published = models.BooleanField(default=False)
    registrations_open = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def clean(self):
        super().clean()

        # 1. Ensure event_date is not in the past (only when creating a new event)
        if self.event_date and not self.pk:
            if self.event_date < timezone.localdate():
                raise ValidationError({"event_date": "Event date cannot be in the past."})

        # 2. Ensure end_time is after start_time
        if self.start_time and self.end_time:
            if self.end_time <= self.start_time:
                raise ValidationError({"end_time": "End time must be after start time."})

        # 3. Require a venue if the event is offline
        if not self.is_online and not self.venue.strip():
            raise ValidationError({"venue": "Venue is required for in-person events."})

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(self.name)[:180] or "event"
            candidate = base
            number = 2
            while Event.objects.filter(slug=candidate).exclude(pk=self.pk).exists():
                candidate = f"{base}-{number}"
                number += 1
            self.slug = candidate
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class LandingSection(models.Model):
    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name="sections"
    )
    section_type = models.CharField(max_length=40)
    title = models.CharField(max_length=200, blank=True)
    content = models.TextField(blank=True)
    position = models.PositiveIntegerField(default=0)
    is_visible = models.BooleanField(default=True)

    class Meta:
        ordering = ["position"]

    def clean(self):
        super().clean()
        if not self.title.strip() and not self.content.strip():
            raise ValidationError("A landing section must have either a title or content.")


class RegistrationField(models.Model):
    TYPES = [
        ("short_text", "Short text"),
        ("long_text", "Long text"),
        ("email", "Email"),
        ("phone", "Phone"),
        ("number", "Number"),
        ("dropdown", "Dropdown"),
        ("radio", "Radio"),
        ("checkbox", "Checkbox"),
        ("date", "Date")
    ]

    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name="form_fields"
    )
    label = models.CharField(
        max_length=150,
        validators=[MinLengthValidator(1, message="Field label cannot be empty.")]
    )
    field_type = models.CharField(max_length=20, choices=TYPES)
    required = models.BooleanField(default=False)
    options = models.JSONField(default=list, blank=True)
    position = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["position"]

    def clean(self):
        super().clean()
        choice_types = {"dropdown", "radio", "checkbox"}

        if self.field_type in choice_types:
            if not isinstance(self.options, list) or len(self.options) < 2:
                raise ValidationError({
                    "options": "Dropdown, radio, and checkbox fields must have at least 2 options."
                })


class TicketCategory(models.Model):
    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name="ticket_categories"
    )
    name = models.CharField(
        max_length=100,
        validators=[MinLengthValidator(2, message="Ticket category name must be at least 2 characters.")]
    )
    quantity = models.PositiveIntegerField(
        validators=[MinValueValidator(1, message="Ticket quantity must be at least 1.")]
    )
    registration_start = models.DateTimeField(null=True, blank=True)
    registration_end = models.DateTimeField(null=True, blank=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["event", "name"],
                name="unique_ticket_category_per_event"
            )
        ]

    def clean(self):
        super().clean()
        if self.registration_start and self.registration_end:
            if self.registration_end <= self.registration_start:
                raise ValidationError({
                    "registration_end": "Registration end time must be after registration start time."
                })