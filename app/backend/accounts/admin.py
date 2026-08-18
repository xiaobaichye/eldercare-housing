from django.contrib import admin
from .models import User, Client, Staff, Admin as AdminProfile

admin.site.register(User)
admin.site.register(Client)
admin.site.register(Staff)
admin.site.register(AdminProfile)
