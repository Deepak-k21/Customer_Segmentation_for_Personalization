from __future__ import annotations

import base64
import csv
import hashlib
import hmac
import json
import os
import uuid
from collections import Counter, defaultdict
from datetime import date, datetime, timedelta, timezone
from io import BytesIO, StringIO
from pathlib import Path
from typing import Any, Optional

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, Header, HTTPException, Query, Response, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent
DATA_FILE = BASE_DIR / "storage.json"
JWT_SECRET = os.getenv("JWT_SECRET", "mba-retail-secret-key")
JWT_EXPIRE_HOURS = int(os.getenv("JWT_EXPIRE_HOURS", "12"))
ADMIN_USERNAME = os.getenv("ADMIN_USERNAME", "admin")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "admin123")

app = FastAPI(title="AI-Based Customer Segmentation and Marketing Decision Support System")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SEGMENT_LIBRARY = {
    "High Value Customers": {
        "insight": "High repeat spenders with strong average basket value and brand affinity.",
        "recommended_offer": "Early access to premium arrivals with 8% loyalty credit",
        "marketing_channel": "WhatsApp",
        "retention_strategy": "VIP preview messages and personal stylist follow-up",
        "product_recommendation": "Premium coordinated outfits and festive collections",
    },
    "Regular Customers": {
        "insight": "Consistent shoppers who respond well to seasonal launches and routine engagement.",
        "recommended_offer": "Bundle offer on matching apparel and accessories",
        "marketing_channel": "SMS",
        "retention_strategy": "Monthly new-arrival reminders and points-based loyalty plan",
        "product_recommendation": "Mid-range weekly wear and repeat essentials",
    },
    "Low Value Customers": {
        "insight": "Low spend and infrequent visits indicate a need for activation before churn deepens.",
        "recommended_offer": "Flat 5% welcome-back coupon on minimum billing",
        "marketing_channel": "Social Media",
        "retention_strategy": "Reactivation campaign around fresh stock and convenient pricing",
        "product_recommendation": "Entry-price basics and mix-and-match add-ons",
    },
    "Discount-Oriented Customers": {
        "insight": "Purchase activity rises mainly when discount depth is visible and time-bound.",
        "recommended_offer": "Flash sale coupon with clear expiry date",
        "marketing_channel": "WhatsApp",
        "retention_strategy": "Limited-time promotions and combo-price messaging",
        "product_recommendation": "Clearance bundles and end-of-season picks",
    },
    "New Customers": {
        "insight": "Recently acquired shoppers still forming preference and trust with the store.",
        "recommended_offer": "First-repeat purchase incentive within 15 days",
        "marketing_channel": "SMS",
        "retention_strategy": "Welcome onboarding with style suggestions and store updates",
        "product_recommendation": "Best-selling starter items by age and gender profile",
    },
}


def iso_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def parse_date(value: str) -> date:
    return datetime.fromisoformat(value).date()


def normalize_category(value: str) -> str:
    allowed = {"Men", "Women", "Kids"}
    clean = value.strip().title()
    return clean if clean in allowed else "Men"


