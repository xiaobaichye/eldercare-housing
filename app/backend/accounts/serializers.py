from django.contrib.auth.password_validation import validate_password as django_validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers
from .models import User

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    role = serializers.ChoiceField(choices=User.ROLE_CHOICES, default='client')
    username = serializers.CharField(required=False)

    class Meta:
        model = User
        fields = ['email', 'password', 'role', 'username']

    def validate_role(self, value):
        if value == 'admin':
            raise serializers.ValidationError('Cannot register as admin.')
        return value

    def validate_password(self, value):
        try:
            django_validate_password(value)
        except DjangoValidationError as exc:
            raise serializers.ValidationError(list(exc.messages))
        return value

    def create(self, validated_data):
        user = User.objects.create_user(
            email=validated_data['email'],
            username=validated_data.get('username', validated_data['email'].split('@')[0]),
            password=validated_data['password'],
            role=validated_data.get('role', 'client'),
        )
        from .models import Client, Staff
        if user.role == 'client':
            Client.objects.create(user=user, username=user.username)
        elif user.role == 'staff':
            Staff.objects.create(user=user)
        return user

class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'email', 'username', 'role', 'date_joined']
        read_only_fields = fields


class ProfileUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['username', 'email']

    def validate_email(self, value):
        user = self.context['request'].user
        if User.objects.exclude(pk=user.pk).filter(email=value).exists():
            raise serializers.ValidationError('This email is already in use.')
        return value

    def update(self, instance, validated_data):
        instance = super().update(instance, validated_data)
        if 'username' in validated_data and hasattr(instance, 'client_profile'):
            instance.client_profile.username = validated_data['username']
            instance.client_profile.save(update_fields=['username'])
        return instance
