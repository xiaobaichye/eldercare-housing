"""
Management command to seed the database with sample data for development.
Usage: python manage.py seed_data
"""
from decimal import Decimal

from django.core.management.base import BaseCommand

from accounts.models import User, Client, Staff, Admin as AdminProfile
from facilities.models import Facility, FacilityProfile, CapacityInfo, RoomPricing
from reviews.models import Review
from bookmarks.models import Bookmark
from claims.models import FacilityClaim


FACILITIES = [
    {
        'name': 'Bright Hill Evergreen Home',
        'address': '1 Bright Hill Drive, Singapore 579700',
        'facility_type': 'Nursing Home',
        'level_of_care': 'High Dependency',
        'latitude': 1.3611,
        'longitude': 103.8337,
        'description': 'A well-established nursing home providing comprehensive long-term care services for elderly residents with complex medical needs.',
        'contact_no': '+65 6453 6977',
        'contact_email': 'info@brighthillhome.org.sg',
        'total_beds': 250,
        'available_beds': 12,
        'vacancy_status': 'limited',
        'rooms': [
            ('Single Room', Decimal('3500.00'), Decimal('5000.00')),
            ('Twin Sharing', Decimal('2200.00'), Decimal('3200.00')),
            ('4-Bed Ward', Decimal('1500.00'), Decimal('2200.00')),
        ],
    },
    {
        'name': 'Lions Home for the Elders',
        'address': '10 Leong Kuan Beo Drive, Singapore 169606',
        'facility_type': 'Nursing Home',
        'level_of_care': 'Intermediate',
        'latitude': 1.2803,
        'longitude': 103.8233,
        'description': 'A community-focused nursing home providing rehabilitative and intermediate care in a warm family environment.',
        'contact_no': '+65 6272 6811',
        'contact_email': 'enquiry@lionshome.org.sg',
        'total_beds': 180,
        'available_beds': 25,
        'vacancy_status': 'available',
        'rooms': [
            ('Single Room', Decimal('3000.00'), Decimal('4200.00')),
            ('Twin Sharing', Decimal('2000.00'), Decimal('2800.00')),
            ('6-Bed Ward', Decimal('1200.00'), Decimal('1800.00')),
        ],
    },
    {
        'name': 'NTUC Health Nursing Home (Jurong West)',
        'address': '11 Jurong West Street 64, Singapore 648347',
        'facility_type': 'Nursing Home',
        'level_of_care': 'High Dependency',
        'latitude': 1.3488,
        'longitude': 103.7082,
        'description': 'Modern nursing home with state-of-the-art rehabilitation facilities and dementia care programs.',
        'contact_no': '+65 6515 0700',
        'contact_email': 'jwnursinghome@ntuchealth.sg',
        'total_beds': 320,
        'available_beds': 0,
        'vacancy_status': 'full',
        'rooms': [
            ('Single Room', Decimal('4000.00'), Decimal('5500.00')),
            ('Twin Sharing', Decimal('2500.00'), Decimal('3500.00')),
            ('Multi-Bed Ward', Decimal('1600.00'), Decimal('2400.00')),
        ],
    },
    {
        'name': 'Ren Ci Hospital (Bukit Batok)',
        'address': '71 Bukit Batok Street 11, Singapore 658892',
        'facility_type': 'Community Hospital',
        'level_of_care': 'Subacute',
        'latitude': 1.3490,
        'longitude': 103.7538,
        'description': 'Specialised community hospital offering subacute care, rehabilitation, and palliative services.',
        'contact_no': '+65 6358 0777',
        'contact_email': 'info@renci.org.sg',
        'total_beds': 200,
        'available_beds': 8,
        'vacancy_status': 'limited',
        'rooms': [
            ('Single Room', Decimal('3800.00'), Decimal('5200.00')),
            ('4-Bed Ward', Decimal('1800.00'), Decimal('2600.00')),
        ],
    },
    {
        'name': 'TOUCH Home Care',
        'address': '5 Toa Payoh North, Singapore 318833',
        'facility_type': 'Home Care',
        'level_of_care': 'Basic',
        'latitude': 1.3376,
        'longitude': 103.8507,
        'description': 'Home-based care services providing personal care, nursing support, and therapy for seniors aging in place.',
        'contact_no': '+65 6804 6565',
        'contact_email': 'homecare@touch.org.sg',
        'total_beds': 0,
        'available_beds': 0,
        'vacancy_status': 'available',
        'rooms': [
            ('Basic Package', Decimal('800.00'), Decimal('1500.00')),
            ('Enhanced Package', Decimal('1500.00'), Decimal('2800.00')),
        ],
    },
    {
        'name': 'THK Senior Care Centre (Ang Mo Kio)',
        'address': '529 Ang Mo Kio Avenue 10, Singapore 560529',
        'facility_type': 'Day Care Centre',
        'level_of_care': 'Basic',
        'latitude': 1.3683,
        'longitude': 103.8458,
        'description': 'Day care and social activities centre for seniors, offering physiotherapy, cognitive stimulation, and social programmes.',
        'contact_no': '+65 6453 0122',
        'contact_email': 'amk-scc@thkmc.org.sg',
        'total_beds': 60,
        'available_beds': 15,
        'vacancy_status': 'available',
        'rooms': [
            ('Half Day', Decimal('400.00'), Decimal('600.00')),
            ('Full Day', Decimal('700.00'), Decimal('1100.00')),
        ],
    },
    {
        'name': 'St Andrew\'s Community Hospital',
        'address': '8 Simei Street 3, Singapore 529895',
        'facility_type': 'Community Hospital',
        'level_of_care': 'Intermediate',
        'latitude': 1.3430,
        'longitude': 103.9530,
        'description': 'A leading community hospital providing rehabilitation, geriatric medicine, and transitional care services.',
        'contact_no': '+65 6586 1000',
        'contact_email': 'enquiry@sach.org.sg',
        'total_beds': 300,
        'available_beds': 20,
        'vacancy_status': 'available',
        'rooms': [
            ('Single Room', Decimal('3600.00'), Decimal('5000.00')),
            ('Twin Sharing', Decimal('2200.00'), Decimal('3000.00')),
            ('4-Bed Ward', Decimal('1400.00'), Decimal('2100.00')),
        ],
    },
    {
        'name': 'Dover Park Hospice',
        'address': '10 Jalan Tan Tock Seng, Singapore 308436',
        'facility_type': 'Hospice',
        'level_of_care': 'Palliative',
        'latitude': 1.3220,
        'longitude': 103.8430,
        'description': 'Inpatient hospice providing end-of-life palliative care with a compassionate multidisciplinary team.',
        'contact_no': '+65 6500 9977',
        'contact_email': 'info@doverpark.org.sg',
        'total_beds': 50,
        'available_beds': 3,
        'vacancy_status': 'limited',
        'rooms': [
            ('Single Room', Decimal('300.00'), Decimal('600.00')),
            ('4-Bed Ward', Decimal('0.00'), Decimal('300.00')),
        ],
    },
]


