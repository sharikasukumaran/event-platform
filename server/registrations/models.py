import uuid
from django.core.exceptions import ValidationError
from django.core.validators import MinLengthValidator, RegexValidator
from django.db import models
from events.models import Event, TicketCategory

# Validators
name_validator = RegexValidator(
    regex=r"^[a-zA-Z\s.'-]+$",
    message="Full name can only contain letters, spaces, dots, hyphens, and apostrophes."
)

phone_validator = RegexValidator(
    regex=r"^(\+91[\-\s]?)?[6-9]\d{9}$",
    message="Enter a valid 10-digit Indian mobile number (e.g., 9876543210 or +919876543210)."
)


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
    full_name = models.CharField(
        max_length=150,
        validators=[
            MinLengthValidator(2, message="Full name must be at least 2 characters long."),
            name_validator,
        ]
    )
    email = models.EmailField()
    phone = models.CharField(
        max_length=25,
        blank=True,
        validators=[phone_validator]
    )
    answers = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        # Prevent the same email from registering twice for the same event
        constraints = [
            models.UniqueConstraint(
                fields=["event", "email"],
                name="unique_event_registration_email"
            )
        ]

    def clean(self):
        super().clean()

        # 1. Cross-field check: Ensure the selected ticket category belongs to the chosen event
        if self.event_id and self.ticket_category_id:
            if self.ticket_category.event_id != self.event_id:
                raise ValidationError({
                    "ticket_category": "Selected ticket category does not belong to this event."
                })

        # 2. Ensure 'answers' is a valid JSON object (dictionary) and not a list/string/int
        if self.answers is not None and not isinstance(self.answers, dict):
            raise ValidationError({
                "answers": "Answers must be a valid JSON object (key-value pairs)."
            })

    def __str__(self):
        return f"{self.full_name} - {self.event}"