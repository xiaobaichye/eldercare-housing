"""Canonical lists of allowed facility types and levels of care.

Used by the facility-options endpoint, the profile update serializer,
and the MOH sync command to keep dropdown choices consistent.
"""

FACILITY_TYPES = [
    'Community Hospital',
    'Day Care Centre',
    'Eldercare Service',
    'Home Care',
    'Hospice',
    'Nursing Home',
]

LEVELS_OF_CARE = [
    'Basic',
    'High Dependency',
    'Intermediate',
    'Palliative',
    'Subacute',
]
