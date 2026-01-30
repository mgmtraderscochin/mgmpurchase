from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.mime.base import MIMEBase
from email import encoders
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_RIGHT, TA_LEFT
from io import BytesIO


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

security = HTTPBearer()

# JWT Configuration
SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'mgm-traders-secret-key-2024')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 480

# =============== MODELS ===============

class Party(BaseModel):
    model_config = ConfigDict(extra="ignore")
    party_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    party_name: str
    address: str
    contact: str
    status: str = "active"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PartyCreate(BaseModel):
    party_name: str
    address: str
    contact: str
    status: str = "active"

class Item(BaseModel):
    model_config = ConfigDict(extra="ignore")
    item_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    item_name: str
    category: str
    status: str = "active"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ItemCreate(BaseModel):
    item_name: str
    category: str
    status: str = "active"

class PartyItemRate(BaseModel):
    model_config = ConfigDict(extra="ignore")
    rate_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    party_id: str
    item_id: str
    rate_per_kg: float
    effective_date: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PartyItemRateCreate(BaseModel):
    party_id: str
    item_id: str
    rate_per_kg: float

class Vehicle(BaseModel):
    model_config = ConfigDict(extra="ignore")
    vehicle_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    vehicle_name: str
    vehicle_number: str
    mileage_km_per_liter: float
    fuel_cost_per_liter: float
    status: str = "active"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class VehicleCreate(BaseModel):
    vehicle_name: str
    vehicle_number: str
    mileage_km_per_liter: float
    fuel_cost_per_liter: float
    status: str = "active"

class Driver(BaseModel):
    model_config = ConfigDict(extra="ignore")
    driver_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    driver_name: str
    phone: str
    license_no: str
    status: str = "active"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class DriverCreate(BaseModel):
    driver_name: str
    phone: str
    license_no: str
    status: str = "active"

class WageSettings(BaseModel):
    model_config = ConfigDict(extra="ignore")
    daily_wage_per_worker: float
    divisor_hours: int = 10
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SystemSettings(BaseModel):
    model_config = ConfigDict(extra="ignore")
    company_email: str
    smtp_host: str = "smtp.gmail.com"
    smtp_port: int = 587
    smtp_username: str
    smtp_password: str
    company_name: str = "MGM Traders"
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PurchaseItemInput(BaseModel):
    item_id: str
    quantity_kg: float

class PurchaseEntryInput(BaseModel):
    party_id: str
    vehicle_id: str
    driver_id: str
    workers_count: int
    hours_worked: float
    km_travelled: float
    items: List[PurchaseItemInput]

class PurchaseItem(BaseModel):
    line_id: str
    purchase_id: str
    item_id: str
    item_name: str
    quantity_kg: float
    rate_snapshot: float
    amount_snapshot: float

class Calculation(BaseModel):
    purchase_id: str
    purchase_cost: float
    worker_cost: float
    vehicle_cost: float
    total_cost: float

class PurchaseHeader(BaseModel):
    model_config = ConfigDict(extra="ignore")
    purchase_id: str
    entry_date: datetime
    party_id: str
    party_name: str
    vehicle_id: str
    vehicle_name: str
    driver_id: str
    driver_name: str
    workers_count: int
    hours_worked: float
    km_travelled: float
    created_at: datetime

class LoginRequest(BaseModel):
    email: str
    password: str

class LoginResponse(BaseModel):
    token: str
    email: str

# =============== AUTH ===============

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email = payload.get("sub")
        if email is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        return email
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

@api_router.post("/auth/login", response_model=LoginResponse)
async def login(login_data: LoginRequest):
    # Hardcoded admin credentials
    ADMIN_EMAIL = "mgmtraderscochin@gmail.com"
    ADMIN_PASSWORD = "94470mgm"
    
    if login_data.email == ADMIN_EMAIL and login_data.password == ADMIN_PASSWORD:
        token_data = {
            "sub": login_data.email,
            "exp": datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        }
        token = jwt.encode(token_data, SECRET_KEY, algorithm=ALGORITHM)
        return LoginResponse(token=token, email=login_data.email)
    else:
        raise HTTPException(status_code=401, detail="Invalid credentials")

# =============== PARTIES ===============

@api_router.post("/parties", response_model=Party)
async def create_party(party: PartyCreate, _: str = Depends(get_current_user)):
    party_obj = Party(**party.model_dump())
    doc = party_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.parties.insert_one(doc)
    return party_obj

