from django.contrib.auth.models import AbstractUser
from django.core.validators import MinLengthValidator, RegexValidator
from django.db import models

org_name_validator = RegexValidator(
    regex=r"^[a-zA-Z0-9\s&.,'()-]+$",
    message="Organization name can only contain letters, numbers, spaces, and basic punctuation (& . , ' ( ) -)."
)

phone_validator = RegexValidator(
    regex=r"^(\+91[\-\s]?)?[6-9]\d{9}$",
    message="Enter a valid 10-digit Indian mobile number (e.g., 9876543210 or +919876543210)."
)


class Organization(AbstractUser):
    # Override AbstractUser's email to require it and prevent duplicate accounts
    email = models.EmailField(unique=True)

    organization_name = models.CharField(
        max_length=200,
        unique=True,
        validators=[
            MinLengthValidator(2, message="Organization name must be at least 2 characters long."),
            org_name_validator,
        ]
    )
    phone = models.CharField(
        max_length=20,
        blank=True,
        validators=[phone_validator]
    )

    def clean(self):
        super().clean()
        if self.organization_name:
            self.organization_name = self.organization_name.strip()
        if self.email:
            self.email = self.email.lower().strip()

    def __str__(self):
        return self.organization_name or self.username