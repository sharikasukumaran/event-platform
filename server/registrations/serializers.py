
import re
from datetime import date
from decimal import Decimal, InvalidOperation

from django.core.validators import validate_email
from django.core.exceptions import ValidationError as DjangoValidationError
from django.utils import timezone

from rest_framework import serializers

from events.models import RegistrationField
from .models import Registration


class RegistrationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Registration
        fields = [
            "id",
            "registration_id",
            "full_name",
            "email",
            "phone",
            "answers",
            "ticket_category",
        ]
        read_only_fields = ["id", "registration_id"]

    def validate_full_name(self, value):
        value = value.strip()

        if len(value) < 2:
            raise serializers.ValidationError(
                "Full name must contain at least 2 characters."
            )

        if len(value) > 150:
            raise serializers.ValidationError(
                "Full name cannot exceed 150 characters."
            )

        return value

    def validate_email(self, value):
        value = value.strip().lower()

        try:
            validate_email(value)
        except DjangoValidationError:
            raise serializers.ValidationError(
                "Enter a valid email address."
            )

        return value

    def validate_phone(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Phone number is required."
            )

        digits = re.sub(r"\D", "", value)

        if not re.fullmatch(r"\+?[0-9\s().-]+", value):
            raise serializers.ValidationError(
                "Enter a valid phone number."
            )

        if not 7 <= len(digits) <= 15:
            raise serializers.ValidationError(
                "Phone number must contain between 7 and 15 digits."
            )

        return value

    def validate_answers(self, value):
        if value is None:
            return {}

        if not isinstance(value, dict):
            raise serializers.ValidationError(
                "Registration answers must be an object."
            )

        return value

    def validate(self, attrs):
        event = self.context.get("event")

        if event is None:
            raise serializers.ValidationError(
                "Event information is missing."
            )

        if not event.is_published:
            raise serializers.ValidationError({
                "detail": "This event is not published."
            })

        if not event.registrations_open:
            raise serializers.ValidationError({
                "detail": "Registrations are closed."
            })

        email = attrs.get("email", "").strip().lower()

        if Registration.objects.filter(
            event=event,
            email__iexact=email
        ).exists():
            raise serializers.ValidationError({
                "email": "You have already registered for this event."
            })

        if (
            event.max_registrations is not None
            and event.registrations.count() >= event.max_registrations
        ):
            raise serializers.ValidationError({
                "detail": "The event registration limit has been reached."
            })

        ticket = attrs.get("ticket_category")

        if not ticket or ticket.event_id != event.id:
            raise serializers.ValidationError({
                "ticket_category": "Select a valid ticket category for this event."
            })

        now = timezone.now()

        if ticket.registration_start and now < ticket.registration_start:
            raise serializers.ValidationError({
                "ticket_category": "Registration for this ticket has not started."
            })

        if ticket.registration_end and now > ticket.registration_end:
            raise serializers.ValidationError({
                "ticket_category": "Registration for this ticket has ended."
            })

        if ticket.registrations.count() >= ticket.quantity:
            raise serializers.ValidationError({
                "ticket_category": "This ticket category is sold out."
            })

        answers = attrs.get("answers") or {}

        configured_fields = list(
            RegistrationField.objects.filter(event=event).order_by(
                "position", "id"
            )
        )

        valid_keys = {str(field.id) for field in configured_fields}
        submitted_keys = set(answers.keys())

        unknown_keys = submitted_keys - valid_keys

        if unknown_keys:
            raise serializers.ValidationError({
                "answers": "One or more submitted answers do not belong to this event's registration form."
            })

        validated_answers = {}

        for field in configured_fields:
            key = str(field.id)
            value = answers.get(key)

            message, cleaned_value = self.validate_custom_field(
                field, value
            )

            if message:
                raise serializers.ValidationError({
                    "answers": {
                        key: message
                    }
                })

            if value is not None:
                validated_answers[key] = cleaned_value

        attrs["answers"] = validated_answers

        return attrs

    def validate_custom_field(self, field, value):
        field_type = field.field_type
        label = field.label

        if value is None:
            value = ""

        if field.is_required:
            if value == "" or value == []:
                return f"{label} is required.", None

            if isinstance(value, str) and not value.strip():
                return f"{label} is required.", None

        if value == "" or value == []:
            return None, value

        if field_type in ["short_text", "long_text"]:
            if not isinstance(value, str):
                return f"{label} must contain text.", None

            value = value.strip()

            maximum = 500 if field_type == "short_text" else 5000

            if len(value) > maximum:
                return (
                    f"{label} cannot exceed {maximum} characters.",
                    None
                )

            return None, value

        if field_type == "email":
            if not isinstance(value, str):
                return f"{label} must be a valid email address.", None

            try:
                validate_email(value.strip())
            except DjangoValidationError:
                return f"Enter a valid email address for {label}.", None

            return None, value.strip().lower()

        if field_type == "phone":
            if not isinstance(value, str):
                return f"{label} must be a valid phone number.", None

            value = value.strip()
            digits = re.sub(r"\D", "", value)

            if (
                not re.fullmatch(r"\+?[0-9\s().-]+", value)
                or not 7 <= len(digits) <= 15
            ):
                return f"Enter a valid phone number for {label}.", None

            return None, value

        if field_type == "number":
            if isinstance(value, bool):
                return f"{label} must be a valid number.", None

            try:
                number = Decimal(str(value))
            except (InvalidOperation, ValueError, TypeError):
                return f"{label} must be a valid number.", None

            if not number.is_finite():
                return f"{label} must be a finite number.", None

            return None, str(number)

        if field_type == "date":
            if not isinstance(value, str):
                return f"{label} must be a valid date.", None

            try:
                date.fromisoformat(value)
            except ValueError:
                return f"Select a valid date for {label}.", None

            return None, value

        if field_type in ["dropdown", "radio"]:
            options = field.options or []

            if not isinstance(options, list):
                return f"Options for {label} are incorrectly configured.", None

            if not isinstance(value, str) or value not in options:
                return f"Select a valid option for {label}.", None

            return None, value

        if field_type == "checkbox":
            options = field.options or []

            if not isinstance(options, list):
                return f"Options for {label} are incorrectly configured.", None

            if not isinstance(value, list):
                return f"Select valid choices for {label}.", None

            if any(
                not isinstance(item, str) or item not in options
                for item in value
            ):
                return f"One or more choices for {label} are invalid.", None

            if len(value) != len(set(value)):
                return f"Duplicate choices are not allowed for {label}.", None

            return None, value

        return f"{label} has an unsupported field type.", None

    def create(self, validated_data):
        event = self.context["event"]

        return Registration.objects.create(
            event=event,
            **validated_data
        )


class OrganizerRegistrationSerializer(serializers.ModelSerializer):
    event_name = serializers.CharField(
        source="event.name",
        read_only=True
    )

    ticket_name = serializers.CharField(
        source="ticket_category.name",
        read_only=True
    )

    class Meta:
        model = Registration
        fields = [
            "id",
            "registration_id",
            "event",
            "event_name",
            "full_name",
            "email",
            "phone",
            "answers",
            "ticket_category",
            "ticket_name",
            "created_at",
        ]
