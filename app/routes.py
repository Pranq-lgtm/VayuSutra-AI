from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any
import random
import os
import requests
import logging
from datetime import datetime
from app.gemini_helper import get_health_advice

router = APIRouter()

# Define Pydantic Models for requests
class RouteRequest(BaseModel):
    start: str
    destination: str

class HealthRequest(BaseModel):
    aqi: int
    city_context: str
    route_type: str

# Defined List of Indian Cities and their geographic coordinates
INDIAN_CITIES_META = {
    "Delhi": [
        {"name": "Delhi", "coords": [28.6139, 77.2090], "base_aqi": 240, "seasonal": True}
    ],
    "Maharashtra": [
        {"name": "Mumbai", "coords": [19.0760, 72.8777], "base_aqi": 110, "seasonal": False},
        {"name": "Pune", "coords": [18.5204, 73.8567], "base_aqi": 90, "seasonal": False},
        {"name": "Nagpur", "coords": [21.1458, 79.0882], "base_aqi": 85, "seasonal": False},
        {"name": "Nashik", "coords": [19.9975, 73.7898], "base_aqi": 80, "seasonal": False},
        {"name": "Aurangabad", "coords": [19.8762, 75.3433], "base_aqi": 85, "seasonal": False}
    ],
    "Karnataka": [
        {"name": "Bengaluru", "coords": [12.9716, 77.5946], "base_aqi": 75, "seasonal": False},
        {"name": "Mysuru", "coords": [12.2958, 76.6394], "base_aqi": 50, "seasonal": False},
        {"name": "Mangaluru", "coords": [12.9141, 74.8560], "base_aqi": 60, "seasonal": False},
        {"name": "Hubli", "coords": [15.3647, 75.1240], "base_aqi": 70, "seasonal": False}
    ],
    "Tamil Nadu": [
        {"name": "Chennai", "coords": [13.0827, 80.2707], "base_aqi": 80, "seasonal": False},
        {"name": "Coimbatore", "coords": [11.0168, 76.9558], "base_aqi": 55, "seasonal": False},
        {"name": "Madurai", "coords": [9.9252, 78.1198], "base_aqi": 65, "seasonal": False},
        {"name": "Tiruchirappalli", "coords": [10.7905, 78.7047], "base_aqi": 60, "seasonal": False}
    ],
    "West Bengal": [
        {"name": "Kolkata", "coords": [22.5726, 88.3639], "base_aqi": 120, "seasonal": True},
        {"name": "Siliguri", "coords": [26.7271, 88.3953], "base_aqi": 85, "seasonal": False},
        {"name": "Durgapur", "coords": [23.5204, 87.3119], "base_aqi": 110, "seasonal": False},
        {"name": "Asansol", "coords": [23.6889, 86.9749], "base_aqi": 115, "seasonal": False}
    ],
    "Uttar Pradesh": [
        {"name": "Lucknow", "coords": [26.8467, 80.9462], "base_aqi": 180, "seasonal": True},
        {"name": "Kanpur", "coords": [26.4499, 80.3319], "base_aqi": 195, "seasonal": True},
        {"name": "Noida", "coords": [28.5355, 77.3910], "base_aqi": 220, "seasonal": True},
        {"name": "Varanasi", "coords": [25.3176, 83.0064], "base_aqi": 150, "seasonal": True}
    ],
    "Gujarat": [
        {"name": "Ahmedabad", "coords": [23.0225, 72.5714], "base_aqi": 130, "seasonal": False},
        {"name": "Surat", "coords": [21.1702, 72.8311], "base_aqi": 105, "seasonal": False},
        {"name": "Vadodara", "coords": [22.3072, 73.1812], "base_aqi": 95, "seasonal": False},
        {"name": "Rajkot", "coords": [22.3039, 70.8022], "base_aqi": 90, "seasonal": False}
    ],
    "Telangana": [
        {"name": "Hyderabad", "coords": [17.3850, 78.4867], "base_aqi": 95, "seasonal": False},
        {"name": "Warangal", "coords": [17.9689, 79.5941], "base_aqi": 75, "seasonal": False},
        {"name": "Nizamabad", "coords": [18.6725, 78.0941], "base_aqi": 70, "seasonal": False}
    ]
}

