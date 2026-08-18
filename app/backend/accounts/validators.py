"""Custom password validators for ElderCare Housing System."""
import re

from django.core.exceptions import ValidationError


class ComplexityValidator:
    """Require at least one uppercase letter, one lowercase letter,
    one digit, and one special character in the password."""

    message = (
        'Password must contain at least one uppercase letter, one lowercase letter, '
        'one digit, and one special character.'
    )

    def validate(self, password, user=None):
        if (
            not re.search(r'[A-Z]', password)
            or not re.search(r'[a-z]', password)
            or not re.search(r'\d', password)
            or not re.search(r'[^A-Za-z0-9]', password)
        ):
            raise ValidationError(self.message, code='password_not_complex')

    def get_help_text(self):
        return self.message