@api_router.get("/parties", response_model=List[Party])
async def get_parties():
    parties = await db.parties.find({}, {"_id": 0}).to_list(1000)
    for party in parties:
        if isinstance(party.get('created_at'), str):
            party['created_at'] = datetime.fromisoformat(party['created_at'])
    return parties

@api_router.get("/parties/{party_id}", response_model=Party)
async def get_party(party_id: str):
    party = await db.parties.find_one({"party_id": party_id}, {"_id": 0})
    if not party:
        raise HTTPException(status_code=404, detail="Party not found")
    if isinstance(party.get('created_at'), str):
        party['created_at'] = datetime.fromisoformat(party['created_at'])
    return party

@api_router.put("/parties/{party_id}", response_model=Party)
async def update_party(party_id: str, party: PartyCreate, _: str = Depends(get_current_user)):
    existing = await db.parties.find_one({"party_id": party_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Party not found")
    
    update_data = party.model_dump()
    await db.parties.update_one({"party_id": party_id}, {"$set": update_data})
    
    updated = await db.parties.find_one({"party_id": party_id}, {"_id": 0})
    if isinstance(updated.get('created_at'), str):
        updated['created_at'] = datetime.fromisoformat(updated['created_at'])
    return updated

@api_router.delete("/parties/{party_id}")
async def delete_party(party_id: str, _: str = Depends(get_current_user)):
    result = await db.parties.delete_one({"party_id": party_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Party not found")
    return {"message": "Party deleted"}

# =============== ITEMS ===============

@api_router.post("/items", response_model=Item)
async def create_item(item: ItemCreate, _: str = Depends(get_current_user)):
    item_obj = Item(**item.model_dump())
    doc = item_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.items.insert_one(doc)
    return item_obj

@api_router.get("/items", response_model=List[Item])
async def get_items():
    items = await db.items.find({}, {"_id": 0}).to_list(1000)
    for item in items:
        if isinstance(item.get('created_at'), str):
            item['created_at'] = datetime.fromisoformat(item['created_at'])
    return items

@api_router.put("/items/{item_id}", response_model=Item)
async def update_item(item_id: str, item: ItemCreate, _: str = Depends(get_current_user)):
    existing = await db.items.find_one({"item_id": item_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Item not found")
    
    update_data = item.model_dump()
    await db.items.update_one({"item_id": item_id}, {"$set": update_data})
    
    updated = await db.items.find_one({"item_id": item_id}, {"_id": 0})
    if isinstance(updated.get('created_at'), str):
        updated['created_at'] = datetime.fromisoformat(updated['created_at'])
    return updated

@api_router.delete("/items/{item_id}")
async def delete_item(item_id: str, _: str = Depends(get_current_user)):
    result = await db.items.delete_one({"item_id": item_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Item not found")
    return {"message": "Item deleted"}

# =============== PARTY ITEM RATES ===============

@api_router.post("/party-rates", response_model=PartyItemRate)
async def create_party_rate(rate: PartyItemRateCreate, _: str = Depends(get_current_user)):
    rate_obj = PartyItemRate(**rate.model_dump())
    doc = rate_obj.model_dump()
    doc['effective_date'] = doc['effective_date'].isoformat()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.party_item_rates.insert_one(doc)
    return rate_obj

@api_router.get("/party-rates", response_model=List[PartyItemRate])
async def get_party_rates(_: str = Depends(get_current_user)):
    rates = await db.party_item_rates.find({}, {"_id": 0}).to_list(1000)
    for rate in rates:
        if isinstance(rate.get('effective_date'), str):
            rate['effective_date'] = datetime.fromisoformat(rate['effective_date'])
        if isinstance(rate.get('created_at'), str):
            rate['created_at'] = datetime.fromisoformat(rate['created_at'])
    return rates

@api_router.delete("/party-rates/{rate_id}")
async def delete_party_rate(rate_id: str, _: str = Depends(get_current_user)):
    result = await db.party_item_rates.delete_one({"rate_id": rate_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Rate not found")
    return {"message": "Rate deleted"}

# =============== VEHICLES ===============

@api_router.post("/vehicles", response_model=Vehicle)
async def create_vehicle(vehicle: VehicleCreate, _: str = Depends(get_current_user)):
    vehicle_obj = Vehicle(**vehicle.model_dump())
    doc = vehicle_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.vehicles.insert_one(doc)
    return vehicle_obj

@api_router.get("/vehicles", response_model=List[Vehicle])
async def get_vehicles():
    vehicles = await db.vehicles.find({}, {"_id": 0}).to_list(1000)
    for vehicle in vehicles:
        if isinstance(vehicle.get('created_at'), str):
            vehicle['created_at'] = datetime.fromisoformat(vehicle['created_at'])
    return vehicles

@api_router.put("/vehicles/{vehicle_id}", response_model=Vehicle)
async def update_vehicle(vehicle_id: str, vehicle: VehicleCreate, _: str = Depends(get_current_user)):
    existing = await db.vehicles.find_one({"vehicle_id": vehicle_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    
    update_data = vehicle.model_dump()
    await db.vehicles.update_one({"vehicle_id": vehicle_id}, {"$set": update_data})
    
    updated = await db.vehicles.find_one({"vehicle_id": vehicle_id}, {"_id": 0})
    if isinstance(updated.get('created_at'), str):
        updated['created_at'] = datetime.fromisoformat(updated['created_at'])
    return updated

@api_router.delete("/vehicles/{vehicle_id}")
async def delete_vehicle(vehicle_id: str, _: str = Depends(get_current_user)):
    result = await db.vehicles.delete_one({"vehicle_id": vehicle_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    return {"message": "Vehicle deleted"}

# =============== DRIVERS ===============

@api_router.post("/drivers", response_model=Driver)
async def create_driver(driver: DriverCreate, _: str = Depends(get_current_user)):
    driver_obj = Driver(**driver.model_dump())
    doc = driver_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.drivers.insert_one(doc)
    return driver_obj

@api_router.get("/drivers", response_model=List[Driver])
async def get_drivers():
    drivers = await db.drivers.find({}, {"_id": 0}).to_list(1000)
    for driver in drivers:
        if isinstance(driver.get('created_at'), str):
            driver['created_at'] = datetime.fromisoformat(driver['created_at'])
    return drivers

@api_router.put("/drivers/{driver_id}", response_model=Driver)
async def update_driver(driver_id: str, driver: DriverCreate, _: str = Depends(get_current_user)):
    existing = await db.drivers.find_one({"driver_id": driver_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Driver not found")
    
    update_data = driver.model_dump()
    await db.drivers.update_one({"driver_id": driver_id}, {"$set": update_data})
    
    updated = await db.drivers.find_one({"driver_id": driver_id}, {"_id": 0})
    if isinstance(updated.get('created_at'), str):
        updated['created_at'] = datetime.fromisoformat(updated['created_at'])
    return updated

@api_router.delete("/drivers/{driver_id}")
async def delete_driver(driver_id: str, _: str = Depends(get_current_user)):
    result = await db.drivers.delete_one({"driver_id": driver_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Driver not found")
    return {"message": "Driver deleted"}

# =============== SETTINGS ===============

@api_router.get("/settings/wage")
async def get_wage_settings(_: str = Depends(get_current_user)):
    settings = await db.wage_settings.find_one({}, {"_id": 0})
    if not settings:
        default_settings = {"daily_wage_per_worker": 900, "divisor_hours": 10}
        await db.wage_settings.insert_one(default_settings)
        return default_settings
    return settings

@api_router.put("/settings/wage")
async def update_wage_settings(settings: WageSettings, _: str = Depends(get_current_user)):
    doc = settings.model_dump()
    doc['updated_at'] = doc['updated_at'].isoformat()
    await db.wage_settings.delete_many({})
    await db.wage_settings.insert_one(doc)
    return {"message": "Wage settings updated"}

@api_router.get("/settings/system")
async def get_system_settings(_: str = Depends(get_current_user)):
    settings = await db.system_settings.find_one({}, {"_id": 0})
    if not settings:
        default_settings = {
            "company_email": "mgmtraderscochin@gmail.com",
            "smtp_host": "smtp.gmail.com",
            "smtp_port": 587,
            "smtp_username": "mgmtraderscochin@gmail.com",
            "smtp_password": "tzoc vilm yjti kebm",
            "company_name": "MGM Traders"
        }
        await db.system_settings.insert_one(default_settings)
        return default_settings
    return settings

@api_router.put("/settings/system")
async def update_system_settings(settings: SystemSettings, _: str = Depends(get_current_user)):
    doc = settings.model_dump()
    doc['updated_at'] = doc['updated_at'].isoformat()
    await db.system_settings.delete_many({})
    await db.system_settings.insert_one(doc)
    return {"message": "System settings updated"}

# =============== PDF GENERATION ===============

def generate_purchase_pdf(purchase_data: Dict[str, Any]) -> BytesIO:
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, rightMargin=30, leftMargin=30, topMargin=30, bottomMargin=30)
    
    elements = []
    styles = getSampleStyleSheet()
    
    # Title
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.HexColor('#0F172A'),
        spaceAfter=30,
        alignment=TA_CENTER
    )
    elements.append(Paragraph(f"{purchase_data['company_name']}", title_style))
    elements.append(Paragraph("WASTE PURCHASE REPORT", title_style))
    elements.append(Spacer(1, 20))
    
    # Entry Details
    detail_style = ParagraphStyle('Detail', parent=styles['Normal'], fontSize=11, spaceAfter=6)
    elements.append(Paragraph(f"<b>Entry ID:</b> {purchase_data['purchase_id']}", detail_style))
    elements.append(Paragraph(f"<b>Date:</b> {purchase_data['entry_date']}", detail_style))
    elements.append(Paragraph(f"<b>Party:</b> {purchase_data['party_name']}", detail_style))
    elements.append(Paragraph(f"<b>Vehicle:</b> {purchase_data['vehicle_name']}", detail_style))
    elements.append(Paragraph(f"<b>Driver:</b> {purchase_data['driver_name']}", detail_style))
    elements.append(Paragraph(f"<b>Workers:</b> {purchase_data['workers_count']}", detail_style))
    elements.append(Paragraph(f"<b>Hours Worked:</b> {purchase_data['hours_worked']}", detail_style))
    elements.append(Paragraph(f"<b>KM Travelled:</b> {purchase_data['km_travelled']}", detail_style))
    elements.append(Spacer(1, 20))
    
    # Items Table
    table_data = [['Item', 'Quantity (KG)', 'Rate (₹/KG)', 'Amount (₹)']]
    for item in purchase_data['items']:
        table_data.append([
            item['item_name'],
            f"{item['quantity_kg']:.2f}",
            f"₹{item['rate_snapshot']:.2f}",
            f"₹{item['amount_snapshot']:.2f}"
        ])
    
    table = Table(table_data, colWidths=[3*inch, 1.5*inch, 1.5*inch, 1.5*inch])
    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#F1F5F9')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.HexColor('#0F172A')),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('ALIGN', (1, 0), (-1, -1), 'RIGHT'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 12),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -1), colors.white),
        ('GRID', (0, 0), (-1, -1), 1, colors.HexColor('#E2E8F0'))
    ]))
    elements.append(table)
    elements.append(Spacer(1, 20))
    
    # Summary
    summary_data = [
        ['Purchase Cost', f"₹{purchase_data['purchase_cost']:.2f}"],
        ['Worker Cost', f"₹{purchase_data['worker_cost']:.2f}"],
        ['Vehicle Cost', f"₹{purchase_data['vehicle_cost']:.2f}"],
        ['', ''],
        ['GRAND TOTAL', f"₹{purchase_data['total_cost']:.2f}"]
    ]
    
    summary_table = Table(summary_data, colWidths=[5*inch, 2.5*inch])
    summary_table.setStyle(TableStyle([
        ('ALIGN', (0, 0), (-1, -1), 'RIGHT'),
        ('FONTNAME', (0, 4), (-1, 4), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 4), (-1, 4), 14),
        ('LINEABOVE', (0, 4), (-1, 4), 2, colors.HexColor('#0F172A')),
        ('TOPPADDING', (0, 4), (-1, 4), 10)
    ]))
    elements.append(summary_table)
    elements.append(Spacer(1, 30))
    
    # Footer
    footer_style = ParagraphStyle('Footer', parent=styles['Normal'], fontSize=9, textColor=colors.grey, alignment=TA_CENTER)
    elements.append(Paragraph("System Generated — Confidential", footer_style))
    
    doc.build(elements)
    buffer.seek(0)
    return buffer

# =============== EMAIL SENDING ===============

async def send_email_with_pdf(to_email: str, subject: str, body: str, pdf_buffer: BytesIO, filename: str):
    settings = await db.system_settings.find_one({}, {"_id": 0})
    if not settings:
        raise Exception("System settings not configured")
    
    msg = MIMEMultipart()
    msg['From'] = settings['smtp_username']
    msg['To'] = to_email
    msg['Subject'] = subject
    
    msg.attach(MIMEText(body, 'plain'))
    
    part = MIMEBase('application', 'octet-stream')
    part.set_payload(pdf_buffer.read())
    encoders.encode_base64(part)
    part.add_header('Content-Disposition', f'attachment; filename={filename}')
    msg.attach(part)
    
    try:
        server = smtplib.SMTP(settings['smtp_host'], settings['smtp_port'])
        server.starttls()
        server.login(settings['smtp_username'], settings['smtp_password'])
        server.send_message(msg)
        server.quit()
    except Exception as e:
        logging.error(f"Email sending failed: {str(e)}")
        raise

# =============== PURCHASE ENTRY ===============

@api_router.post("/purchase/entry")
async def create_purchase_entry(entry: PurchaseEntryInput):
    try:
        # Generate purchase ID
        purchase_id = str(uuid.uuid4())
        entry_date = datetime.now(timezone.utc)
        
        # Get party details
        party = await db.parties.find_one({"party_id": entry.party_id}, {"_id": 0})
        if not party:
            raise HTTPException(status_code=404, detail="Party not found")
        
        # Get vehicle details
        vehicle = await db.vehicles.find_one({"vehicle_id": entry.vehicle_id}, {"_id": 0})
        if not vehicle:
            raise HTTPException(status_code=404, detail="Vehicle not found")
        
        # Get driver details
        driver = await db.drivers.find_one({"driver_id": entry.driver_id}, {"_id": 0})
        if not driver:
            raise HTTPException(status_code=404, detail="Driver not found")
        
        # Get wage settings
        wage_settings = await db.wage_settings.find_one({}, {"_id": 0})
        if not wage_settings:
            wage_settings = {"daily_wage_per_worker": 900, "divisor_hours": 10}
        
        # Process items and calculate purchase cost
        purchase_items = []
        purchase_cost = 0
        
        for item_input in entry.items:
            # Get item details
            item = await db.items.find_one({"item_id": item_input.item_id}, {"_id": 0})
            if not item:
                raise HTTPException(status_code=404, detail=f"Item {item_input.item_id} not found")
            
            # Get rate for party+item
            rate_doc = await db.party_item_rates.find_one(
                {"party_id": entry.party_id, "item_id": item_input.item_id},
                {"_id": 0}
            )
            if not rate_doc:
                raise HTTPException(status_code=404, detail=f"Rate not found for party {entry.party_id} and item {item_input.item_id}")
            
            rate = rate_doc['rate_per_kg']
            amount = item_input.quantity_kg * rate
            purchase_cost += amount
            
            purchase_item = {
                "line_id": str(uuid.uuid4()),
                "purchase_id": purchase_id,
                "item_id": item_input.item_id,
                "item_name": item['item_name'],
                "quantity_kg": item_input.quantity_kg,
                "rate_snapshot": rate,
                "amount_snapshot": amount
            }
            purchase_items.append(purchase_item)
        
        # Calculate worker cost
        worker_cost = entry.workers_count * (wage_settings['daily_wage_per_worker'] / wage_settings['divisor_hours']) * entry.hours_worked
        
        # Calculate vehicle cost
        fuel_used = entry.km_travelled / vehicle['mileage_km_per_liter']
        vehicle_cost = fuel_used * vehicle['fuel_cost_per_liter']
        
        # Calculate total cost
        total_cost = purchase_cost + worker_cost + vehicle_cost
        
        # Save purchase header
        purchase_header = {
            "purchase_id": purchase_id,
            "entry_date": entry_date.isoformat(),
            "party_id": entry.party_id,
            "party_name": party['party_name'],
            "vehicle_id": entry.vehicle_id,
            "vehicle_name": vehicle['vehicle_name'],
            "driver_id": entry.driver_id,
            "driver_name": driver['driver_name'],
            "workers_count": entry.workers_count,
            "hours_worked": entry.hours_worked,
            "km_travelled": entry.km_travelled,
            "created_at": entry_date.isoformat()
        }
        await db.purchase_headers.insert_one(purchase_header)
        
        # Save purchase items
        if purchase_items:
            await db.purchase_items.insert_many(purchase_items)
        
        # Save calculations
        calculation = {
            "purchase_id": purchase_id,
            "purchase_cost": purchase_cost,
            "worker_cost": worker_cost,
            "vehicle_cost": vehicle_cost,
            "total_cost": total_cost
        }
        await db.calculations.insert_one(calculation)
        
        # Generate PDF
        system_settings = await db.system_settings.find_one({}, {"_id": 0})
        if not system_settings:
            system_settings = {"company_name": "MGM Traders", "company_email": "mgmtraderscochin@gmail.com"}
        
        pdf_data = {
            "company_name": system_settings.get('company_name', 'MGM Traders'),
            "purchase_id": purchase_id,
            "entry_date": entry_date.strftime("%Y-%m-%d %H:%M"),
            "party_name": party['party_name'],
            "vehicle_name": vehicle['vehicle_name'],
            "driver_name": driver['driver_name'],
            "workers_count": entry.workers_count,
            "hours_worked": entry.hours_worked,
            "km_travelled": entry.km_travelled,
            "items": purchase_items,
            "purchase_cost": purchase_cost,
            "worker_cost": worker_cost,
            "vehicle_cost": vehicle_cost,
            "total_cost": total_cost
        }
        
        pdf_buffer = generate_purchase_pdf(pdf_data)
        
        # Send email
        filename = f"purchase_report_{purchase_id[:8]}.pdf"
        subject = f"Waste Purchase Report — {entry_date.strftime('%Y-%m-%d')} — {party['party_name']}"
        body = f"""Purchase Report

Entry ID: {purchase_id}
Date: {entry_date.strftime('%Y-%m-%d %H:%M')}
Party: {party['party_name']}

Please find the detailed report attached.

MGM Traders"""
        
        try:
            await send_email_with_pdf(
                system_settings.get('company_email', 'mgmtraderscochin@gmail.com'),
                subject,
                body,
                pdf_buffer,
                filename
            )
        except Exception as e:
            logging.error(f"Failed to send email: {str(e)}")
            # Continue even if email fails
        
        return {"message": "Entry Saved Successfully", "purchase_id": purchase_id}
    
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Purchase entry error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# =============== REPORTS ===============

@api_router.get("/reports/purchases")
async def get_purchases_report(_: str = Depends(get_current_user)):
    purchases = await db.purchase_headers.find({}, {"_id": 0}).to_list(1000)
    
    # Enrich with calculations
    for purchase in purchases:
        if isinstance(purchase.get('entry_date'), str):
            purchase['entry_date'] = datetime.fromisoformat(purchase['entry_date'])
        if isinstance(purchase.get('created_at'), str):
            purchase['created_at'] = datetime.fromisoformat(purchase['created_at'])
        
        calc = await db.calculations.find_one({"purchase_id": purchase['purchase_id']}, {"_id": 0})
        if calc:
            purchase['total_cost'] = calc['total_cost']
            purchase['purchase_cost'] = calc['purchase_cost']
            purchase['worker_cost'] = calc['worker_cost']
            purchase['vehicle_cost'] = calc['vehicle_cost']
    
    return purchases

@api_router.get("/reports/dashboard")
async def get_dashboard_stats(_: str = Depends(get_current_user)):
    today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    today_start_iso = today_start.isoformat()
    
    # Today's purchases
    today_purchases = await db.purchase_headers.find(
        {"entry_date": {"$gte": today_start_iso}}
    ).to_list(1000)
    
    today_purchase_ids = [p['purchase_id'] for p in today_purchases]
    
    # Today's costs
    today_cost = 0
    if today_purchase_ids:
        today_calcs = await db.calculations.find(
            {"purchase_id": {"$in": today_purchase_ids}}
        ).to_list(1000)
        today_cost = sum(c['total_cost'] for c in today_calcs)
    
    # Monthly costs
    month_start = datetime.now(timezone.utc).replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    month_start_iso = month_start.isoformat()
    
    month_purchases = await db.purchase_headers.find(
        {"entry_date": {"$gte": month_start_iso}}
    ).to_list(1000)
    
    month_purchase_ids = [p['purchase_id'] for p in month_purchases]
    
    monthly_cost = 0
    if month_purchase_ids:
        month_calcs = await db.calculations.find(
            {"purchase_id": {"$in": month_purchase_ids}}
        ).to_list(1000)
        monthly_cost = sum(c['total_cost'] for c in month_calcs)
    
    # Total KM and Hours
    all_purchases = await db.purchase_headers.find({}).to_list(10000)
    total_km = sum(p.get('km_travelled', 0) for p in all_purchases)
    total_hours = sum(p.get('hours_worked', 0) for p in all_purchases)
    
    return {
        "today_purchases_count": len(today_purchases),
        "today_purchase_cost": round(today_cost, 2),
        "monthly_purchase_cost": round(monthly_cost, 2),
        "total_km_travelled": round(total_km, 2),
        "total_worker_hours": round(total_hours, 2)
    }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()