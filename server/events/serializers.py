
from rest_framework import serializers
from django.utils import timezone
from .models import Event, LandingSection, RegistrationField, TicketCategory


class EventSerializer(serializers.ModelSerializer):
    registration_count = serializers.SerializerMethodField()
    remaining_registrations = serializers.SerializerMethodField()
    public_url = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = "__all__"
        read_only_fields = [
            "organization",
            "slug",
            "is_published",
            "created_at",
        ]

    def get_registration_count(self, obj):
        return obj.registrations.count()

    def get_remaining_registrations(self, obj):
        if obj.max_registrations is None:
            return None
        return max(0, obj.max_registrations - obj.registrations.count())

    def get_public_url(self, obj):
        return f"/event/{obj.slug}"

    def validate(self, attrs):
        start = attrs.get("start_time", getattr(self.instance, "start_time", None))
        end = attrs.get("end_time", getattr(self.instance, "end_time", None))
        online = attrs.get("is_online", getattr(self.instance, "is_online", False))
        venue = attrs.get("venue", getattr(self.instance, "venue", ""))

        if start and end and end <= start:
            raise serializers.ValidationError({
                "end_time": "End time must be after start time."
            })

        if not online and not venue:
            raise serializers.ValidationError({
                "venue": "Venue is required for offline events."
            })

        if not self.instance:
            date = attrs.get("date")
            if date and date < timezone.localdate():
                raise serializers.ValidationError({
                    "date": "Event date cannot be in the past."
                })

        max_registrations = attrs.get(
            "max_registrations",
            getattr(self.instance, "max_registrations", None)
        )
        if (
            self.instance
            and max_registrations is not None
            and self.instance.registrations.count() > max_registrations
        ):
            raise serializers.ValidationError({
                "max_registrations": "Cannot set a limit below existing registrations."
            })

        return attrs


class SectionSerializer(serializers.ModelSerializer):
    class Meta:
        model = LandingSection
        fields = "__all__"
        read_only_fields = ["event"]

    def validate(self, attrs):
        title = attrs.get("title", getattr(self.instance, "title", ""))
        content = attrs.get("content", getattr(self.instance, "content", ""))
        if not title and not content:
            raise serializers.ValidationError(
                "A section must have a title or content."
            )
        return attrs


class RegistrationFieldSerializer(serializers.ModelSerializer):
    class Meta:
        model = RegistrationField
        fields = "__all__"
        read_only_fields = ["event"]

    def validate(self, attrs):
        field_type = attrs.get(
            "field_type",
            getattr(self.instance, "field_type", "")
        )
        options = attrs.get(
            "options",
            getattr(self.instance, "options", [])
        )

        if field_type in ["dropdown", "radio", "checkbox"]:
            if not isinstance(options, list) or len(options) < 2:
                raise serializers.ValidationError({
                    "options": "Provide at least two options for this field."
                })
            if any(not isinstance(option, str) or not option.strip() for option in options):
                raise serializers.ValidationError({
                    "options": "Options must be non-empty text."
                })

        return attrs


class TicketCategorySerializer(serializers.ModelSerializer):
    sold_count = serializers.SerializerMethodField()
    remaining = serializers.SerializerMethodField()
    available = serializers.SerializerMethodField()

    class Meta:
        model = TicketCategory
        fields = "__all__"
        read_only_fields = ["event"]

    def get_sold_count(self, obj):
        return obj.registrations.count()

    def get_remaining(self, obj):
        return max(0, obj.quantity - obj.registrations.count())

    def get_available(self, obj):
        now = timezone.now()
        within_window = (
            (obj.registration_start is None or now >= obj.registration_start)
            and (obj.registration_end is None or now <= obj.registration_end)
        )
        return self.get_remaining(obj) > 0 and within_window

    def validate(self, attrs):
        start = attrs.get(
            "registration_start",
            getattr(self.instance, "registration_start", None)
        )
        end = attrs.get(
            "registration_end",
            getattr(self.instance, "registration_end", None)
        )
        quantity = attrs.get(
            "quantity",
            getattr(self.instance, "quantity", None)
        )

        if start and end and end <= start:
            raise serializers.ValidationError({
                "registration_end": "Registration end must be after registration start."
            })

        if (
            self.instance
            and quantity is not None
            and self.instance.registrations.count() > quantity
        ):
            raise serializers.ValidationError({
                "quantity": "Cannot reduce quantity below existing registrations."
            })

        return attrs
