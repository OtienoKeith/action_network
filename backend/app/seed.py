from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .models import Alert, AuditLog, District, Feedback, TriggerRule, User
from .security import hash_password


DISTRICTS = [
    ("Garissa", "North Eastern", "Kenya", 841353, "pastoral", -0.4536, 39.6461, "Amina Hassan", "+254711000101"),
    ("Marsabit", "Eastern", "Kenya", 459785, "pastoral", 2.3347, 37.9909, "David Lento", "+254711000102"),
    ("Mandera", "North Eastern", "Kenya", 867457, "pastoral", 3.9366, 41.8670, "Rahma Ali", "+254711000103"),
    ("Turkana", "Rift Valley", "Kenya", 926976, "pastoral", 3.1160, 35.5973, "Joseph Ekal", "+254711000104"),
    ("Gode", "Somali Region", "Ethiopia", 198000, "agropastoral", 5.9527, 43.5516, "Hodan Abdi", "+251911000105"),
    ("Moyale", "Oromia", "Ethiopia", 178000, "agropastoral", 3.5270, 39.0561, "Kebede Boru", "+251911000106"),
    ("Kapoeta", "Eastern Equatoria", "South Sudan", 186000, "agropastoral", 4.7727, 33.5902, "Grace Lokiru", "+211911000107"),
]


def seed_database(db: Session) -> None:
    if (db.scalar(select(func.count(District.id))) or 0) > 0:
        return

    districts = [
        District(
            name=name,
            region=region,
            country=country,
            population=population,
            livelihood_zone=livelihood,
            latitude=lat,
            longitude=lng,
            focal_point_name=focal_name,
            focal_point_phone=phone,
        )
        for name, region, country, population, livelihood, lat, lng, focal_name, phone in DISTRICTS
    ]
    db.add_all(districts)
    db.flush()

    db.add_all(
        [
            User(
                username="System Administrator",
                email="admin@example.com",
                password_hash=hash_password("admin123"),
                role="admin",
                phone="+254700000001",
            ),
            User(
                username="District Operations Officer",
                email="officer@example.com",
                password_hash=hash_password("officer123"),
                role="district_officer",
                district_id=districts[0].id,
                phone="+254700000002",
            ),
        ]
    )
    db.add_all(
        [
            TriggerRule(hazard_type="flood", threshold_value=62, action="Move livestock and households to identified high ground.", severity="high"),
            TriggerRule(hazard_type="drought", threshold_value=58, action="Activate water-point management and livestock feed support.", severity="high"),
            TriggerRule(hazard_type="storm", threshold_value=55, action="Secure shelters and suspend travel along exposed routes.", severity="medium"),
        ]
    )
    alerts = [
        Alert(district_id=districts[0].id, hazard_type="flood", impact_score=87, severity="severe", action_required="Move households in Bura and Sankuri to high ground", sent_to_count=12840),
        Alert(district_id=districts[2].id, hazard_type="drought", impact_score=72, severity="high", action_required="Open emergency water points and protect breeding livestock", sent_to_count=8620),
        Alert(district_id=districts[3].id, hazard_type="storm", impact_score=54, severity="medium", action_required="Secure shelters and avoid seasonal river crossings", sent_to_count=4930),
        Alert(district_id=districts[4].id, hazard_type="flood", impact_score=64, severity="high", action_required="Pre-position boats and alert riverine settlements", sent_to_count=3180),
    ]
    db.add_all(alerts)
    db.flush()

    responses = ["action_taken"] * 14 + ["need_support"] * 3 + ["not_taken"] * 2
    feedback = []
    for index, response in enumerate(responses):
        alert = alerts[index % len(alerts)]
        district = districts[alert.district_id - 1]
        message = {"action_taken": "1 Action taken", "need_support": "3 Need water and transport support", "not_taken": "2 Unable to mobilize yet"}[response]
        feedback.append(
            Feedback(
                alert_id=alert.id,
                district_id=alert.district_id,
                phone_number=district.focal_point_phone,
                response_type=response,
                message=message,
            )
        )
    db.add_all(feedback)
    db.add(
        AuditLog(
            actor="system",
            action="Demo data initialized",
            detail="Districts, trigger rules, alerts, and verification responses loaded.",
        )
    )
    db.commit()

