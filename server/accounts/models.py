from django.db import models
# Create your models here.
#accounts/models.py — simplified starting point
from django.contrib.auth.models import AbstractUser
from django.db import models
#Each organization logs in and manages its own events and registrations.
class Organization(AbstractUser):
    organization_name = models.CharField(max_length=200)
    phone = models.CharField(max_length=20, blank=True)