# State Center zoom details for Leaflet viewport focusing
STATE_VIEWPORTS = {
    "All States": {"center": [20.5937, 78.9629], "zoom": 5},
    "Delhi": {"center": [28.6139, 77.2090], "zoom": 10},
    "Maharashtra": {"center": [19.7515, 75.7139], "zoom": 7},
    "Karnataka": {"center": [15.3173, 75.7139], "zoom": 7},
    "Tamil Nadu": {"center": [11.1271, 78.6569], "zoom": 7},
    "West Bengal": {"center": [22.9868, 87.8550], "zoom": 7},
    "Uttar Pradesh": {"center": [26.8467, 80.9462], "zoom": 7},
    "Gujarat": {"center": [22.2587, 71.1924], "zoom": 7},
    "Telangana": {"center": [18.1124, 79.0193], "zoom": 7}
}

# Generate simulated dataset spanning 2020-2024
def generate_aqi_dataset() -> List[Dict[str, Any]]:
    dataset = []
    years = [2020, 2021, 2022, 2023, 2024]
    
    # Static seed for reproducibility across server hot-reloads
    random.seed(42)

    for state, cities in INDIAN_CITIES_META.items():
        for city_meta in cities:
            for year in years:
                for month in range(1, 13):
                    # Simulate seasonal pollution shifts in India
                    # (Winter: Oct-Jan has massive particulate entrapment due to crop burning and weather inversion)
                    # (Monsoon: Jun-Aug has cleaner air due to precipitation washout)
                    season_factor = 1.0
                    if city_meta["seasonal"]:
                        if month in [10, 11, 12, 1]:  # Winter
                            season_factor = 1.8 + random.uniform(-0.15, 0.15)
                        elif month in [6, 7, 8]:     # Monsoon
                            season_factor = 0.5 + random.uniform(-0.08, 0.08)
                        else:                         # Summer / Transition
                            season_factor = 1.0 + random.uniform(-0.1, 0.1)
                    else:
                        if month in [6, 7, 8]:        # Monsoons clean coastal areas too
                            season_factor = 0.65 + random.uniform(-0.05, 0.05)
                        elif month in [11, 12, 1]:
                            season_factor = 1.25 + random.uniform(-0.1, 0.1)

                    # Calculate realistic AQI
                    aqi = int(city_meta["base_aqi"] * season_factor + random.randint(-15, 15))
                    aqi = max(10, aqi) # Clamp bottom limit

                    # Calculate pollutant concentrations relative to AQI
                    pm25 = int(aqi * 0.45 + random.randint(-5, 5))
                    pm10 = int(aqi * 0.95 + random.randint(-10, 10))
                    no2 = int(aqi * 0.35 + random.randint(-3, 3))
                    so2 = int(aqi * 0.12 + random.randint(-2, 2))
                    co = round(aqi * 0.008 + random.uniform(-0.1, 0.1), 2)
                    o3 = int(aqi * 0.28 + random.randint(-4, 4))

                    pm25 = max(2, pm25)
                    pm10 = max(5, pm10)
                    no2 = max(2, no2)
                    so2 = max(1, so2)
                    co = max(0.1, co)
                    o3 = max(2, o3)

                    # Determine AQI category
                    if aqi <= 50:
                        category = "Good"
                    elif aqi <= 100:
                        category = "Moderate"
                    elif aqi <= 200:
                        category = "Poor"
                    elif aqi <= 300:
                        category = "Very Poor"
                    else:
                        category = "Severe"

                    dataset.append({
                        "city": city_meta["name"],
                        "state": state,
                        "coords": city_meta["coords"],
                        "date": f"{year}-{month:02d}-15",
                        "year": year,
                        "month": month,
                        "aqi": aqi,
                        "pm25": pm25,
                        "pm10": pm10,
                        "no2": no2,
                        "so2": so2,
                        "co": co,
                        "o3": o3,
                        "category": category
                    })
    return dataset

# Initialize Global Dataset cache on module load
AQI_DATASET_CACHE = generate_aqi_dataset()

@router.get("/filters")
async def get_filters():
    """
    Returns available filter choices for the UI.
    """
    states_list = list(STATE_VIEWPORTS.keys())
    years = [2024, 2023, 2022, 2021, 2020]
    months = [
        {"val": 0, "name": "All Months"},
        {"val": 1, "name": "January"},
        {"val": 2, "name": "February"},
        {"val": 3, "name": "March"},
        {"val": 4, "name": "April"},
        {"val": 5, "name": "May"},
        {"val": 6, "name": "June"},
        {"val": 7, "name": "July"},
        {"val": 8, "name": "August"},
        {"val": 9, "name": "September"},
        {"val": 10, "name": "October"},
        {"val": 11, "name": "November"},
        {"val": 12, "name": "December"}
    ]
    return {
        "states": states_list,
        "years": years,
        "months": months,
        "state_viewports": STATE_VIEWPORTS
    }