class Command(BaseCommand):
    help = 'Seed the database with sample facilities, users, reviews, and bookmarks'

    def handle(self, *args, **options):
        self.stdout.write('Seeding database...')

        admin_user = self._create_user('admin@eldercare.sg', 'Admin123*', 'admin', 'sysadmin')
        client1 = self._create_user('alice@example.com', 'Password123*', 'client', 'alice_tan')
        client2 = self._create_user('bob@example.com', 'Password123*', 'client', 'bob_lee')
        client3 = self._create_user('carol@example.com', 'Password123*', 'client', 'carol_ng')
        staff1 = self._create_user('staff1@brighthillhome.org.sg', 'Staff123*', 'staff', 'staff_bright')
        staff2 = self._create_user('staff2@lionshome.org.sg', 'Staff123*', 'staff', 'staff_lions')
        self.stdout.write(f'  Created {User.objects.count()} users')

        created_facilities = []
        for fdata in FACILITIES:
            fac, profile = self._create_facility(fdata)
            created_facilities.append(fac)
        self.stdout.write(f'  Created {Facility.objects.count()} facilities')

        self._create_claim(staff1, created_facilities[0], 'Senior Nurse Manager',
                           'nurse.mgr@brighthillhome.org.sg', 'approved')
        self._create_claim(staff2, created_facilities[1], 'Operations Director',
                           'ops@lionshome.org.sg', 'approved')
        self.stdout.write(f'  Created {FacilityClaim.objects.count()} claims')

        fp0 = FacilityProfile.objects.get(facility=created_facilities[0])
        fp0.claimed_by = staff1.staff_profile
        fp0.save()
        fp1 = FacilityProfile.objects.get(facility=created_facilities[1])
        fp1.claimed_by = staff2.staff_profile
        fp1.save()

        review_data = [
            (client1, created_facilities[0], 4, 'Very caring and professional staff. My grandmother has been well looked after.'),
            (client2, created_facilities[0], 5, 'Excellent facilities and attentive nurses. Highly recommended for families.'),
            (client3, created_facilities[0], 3, 'Good overall but the waiting time for therapy sessions can be long.'),
            (client1, created_facilities[1], 5, 'Wonderful community atmosphere. The programmes keep residents engaged and happy.'),
            (client2, created_facilities[1], 4, 'Clean and well-maintained. Staff are friendly and responsive.'),
            (client1, created_facilities[3], 4, 'Good rehabilitation facilities. My father recovered well after his stroke.'),
            (client3, created_facilities[4], 5, 'The home care team is amazing. They are punctual, professional, and caring.'),
            (client2, created_facilities[6], 4, 'Great rehabilitation programme with dedicated physiotherapists.'),
            (client3, created_facilities[7], 5, 'Compassionate end-of-life care. The team supported our whole family.'),
        ]
        for user, fac, rating, text in review_data:
            Review.objects.get_or_create(
                facility=fac, user=user,
                defaults={'rating': rating, 'text': text},
            )
        self.stdout.write(f'  Created {Review.objects.count()} reviews')

        Bookmark.objects.get_or_create(user=client1, facility=created_facilities[0])
        Bookmark.objects.get_or_create(user=client1, facility=created_facilities[3])
        Bookmark.objects.get_or_create(user=client2, facility=created_facilities[1])
        Bookmark.objects.get_or_create(user=client2, facility=created_facilities[6])
        Bookmark.objects.get_or_create(user=client3, facility=created_facilities[4])
        self.stdout.write(f'  Created {Bookmark.objects.count()} bookmarks')

        self.stdout.write(self.style.SUCCESS('\nDatabase seeded successfully!'))
        self.stdout.write(self.style.SUCCESS('Admin login: admin@eldercare.sg / Admin123*'))
        self.stdout.write(self.style.SUCCESS('Client login: alice@example.com / Password123*'))
        self.stdout.write(self.style.SUCCESS('Staff login: staff1@brighthillhome.org.sg / Staff123*'))

    def _create_user(self, email, password, role, username):
        user, created = User.objects.get_or_create(
            email=email,
            defaults={'role': role, 'username': username},
        )
        if created:
            user.set_password(password)
            if role == 'admin':
                user.is_staff = True
                user.is_superuser = True
            user.save()
            if role == 'client':
                Client.objects.get_or_create(user=user, defaults={'username': username})
            elif role == 'staff':
                Staff.objects.get_or_create(user=user)
            elif role == 'admin':
                AdminProfile.objects.get_or_create(user=user)
        return user

    def _create_facility(self, data):
        fac, _ = Facility.objects.get_or_create(
            name=data['name'],
            defaults={
                'address': data['address'],
                'facility_type': data['facility_type'],
                'level_of_care': data['level_of_care'],
                'latitude': data.get('latitude'),
                'longitude': data.get('longitude'),
            },
        )
        profile, _ = FacilityProfile.objects.get_or_create(
            facility=fac,
            defaults={
                'description': data.get('description', ''),
                'contact_no': data.get('contact_no', ''),
                'contact_email': data.get('contact_email', ''),
            },
        )
        CapacityInfo.objects.get_or_create(
            facility_profile=profile,
            defaults={
                'total_beds': data.get('total_beds', 0),
                'available_beds': data.get('available_beds', 0),
                'vacancy_status': data.get('vacancy_status', 'available'),
            },
        )
        for room_type, min_price, max_price in data.get('rooms', []):
            RoomPricing.objects.get_or_create(
                facility_profile=profile,
                room_type=room_type,
                defaults={
                    'min_monthly': min_price,
                    'max_monthly': max_price,
                },
            )
        return fac, profile

    def _create_claim(self, user, facility, position, email, claim_status):
        FacilityClaim.objects.get_or_create(
            staff=user,
            facility=facility,
            defaults={
                'position': position,
                'official_email': email,
                'claim_status': claim_status,
            },
        )
