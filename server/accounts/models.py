
from django.contrib.auth.models import AbstractUser
from django.db import models

class Organization(AbstractUser):
    email = models.EmailField(unique=True)
    organization_name = models.CharField(max_length=200, unique=True)
    phone = models.CharField(max_length=20, blank=True)
    description = models.TextField(blank=True)
    logo = models.ImageField(upload_to="organizations/", blank=True, null=True)

    def __str__(self):
        return self.organization_name or self.username