@router.get("/aqi-data")
async def get_aqi_data(state: str = "All States", year: int = 2024, month: int = 0):
    """
    Retrieves filtered AQI data for Indian cities.
    """
    filtered = AQI_DATASET_CACHE
    
    # Filter by Year (mandatory field in this architecture)
    filtered = [r for r in filtered if r["year"] == year]

    # Filter by State
    if state != "All States":
        filtered = [r for r in filtered if r["state"] == state]

    # Filter by Month
    if month != 0:
        filtered = [r for r in filtered if r["month"] == month]

    # Post-process: since there could be multiple records if "All Months" is chosen,
    # we aggregate by city taking the average of metrics to present a single pin per city.
    city_aggregate = {}
    for r in filtered:
        city_name = r["city"]
        if city_name not in city_aggregate:
            city_aggregate[city_name] = {
                "city": city_name,
                "state": r["state"],
                "coords": r["coords"],
                "date": r["date"],
                "aqi_sum": 0,
                "pm25_sum": 0,
                "pm10_sum": 0,
                "no2_sum": 0,
                "so2_sum": 0,
                "co_sum": 0,
                "o3_sum": 0,
                "count": 0
            }
        
        agg = city_aggregate[city_name]
        agg["aqi_sum"] += r["aqi"]
        agg["pm25_sum"] += r["pm25"]
        agg["pm10_sum"] += r["pm10"]
        agg["no2_sum"] += r["no2"]
        agg["so2_sum"] += r["so2"]
        agg["co_sum"] += r["co"]
        agg["o3_sum"] += r["o3"]
        agg["count"] += 1

    final_results = []
    for city_name, agg in city_aggregate.items():
        count = agg["count"]
        aqi_avg = int(agg["aqi_sum"] / count)
        
        if aqi_avg <= 50:
            category = "Good"
        elif aqi_avg <= 100:
            category = "Moderate"
        elif aqi_avg <= 200:
            category = "Poor"
        elif aqi_avg <= 300:
            category = "Very Poor"
        else:
            category = "Severe"

        final_results.append({
            "city": city_name,
            "state": agg["state"],
            "coords": agg["coords"],
            "date": agg["date"],
            "aqi": aqi_avg,
            "pm25": int(agg["pm25_sum"] / count),
            "pm10": int(agg["pm10_sum"] / count),
            "no2": int(agg["no2_sum"] / count),
            "so2": int(agg["so2_sum"] / count),
            "co": round(agg["co_sum"] / count, 2),
            "o3": int(agg["o3_sum"] / count),
            "category": category
        })

    return final_results

# Interactive Indian demo routes for navigation Planner
MOCK_INDIAN_ROUTES = {
    "delhi_to_noida": {
        "center": [28.5800, 77.3000],
        "routes": {
            "fastest": {
                "name": "Fastest Route (via DND Flyway)",
                "duration": "24 mins",
                "duration_secs": 24 * 60,
                "distance": "16.8 km",
                "avg_aqi": 340,
                "exposure": "Critical",
                "color": "#7B1FA2",
                "coordinates": [
                    [28.6139, 77.2090], # Connaught Place
                    [28.5950, 77.2300],
                    [28.5830, 77.2650], # DND Entry
                    [28.5710, 77.3100], # Toll Bridge
                    [28.5550, 77.3500], # Noida Sector 15
                    [28.5355, 77.3910]  # Noida Center
                ],
                "aqi_timeline": [240, 280, 310, 380, 360, 310]
            },
            "cleanest": {
                "name": "Cleanest Route (via Akshardham bypass & green belt)",
                "duration": "30 mins",
                "duration_secs": 30 * 60,
                "distance": "19.5 km",
                "avg_aqi": 180,
                "exposure": "Moderate",
                "color": "#FFC107",
                "is_recommended": True,
                "coordinates": [
                    [28.6139, 77.2090], # Connaught Place
                    [28.6180, 77.2500], # IP Depot
                    [28.6120, 77.2800], # Akshardham Temple
                    [28.5850, 77.3300], # Mayur Vihar Green Corridor
                    [28.5600, 77.3700], # Botanical Garden
                    [28.5355, 77.3910]  # Noida Center
                ],
                "aqi_timeline": [240, 210, 150, 160, 170, 190]
            }
        }
    },
    "mumbai_to_pune": {
        "center": [18.8000, 73.3000],
        "routes": {
            "fastest": {
                "name": "Fastest Route (via Mumbai-Pune Expressway)",
                "duration": "2h 15m",
                "duration_secs": 135 * 60,
                "distance": "148 km",
                "avg_aqi": 135,
                "exposure": "High",
                "color": "#F44336",
                "coordinates": [
                    [19.0760, 72.8777], # Mumbai
                    [19.0200, 73.0300], # Vashi
                    [19.0000, 73.1800], # Panvel
                    [18.7500, 73.4000], # Lonavala tunnel (High AQI)
                    [18.6500, 73.7000], # Chinchwad
                    [18.5204, 73.8567]  # Pune
                ],
                "aqi_timeline": [110, 130, 120, 180, 140, 95]
            },
            "cleanest": {
                "name": "Cleanest Route (via Old NH-4 & hill bypass)",
                "duration": "2h 45m",
                "duration_secs": 165 * 60,
                "distance": "158 km",
                "avg_aqi": 68,
                "exposure": "Low",
                "color": "#4CAF50",
                "is_recommended": True,
                "coordinates": [
                    [19.0760, 72.8777], # Mumbai
                    [19.0300, 73.0100], 
                    [18.9200, 73.1500], # Karjat detour
                    [18.7300, 73.4300], # Khandala hill breeze
                    [18.5800, 73.7200], # Talegaon
                    [18.5204, 73.8567]  # Pune
                ],
                "aqi_timeline": [110, 90, 60, 45, 55, 75]
            }
        }
    }
}

