
import uuid
from django.db import models
from events.models import Event, TicketCategory


class Registration(models.Model):
    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name="registrations"
    )
    ticket_category = models.ForeignKey(
        TicketCategory,
        on_delete=models.PROTECT,
        related_name="registrations"
    )
    registration_id = models.UUIDField(
        default=uuid.uuid4,
        unique=True,
        editable=False
    )
    full_name = models.CharField(max_length=150)
    email = models.EmailField()
    phone = models.CharField(max_length=25, blank=True)
    answers = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["event", "email"],
                name="unique_event_registration_email"
            )
        ]

    def __str__(self):
        return f"{self.full_name} - {self.event}"