def b64url_encode(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode("utf-8")


def b64url_decode(raw: str) -> bytes:
    padding = "=" * (-len(raw) % 4)
    return base64.urlsafe_b64decode(raw + padding)


def create_token(payload: dict[str, Any]) -> str:
    header = {"alg": "HS256", "typ": "JWT"}
    encoded_header = b64url_encode(json.dumps(header, separators=(",", ":")).encode("utf-8"))
    encoded_payload = b64url_encode(json.dumps(payload, separators=(",", ":")).encode("utf-8"))
    signing_input = f"{encoded_header}.{encoded_payload}".encode("utf-8")
    signature = hmac.new(JWT_SECRET.encode("utf-8"), signing_input, hashlib.sha256).digest()
    return f"{encoded_header}.{encoded_payload}.{b64url_encode(signature)}"


def decode_token(token: str) -> dict[str, Any]:
    try:
        header, payload, signature = token.split(".")
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token format") from exc

    signing_input = f"{header}.{payload}".encode("utf-8")
    expected = hmac.new(JWT_SECRET.encode("utf-8"), signing_input, hashlib.sha256).digest()
    if not hmac.compare_digest(expected, b64url_decode(signature)):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token signature")

    decoded = json.loads(b64url_decode(payload).decode("utf-8"))
    expires_at = datetime.fromisoformat(decoded["exp"])
    if expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token expired")
    return decoded


def get_password_hash(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()


class LoginRequest(BaseModel):
    username: str
    password: str


class DailyRecordIn(BaseModel):
    date: str
    total_sales: float = Field(ge=0)
    expenses: float = Field(ge=0)
    rent: float = Field(default=0, ge=0)
    stock: float = Field(default=0, ge=0)
    salary: float = Field(default=0, ge=0)
    utilities: float = Field(default=0, ge=0)
    marketing: float = Field(default=0, ge=0)
    other_expenses: float = Field(default=0, ge=0)
    product_category_sales: dict[str, int] = Field(default_factory=dict)
    notes: str = ""


class CustomerIn(BaseModel):
    name: str
    age: int = Field(ge=16, le=90)
    gender: str
    purchase_amount: float = Field(ge=0)
    visit_frequency: int = Field(ge=1)
    product_category: str
    preferred_channel: str = "WhatsApp"
    discount_sensitivity: int = Field(default=5, ge=1, le=10)
    last_visit_date: str
    joined_on: Optional[str] = None
    notes: str = ""


class AnalyticsResponse(BaseModel):
    customer_type: str
    buying_behavior_insight: str
    suggested_marketing_strategy: str
    recommended_offer: str
    marketing_channel: str
    retention_strategy: str
    product_recommendation: str
    segment_score: float


class JsonRepository:
    def __init__(self, filename: Path):
        self.filename = filename
        if not self.filename.exists():
            self.filename.write_text(json.dumps({"records": [], "customers": []}, indent=2), encoding="utf-8")

    def _read(self) -> dict[str, list[dict[str, Any]]]:
        return json.loads(self.filename.read_text(encoding="utf-8"))

    def _write(self, payload: dict[str, list[dict[str, Any]]]) -> None:
        self.filename.write_text(json.dumps(payload, indent=2), encoding="utf-8")

    async def list_items(self, collection: str) -> list[dict[str, Any]]:
        return self._read().get(collection, [])

    async def upsert_item(self, collection: str, item: dict[str, Any]) -> dict[str, Any]:
        data = self._read()
        items = data.setdefault(collection, [])
        for index, existing in enumerate(items):
            if existing["id"] == item["id"]:
                items[index] = item
                self._write(data)
                return item
        items.append(item)
        self._write(data)
        return item

    async def delete_item(self, collection: str, item_id: str) -> bool:
        data = self._read()
        items = data.setdefault(collection, [])
        original_count = len(items)
        data[collection] = [item for item in items if item["id"] != item_id]
        self._write(data)
        return len(data[collection]) != original_count


def get_repository():
    return JsonRepository(DATA_FILE)


repository = get_repository()


async def verify_token(authorization: Optional[str] = Header(default=None)) -> dict[str, Any]:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing bearer token")
    return decode_token(authorization.split(" ", 1)[1])


def calculate_segment(customer: dict[str, Any]) -> AnalyticsResponse:
    purchase_amount = float(customer["purchase_amount"])
    visit_frequency = int(customer["visit_frequency"])
    discount_sensitivity = int(customer["discount_sensitivity"])
    joined_on = parse_date(customer["joined_on"])
    last_visit = parse_date(customer["last_visit_date"])
    days_since_join = max((date.today() - joined_on).days, 1)
    days_since_last_visit = max((date.today() - last_visit).days, 0)
    segment_score = round((purchase_amount * 0.45) + (visit_frequency * 18) - (discount_sensitivity * 4) - (days_since_last_visit * 0.35), 2)

    if days_since_join <= 30 or visit_frequency <= 1:
        segment_name = "New Customers"
    elif discount_sensitivity >= 8 and purchase_amount <= 450:
        segment_name = "Discount-Oriented Customers"
    elif purchase_amount >= 3500 and visit_frequency >= 8:
        segment_name = "High Value Customers"
    elif purchase_amount >= 1200 and visit_frequency >= 4:
        segment_name = "Regular Customers"
    else:
        segment_name = "Low Value Customers"

    profile = SEGMENT_LIBRARY[segment_name]
    return AnalyticsResponse(
        customer_type=segment_name,
        buying_behavior_insight=profile["insight"],
        suggested_marketing_strategy=f"{profile['recommended_offer']} through {profile['marketing_channel']} for {normalize_category(customer['product_category'])} category interest.",
        recommended_offer=profile["recommended_offer"],
        marketing_channel=profile["marketing_channel"],
        retention_strategy=profile["retention_strategy"],
        product_recommendation=profile["product_recommendation"],
        segment_score=segment_score,
    )


def enrich_record(record: dict[str, Any]) -> dict[str, Any]:
    category_sales = {normalize_category(key): int(value) for key, value in record.get("product_category_sales", {}).items()}
    for category in ("Men", "Women", "Kids"):
        category_sales.setdefault(category, 0)

    rent = record.get("rent", 0)
    stock = record.get("stock", 0)
    salary = record.get("salary", 0)
    utilities = record.get("utilities", 0)
    marketing = record.get("marketing", 0)
    other_expenses = record.get("other_expenses", 0)
    expense_total = round(rent + stock + salary + utilities + marketing + other_expenses, 2)
    expenses = round(record.get("expenses", expense_total), 2)
    if expenses == 0 and expense_total > 0:
        expenses = expense_total
    net_profit = round(record["total_sales"] - expenses, 2)
    profit_percentage = round((net_profit / record["total_sales"]) * 100, 2) if record["total_sales"] else 0

    return {
        **record,
        "product_category_sales": category_sales,
        "expenses": expenses,
        "expense_breakdown": {
            "rent": rent,
            "stock": stock,
            "salary": salary,
            "utilities": utilities,
            "marketing": marketing,
            "other": other_expenses,
        },
        "net_profit": net_profit,
        "profit_percentage": profit_percentage,
    }


def build_pdf(title: str, lines: list[str]) -> bytes:
    safe_lines = [title, ""] + lines
    content_lines = []
    y_position = 780
    for line in safe_lines:
        escaped = line.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")
        content_lines.append(f"BT /F1 11 Tf 40 {y_position} Td ({escaped}) Tj ET")
        y_position -= 16
    content_stream = "\n".join(content_lines).encode("latin-1", errors="replace")
    objects = [
        b"1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
        b"2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
        b"3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj",
        b"4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
        f"5 0 obj << /Length {len(content_stream)} >> stream\n".encode("latin-1") + content_stream + b"\nendstream endobj",
    ]

    pdf = BytesIO()
    pdf.write(b"%PDF-1.4\n")
    offsets = [0]
    for obj in objects:
        offsets.append(pdf.tell())
        pdf.write(obj + b"\n")
    xref_position = pdf.tell()
    pdf.write(f"xref\n0 {len(offsets)}\n".encode("latin-1"))
    pdf.write(b"0000000000 65535 f \n")
    for offset in offsets[1:]:
        pdf.write(f"{offset:010} 00000 n \n".encode("latin-1"))
    pdf.write(f"trailer << /Size {len(offsets)} /Root 1 0 R >>\nstartxref\n{xref_position}\n%%EOF".encode("latin-1"))
    return pdf.getvalue()


async def load_records() -> list[dict[str, Any]]:
    records = await repository.list_items("records")
    return sorted([enrich_record(item) for item in records], key=lambda item: item["date"])


async def load_customers() -> list[dict[str, Any]]:
    customers = await repository.list_items("customers")
    enriched = []
    for customer in customers:
        joined_on = customer.get("joined_on") or customer["last_visit_date"]
        base = {**customer, "joined_on": joined_on, "product_category": normalize_category(customer["product_category"])}
        analytics = calculate_segment(base).model_dump()
        enriched.append({**base, **analytics})
    return sorted(enriched, key=lambda item: item["last_visit_date"], reverse=True)


def compute_dashboard(records: list[dict[str, Any]], customers: list[dict[str, Any]]) -> dict[str, Any]:
    total_income = round(sum(item["total_sales"] for item in records), 2)
    total_expenses = round(sum(item["expenses"] for item in records), 2)
    total_profit = round(sum(item["net_profit"] for item in records), 2)

    monthly_buckets: dict[str, dict[str, float]] = defaultdict(lambda: {"income": 0.0, "expenses": 0.0, "profit": 0.0})
    for record in records:
        month_key = record["date"][:7]
        monthly_buckets[month_key]["income"] += record["total_sales"]
        monthly_buckets[month_key]["expenses"] += record["expenses"]
        monthly_buckets[month_key]["profit"] += record["net_profit"]

    monthly_summary = [
        {
            "month": month,
            "income": round(values["income"], 2),
            "expenses": round(values["expenses"], 2),
            "profit": round(values["profit"], 2),
        }
        for month, values in sorted(monthly_buckets.items())
    ]

    monthly_growth = 0.0
    if len(monthly_summary) >= 2 and monthly_summary[-2]["income"]:
        previous = monthly_summary[-2]["income"]
        monthly_growth = round(((monthly_summary[-1]["income"] - previous) / previous) * 100, 2)

    category_counter = Counter()
    for record in records:
        category_counter.update(record["product_category_sales"])
    most_sold_category = category_counter.most_common(1)[0][0] if category_counter else "Men"
    least_sold_category = min(category_counter, key=category_counter.get) if category_counter else "Kids"

    segment_counter = Counter(customer["customer_type"] for customer in customers)
    inactive_customers = [customer for customer in customers if (date.today() - parse_date(customer["last_visit_date"])).days > 45]

    alerts = []
    if records:
        recent_records = records[-7:]
        avg_profit = sum(item["net_profit"] for item in recent_records) / len(recent_records)
        if avg_profit < 3000:
            alerts.append({"type": "Low Profit Warning", "message": "Average daily profit is below the desired threshold."})
        if any(item["expenses"] > item["total_sales"] * 0.7 for item in recent_records if item["total_sales"]):
            alerts.append({"type": "High Expense Alert", "message": "Expense ratio crossed 70% of sales in the recent period."})
        if len(recent_records) >= 3 and recent_records[-1]["total_sales"] < recent_records[-2]["total_sales"] < recent_records[-3]["total_sales"]:
            alerts.append({"type": "Decreasing Sales Trend", "message": "Sales have fallen for three consecutive records."})
    if inactive_customers:
        alerts.append({"type": "Inactive Customers", "message": f"{len(inactive_customers)} customers have not visited in more than 45 days."})

    chart_daily = [{"date": item["date"], "income": item["total_sales"], "expenses": item["expenses"], "profit": item["net_profit"]} for item in records]

    expense_breakdown = defaultdict(float)
    for record in records:
        for key, value in record["expense_breakdown"].items():
            expense_breakdown[key] += value

    return {
        "overview": {
            "total_income": total_income,
            "total_expenses": total_expenses,
            "net_profit": total_profit,
            "monthly_growth_percentage": monthly_growth,
            "profit_percentage": round((total_profit / total_income) * 100, 2) if total_income else 0,
        },
        "charts": {
            "daily_income": chart_daily,
            "expense_vs_income": chart_daily,
            "profit_trend": chart_daily,
            "customer_segments": [{"name": key, "value": value} for key, value in segment_counter.items()],
            "monthly_performance": monthly_summary,
            "expense_breakdown": [{"name": key.title(), "value": round(value, 2)} for key, value in expense_breakdown.items()],
        },
        "inventory_insight": {
            "most_sold_category": most_sold_category,
            "least_sold_category": least_sold_category,
            "category_sales": [{"name": key, "value": value} for key, value in category_counter.items()],
            "promotion_suggestion": f"Promote {least_sold_category} wear through targeted combo offers and storefront visibility.",
            "stock_recommendation": f"Increase stock depth in {most_sold_category} because demand is leading current category sales.",
        },
        "financial_analysis": {
            "daily_profit_average": round(total_profit / len(records), 2) if records else 0,
            "monthly_profit": monthly_summary[-1]["profit"] if monthly_summary else 0,
            "expense_breakdown": [{"name": key.title(), "value": round(value, 2)} for key, value in expense_breakdown.items()],
            "loss_alert": any(item["net_profit"] < 0 for item in records[-7:]),
        },
        "marketing_decisions": [
            {
                "segment": segment,
                "recommended_offer": SEGMENT_LIBRARY[segment]["recommended_offer"],
                "marketing_channel": SEGMENT_LIBRARY[segment]["marketing_channel"],
                "retention_strategy": SEGMENT_LIBRARY[segment]["retention_strategy"],
                "product_recommendation": SEGMENT_LIBRARY[segment]["product_recommendation"],
                "audience_size": count,
            }
            for segment, count in segment_counter.items()
        ],
        "alerts": alerts,
    }


@app.get("/")
async def root():
    return {"message": "Retail decision support API is running"}


@app.post("/login")
async def login(payload: LoginRequest):
    if payload.username != ADMIN_USERNAME or get_password_hash(payload.password) != get_password_hash(ADMIN_PASSWORD):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid username or password")

    expires_at = datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRE_HOURS)
    token = create_token({"sub": payload.username, "exp": expires_at.isoformat()})
    return {"access_token": token, "token_type": "bearer", "expires_at": expires_at.isoformat()}


@app.post("/add-record")
async def add_record(payload: DailyRecordIn, _: dict[str, Any] = Depends(verify_token)):
    record = enrich_record(
        {
            "id": str(uuid.uuid4()),
            "date": payload.date,
            "total_sales": payload.total_sales,
            "expenses": payload.expenses,
            "rent": payload.rent,
            "stock": payload.stock,
            "salary": payload.salary,
            "utilities": payload.utilities,
            "marketing": payload.marketing,
            "other_expenses": payload.other_expenses,
            "product_category_sales": payload.product_category_sales,
            "notes": payload.notes,
            "updated_at": iso_now(),
        }
    )
    await repository.upsert_item("records", record)
    return record


@app.put("/records/{record_id}")
async def update_record(record_id: str, payload: DailyRecordIn, _: dict[str, Any] = Depends(verify_token)):
    record = enrich_record(
        {
            "id": record_id,
            "date": payload.date,
            "total_sales": payload.total_sales,
            "expenses": payload.expenses,
            "rent": payload.rent,
            "stock": payload.stock,
            "salary": payload.salary,
            "utilities": payload.utilities,
            "marketing": payload.marketing,
            "other_expenses": payload.other_expenses,
            "product_category_sales": payload.product_category_sales,
            "notes": payload.notes,
            "updated_at": iso_now(),
        }
    )
    await repository.upsert_item("records", record)
    return record


@app.delete("/records/{record_id}")
async def delete_record(record_id: str, _: dict[str, Any] = Depends(verify_token)):
    deleted = await repository.delete_item("records", record_id)
    if not deleted:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Record not found")
    return {"deleted": True}


@app.get("/get-records")
async def get_records(start_date: Optional[str] = Query(default=None), end_date: Optional[str] = Query(default=None), _: dict[str, Any] = Depends(verify_token)):
    records = await load_records()
    if start_date:
        records = [item for item in records if item["date"] >= start_date]
    if end_date:
        records = [item for item in records if item["date"] <= end_date]
    return records


@app.post("/add-customer")
async def add_customer(payload: CustomerIn, _: dict[str, Any] = Depends(verify_token)):
    customer = {
        "id": str(uuid.uuid4()),
        "name": payload.name,
        "age": payload.age,
        "gender": payload.gender,
        "purchase_amount": payload.purchase_amount,
        "visit_frequency": payload.visit_frequency,
        "product_category": normalize_category(payload.product_category),
        "preferred_channel": payload.preferred_channel,
        "discount_sensitivity": payload.discount_sensitivity,
        "last_visit_date": payload.last_visit_date,
        "joined_on": payload.joined_on or payload.last_visit_date,
        "notes": payload.notes,
        "updated_at": iso_now(),
    }
    analytics = calculate_segment(customer).model_dump()
    saved = {**customer, **analytics}
    await repository.upsert_item("customers", saved)
    return saved


@app.put("/customers/{customer_id}")
async def update_customer(customer_id: str, payload: CustomerIn, _: dict[str, Any] = Depends(verify_token)):
    customer = {
        "id": customer_id,
        "name": payload.name,
        "age": payload.age,
        "gender": payload.gender,
        "purchase_amount": payload.purchase_amount,
        "visit_frequency": payload.visit_frequency,
        "product_category": normalize_category(payload.product_category),
        "preferred_channel": payload.preferred_channel,
        "discount_sensitivity": payload.discount_sensitivity,
        "last_visit_date": payload.last_visit_date,
        "joined_on": payload.joined_on or payload.last_visit_date,
        "notes": payload.notes,
        "updated_at": iso_now(),
    }
    analytics = calculate_segment(customer).model_dump()
    saved = {**customer, **analytics}
    await repository.upsert_item("customers", saved)
    return saved


@app.delete("/customers/{customer_id}")
async def delete_customer(customer_id: str, _: dict[str, Any] = Depends(verify_token)):
    deleted = await repository.delete_item("customers", customer_id)
    if not deleted:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Customer not found")
    return {"deleted": True}


@app.get("/get-customers")
async def get_customers(segment: Optional[str] = Query(default=None), search: Optional[str] = Query(default=None), _: dict[str, Any] = Depends(verify_token)):
    customers = await load_customers()
    if segment and segment != "All":
        customers = [item for item in customers if item["customer_type"] == segment]
    if search:
        lookup = search.lower()
        customers = [
            item
            for item in customers
            if lookup in item["name"].lower() or lookup in item["product_category"].lower() or lookup in item["gender"].lower()
        ]
    return customers


@app.get("/analytics")
async def analytics(customer_id: Optional[str] = Query(default=None), _: dict[str, Any] = Depends(verify_token)):
    customers = await load_customers()
    if customer_id:
        customer = next((item for item in customers if item["id"] == customer_id), None)
        if not customer:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Customer not found")
        return customer

    distribution = Counter(item["customer_type"] for item in customers)
    return {"segments": [{"name": name, "value": value} for name, value in distribution.items()], "customers": customers}


@app.get("/dashboard-stats")
async def dashboard_stats(_: dict[str, Any] = Depends(verify_token)):
    records = await load_records()
    customers = await load_customers()
    stats = compute_dashboard(records, customers)
    stats["records"] = records
    stats["customers"] = customers
    return stats


@app.get("/reports/monthly")
async def monthly_report(format: str = Query(default="csv"), _: dict[str, Any] = Depends(verify_token)):
    records = await load_records()
    dashboard = compute_dashboard(records, await load_customers())
    rows = dashboard["charts"]["monthly_performance"]
    if format == "pdf":
        lines = [f"{row['month']}: income {row['income']}, expenses {row['expenses']}, profit {row['profit']}" for row in rows] or ["No data available"]
        pdf_bytes = build_pdf("Monthly Retail Performance Report", lines)
        return Response(content=pdf_bytes, media_type="application/pdf", headers={"Content-Disposition": "attachment; filename=monthly-report.pdf"})

    output = StringIO()
    writer = csv.DictWriter(output, fieldnames=["month", "income", "expenses", "profit"])
    writer.writeheader()
    writer.writerows(rows)
    return Response(content=output.getvalue(), media_type="text/csv", headers={"Content-Disposition": "attachment; filename=monthly-report.csv"})


@app.get("/reports/customers")
async def customer_report(_: dict[str, Any] = Depends(verify_token)):
    customers = await load_customers()
    output = StringIO()
    writer = csv.DictWriter(output, fieldnames=["name", "age", "gender", "purchase_amount", "visit_frequency", "product_category", "customer_type", "recommended_offer", "marketing_channel"])
    writer.writeheader()
    writer.writerows(customers)
    return Response(content=output.getvalue(), media_type="text/csv", headers={"Content-Disposition": "attachment; filename=customer-report.csv"})


@app.get("/reports/business-summary")
async def business_summary(_: dict[str, Any] = Depends(verify_token)):
    records = await load_records()
    customers = await load_customers()
    dashboard = compute_dashboard(records, customers)
    summary_lines = [
        f"Total income: {dashboard['overview']['total_income']}",
        f"Total expenses: {dashboard['overview']['total_expenses']}",
        f"Net profit: {dashboard['overview']['net_profit']}",
        f"Monthly growth percentage: {dashboard['overview']['monthly_growth_percentage']}",
        f"Most sold category: {dashboard['inventory_insight']['most_sold_category']}",
        f"Least sold category: {dashboard['inventory_insight']['least_sold_category']}",
        f"Total customers: {len(customers)}",
    ]
    pdf_bytes = build_pdf("Business Summary Report", summary_lines)
    return Response(content=pdf_bytes, media_type="application/pdf", headers={"Content-Disposition": "attachment; filename=business-summary.pdf"})


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8001)