@router.post("/find-routes")
async def find_routes(req: RouteRequest):
    """
    Returns simulated Indian driving routes for New Delhi -> Noida or Mumbai -> Pune comparisons.
    Defaults to Delhi-Noida if no matches.
    """
    start_clean = req.start.strip().lower()
    dest_clean = req.destination.strip().lower()

    route_key = "delhi_to_noida"
    if "mumbai" in start_clean or "mumbai" in dest_clean or "pune" in start_clean or "pune" in dest_clean:
        route_key = "mumbai_to_pune"

    route_data = MOCK_INDIAN_ROUTES[route_key]

    # Filter regions dynamically matching route center to provide mock circle data
    city_key = "Delhi" if route_key == "delhi_to_noida" else "Maharashtra"
    city_nodes = INDIAN_CITIES_META[city_key]
    
    aqi_regions = []
    for idx, node in enumerate(city_nodes):
        # Calculate random values but ground them
        aqi_val = 260 if node["name"] in ["Delhi", "Noida"] else 120
        aqi_regions.append({
            "id": f"node_{idx}",
            "name": node["name"],
            "center": node["coords"],
            "radius": 1500 if node["name"] in ["Delhi", "Mumbai"] else 1000,
            "aqi": aqi_val,
            "category": "Unhealthy" if aqi_val > 150 else "Moderate",
            "pm25": int(aqi_val * 0.45),
            "pm10": int(aqi_val * 0.9)
        })

    return {
        "city_name": "India Route Planner",
        "center": route_data["center"],
        "routes": route_data["routes"],
        "aqi_regions": aqi_regions
    }

@router.post("/health-assistant")
async def health_assistant(req: HealthRequest):
    """
    Generates tailored health advice using Gemini or fallbacks.
    """
    advice = get_health_advice(
        aqi=req.aqi,
        city_context=req.city_context,
        route_type=req.route_type
    )
    return advice

logger = logging.getLogger("vayusutra.routes")

# In-memory CPCB data cache structure
CPCB_CACHE = {
    "data": None,
    "last_updated": 0,
    "stale_data": None
}
CACHE_DURATION_SECS = 30 * 60  # 30 minutes in seconds

