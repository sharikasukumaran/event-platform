
from django.conf import settings
from django.db import models
from django.utils.text import slugify

class Event(models.Model):
    organization = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="events"
    )
    name = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True)
    description = models.TextField()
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
    label = models.CharField(max_length=150)
    field_type = models.CharField(max_length=20, choices=TYPES)
    required = models.BooleanField(default=False)
    options = models.JSONField(default=list, blank=True)
    position = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["position"]

class TicketCategory(models.Model):
    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name="ticket_categories"
    )
    name = models.CharField(max_length=100)
    quantity = models.PositiveIntegerField()
    registration_start = models.DateTimeField(null=True, blank=True)
    registration_end = models.DateTimeField(null=True, blank=True)

    class Meta:
        unique_together = ("event", "name")
