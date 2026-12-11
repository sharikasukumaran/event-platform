
from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator
from django.db import models
from django.utils.text import slugify
from django.utils import timezone


class Event(models.Model):
    organization = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="events"
    )
    name = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    description = models.TextField()
    category = models.CharField(max_length=100, blank=True)
    date = models.DateField()
    start_time = models.TimeField()
    end_time = models.TimeField()
    venue = models.CharField(max_length=255, blank=True)
    is_online = models.BooleanField(default=False)
    contact_email = models.EmailField(blank=True)
    banner = models.ImageField(upload_to="event_banners/", blank=True, null=True)
    logo = models.ImageField(upload_to="event_logos/", blank=True, null=True)
    max_registrations = models.PositiveIntegerField(
        blank=True,
        null=True,
        validators=[MinValueValidator(1)]
    )
    template_name = models.CharField(max_length=50, default="classic")
    theme_color = models.CharField(max_length=20, default="#2563eb")
    font_family = models.CharField(max_length=100, default="Arial")
    is_published = models.BooleanField(default=False)
    registrations_open = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if not self.slug:
            base_slug = slugify(self.name) or "event"
            slug = base_slug
            counter = 1
            while Event.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                slug = f"{base_slug}-{counter}"
                counter += 1
            self.slug = slug
        super().save(*args, **kwargs)

    def clean(self):
        if self.date and not self.pk and self.date < timezone.localdate():
            raise ValidationError({"date": "Event date cannot be in the past."})

        if self.start_time and self.end_time and self.end_time <= self.start_time:
            raise ValidationError({"end_time": "End time must be after start time."})

        if not self.is_online and not self.venue:
            raise ValidationError({"venue": "Venue is required for offline events."})

        if self.pk and self.max_registrations is not None:
            if self.registrations.count() > self.max_registrations:
                raise ValidationError({
                    "max_registrations": "Cannot set a limit below existing registrations."
                })

    def __str__(self):
        return self.name


class LandingSection(models.Model):
    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name="sections"
    )
    title = models.CharField(max_length=200, blank=True)
    content = models.TextField(blank=True)
    image = models.ImageField(upload_to="event_sections/", blank=True, null=True)
    position = models.PositiveIntegerField(default=0)
    is_visible = models.BooleanField(default=True)

    class Meta:
        ordering = ["position", "id"]

    def __str__(self):
        return self.title or f"Section {self.id}"


class RegistrationField(models.Model):
    FIELD_TYPES = [
        ("short_text", "Short Text"),
        ("long_text", "Long Text"),
        ("email", "Email"),
        ("phone", "Phone"),
        ("number", "Number"),
        ("dropdown", "Dropdown"),
        ("radio", "Radio"),
        ("checkbox", "Checkbox"),
        ("date", "Date"),
    ]

    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name="form_fields"
    )
    label = models.CharField(max_length=200)
    field_type = models.CharField(max_length=30, choices=FIELD_TYPES)
    is_required = models.BooleanField(default=False)
    options = models.JSONField(default=list, blank=True)
    position = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["position", "id"]

    def __str__(self):
        return self.label


class TicketCategory(models.Model):
    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name="ticket_categories"
    )
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    quantity = models.PositiveIntegerField(validators=[MinValueValidator(1)])
    registration_start = models.DateTimeField(blank=True, null=True)
    registration_end = models.DateTimeField(blank=True, null=True)

    class Meta:
        ordering = ["id"]
        constraints = [
            models.UniqueConstraint(
                fields=["event", "name"],
                name="unique_ticket_name_per_event"
            )
        ]

    def clean(self):
        if (
            self.registration_start
            and self.registration_end
            and self.registration_end <= self.registration_start
        ):
            raise ValidationError({
                "registration_end": "Registration end must be after registration start."
            })

        if self.pk and self.registrations.count() > self.quantity:
            raise ValidationError({
                "quantity": "Cannot reduce ticket quantity below registrations already made."
            })

    def __str__(self):
        return f"{self.event.name} - {self.name}"