MOCK_CPCB_RECORDS = [
    {
        "station": "Sanjay Gandhi National Park, Borivali - MPCB",
        "city": "Mumbai",
        "state": "Maharashtra",
        "pollutant_id": "PM2.5",
        "pollutant_avg": "42",
        "pollutant_max": "75",
        "last_update": datetime.now().strftime("%d-%m-%Y %H:00:00")
    },
    {
        "station": "Sanjay Gandhi National Park, Borivali - MPCB",
        "city": "Mumbai",
        "state": "Maharashtra",
        "pollutant_id": "PM10",
        "pollutant_avg": "64",
        "pollutant_max": "98",
        "last_update": datetime.now().strftime("%d-%m-%Y %H:00:00")
    },
    {
        "station": "Shivaji Nagar, Pune - MPCB",
        "city": "Pune",
        "state": "Maharashtra",
        "pollutant_id": "PM2.5",
        "pollutant_avg": "78",
        "pollutant_max": "120",
        "last_update": datetime.now().strftime("%d-%m-%Y %H:00:00")
    },
    {
        "station": "Shivaji Nagar, Pune - MPCB",
        "city": "Pune",
        "state": "Maharashtra",
        "pollutant_id": "PM10",
        "pollutant_avg": "104",
        "pollutant_max": "160",
        "last_update": datetime.now().strftime("%d-%m-%Y %H:00:00")
    },
    {
        "station": "ITO, Delhi - DPCC",
        "city": "Delhi",
        "state": "Delhi",
        "pollutant_id": "PM2.5",
        "pollutant_avg": "320",
        "pollutant_max": "450",
        "last_update": datetime.now().strftime("%d-%m-%Y %H:00:00")
    },
    {
        "station": "ITO, Delhi - DPCC",
        "city": "Delhi",
        "state": "Delhi",
        "pollutant_id": "PM10",
        "pollutant_avg": "360",
        "pollutant_max": "480",
        "last_update": datetime.now().strftime("%d-%m-%Y %H:00:00")
    },
    {
        "station": "Silk Board, Bengaluru - KSPCB",
        "city": "Bengaluru",
        "state": "Karnataka",
        "pollutant_id": "PM2.5",
        "pollutant_avg": "48",
        "pollutant_max": "80",
        "last_update": datetime.now().strftime("%d-%m-%Y %H:00:00")
    },
    {
        "station": "Silk Board, Bengaluru - KSPCB",
        "city": "Bengaluru",
        "state": "Karnataka",
        "pollutant_id": "PM10",
        "pollutant_avg": "74",
        "pollutant_max": "110",
        "last_update": datetime.now().strftime("%d-%m-%Y %H:00:00")
    }
]

@router.get("/aqi/live")
async def get_live_aqi():
    """
    CPCB proxy server with 30-minute caching and timeout error fallbacks.
    Exposes station parameters under safe government OGD key restrictions.
    """
    import time
    
    current_time = time.time()
    
    # 1. Evaluate cache lifespan (30 minutes duration)
    if CPCB_CACHE["data"] is not None and (current_time - CPCB_CACHE["last_updated"]) < CACHE_DURATION_SECS:
        logger.info("Serving live CPCB AQI data from active cache.")
        return CPCB_CACHE["data"]

    # 2. Attempt fetching from CPCB API
    api_key = os.getenv("OGD_API_KEY")
    if not api_key:
        logger.warning("OGD_API_KEY environment variable is not defined. Using stale or fallback records.")
        # Fallback path: return stale cache or populate mock fallback records
        if CPCB_CACHE["stale_data"] is None:
            CPCB_CACHE["stale_data"] = MOCK_CPCB_RECORDS
        CPCB_CACHE["data"] = CPCB_CACHE["stale_data"]
        CPCB_CACHE["last_updated"] = current_time
        return CPCB_CACHE["data"]

    try:
        url = "https://api.data.gov.in/resource/3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69"
        params = {
            "api-key": api_key,
            "format": "json",
            "limit": 1000
        }
        
        # 8 seconds connection/read timeout restriction
        response = requests.get(url, params=params, timeout=8)
        
        if response.status_code == 200:
            payload = response.json()
            records = payload.get("records", [])
            
            if records:
                # Cache payload successfully
                CPCB_CACHE["data"] = records
                CPCB_CACHE["stale_data"] = records
                CPCB_CACHE["last_updated"] = current_time
                logger.info(f"Successfully cached {len(records)} CPCB records from external API.")
                return records
            else:
                logger.warning("External CPCB API returned an empty list of records.")
        else:
            logger.warning(f"External CPCB API returned status code: {response.status_code}.")
            
    except Exception as e:
        logger.error(f"External CPCB API call failed: {e}. Falling back to stale data.")

    # 3. Graceful fallback on request error / timeout
    if CPCB_CACHE["stale_data"] is not None:
        CPCB_CACHE["data"] = CPCB_CACHE["stale_data"]
        # Extend lifetime slightly to prevent hammering the down API
        CPCB_CACHE["last_updated"] = current_time - (CACHE_DURATION_SECS / 2)
        return CPCB_CACHE["stale_data"]
    
    # Absolute bottom fallback (if API failed and no previous data was cached)
    CPCB_CACHE["stale_data"] = MOCK_CPCB_RECORDS
    CPCB_CACHE["data"] = MOCK_CPCB_RECORDS
    CPCB_CACHE["last_updated"] = current_time
    return MOCK_CPCB_RECORDS
