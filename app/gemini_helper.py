import os
import json
from dotenv import load_dotenv

load_dotenv()

# Attempt to configure the Gemini SDK
GEMINI_AVAILABLE = False
try:
    import google.generativeai as genai
    api_key = os.getenv("GEMINI_API_KEY")
    if api_key:
        genai.configure(api_key=api_key)
        GEMINI_AVAILABLE = True
except Exception as e:
    print(f"Gemini API configuration failed: {e}")

def get_health_advice(aqi: int, city_context: str = "Unknown City", route_type: str = "Cleanest") -> dict:
    """
    Generates health advice for a traveler based on the AQI.
    Uses Google Gemini if available, or falls back to a detailed rules engine.
    """
    
    # Define AQI severity details for general fallback or prompt grounding
    if aqi <= 50:
        status = "Good"
        color = "green"
        pm25 = int(aqi * 0.24)
        pm10 = int(aqi * 0.5)
        generic_tips = [
            "Perfect day for outdoor activities.",
            "Keep vehicle windows open if you enjoy fresh air.",
            "No special precautions needed."
        ]
    elif aqi <= 100:
        status = "Moderate"
        color = "yellow"
        pm25 = int(aqi * 0.35)
        pm10 = int(aqi * 0.8)
        generic_tips = [
            "Sensitive individuals should consider reducing heavy outdoor exertion.",
            "Air quality is acceptable for most people.",
            "Keep windows open in clean traffic areas; close in congested zones."
        ]
    elif aqi <= 150:
        status = "Unhealthy for Sensitive Groups"
        color = "orange"
        pm25 = int(aqi * 0.45)
        pm10 = int(aqi * 1.1)
        generic_tips = [
            "People with respiratory or heart conditions should limit outdoor exertion.",
            "Wear a face mask if you are sensitive and walking outdoors.",
            "Keep windows closed during heavy traffic on this route."
        ]
    elif aqi <= 200:
        status = "Unhealthy"
        color = "red"
        pm25 = int(aqi * 0.6)
        pm10 = int(aqi * 1.5)
        generic_tips = [
            "Active children and adults, and people with respiratory disease, should avoid prolonged outdoor exertion.",
            "Wear an N95 mask if walking or biking outdoors.",
            "Keep vehicle windows fully closed.",
            "Set car ventilation to recirculation mode."
        ]
    else:
        status = "Very Unhealthy / Hazardous"
        color = "purple"
        pm25 = int(aqi * 0.8)
        pm10 = int(aqi * 2.2)
        generic_tips = [
            "Avoid all physical activity outdoors. Stay inside where possible.",
            "An N95 mask is highly recommended for any brief outdoor exposure.",
            "Ensure air conditioning is set to internal recirculation.",
            "Avoid jogging, cycling, or walking outdoors until conditions improve."
        ]

    prompt = f"""
    You are 'BreatheWise AI', a personal health assistant specializing in air pollution exposure and route planning.
    Provide concise, actionable health recommendations for a commuter traveling in {city_context}.
    Current commute route context: {route_type} Route.
    Current Air Quality Index (AQI): {aqi} ({status}).
    Estimated PM2.5: {pm25} µg/m³.
    Estimated PM10: {pm10} µg/m³.

    Output your response strictly as a JSON object with the following keys:
    - 'summary': A short 1-2 sentence description explaining the impact of this AQI level on their travel.
    - 'recommendations': A list of 3-4 specific, actionable tips (e.g. wearing masks, window settings, exercise alternatives).
    - 'exposure_level': 'Low', 'Moderate', 'High', or 'Critical'.

    Ensure the tone is helpful, authoritative, and fits perfectly in a clean navigation card. Do not include markdown wraps (like ```json) in your raw response if possible, or ensure it is valid JSON.
    """

    if GEMINI_AVAILABLE:
        try:
            model = genai.GenerativeModel("gemini-1.5-flash")
            response = model.generate_content(
                prompt,
                generation_config={"response_mime_type": "application/json"}
            )
            data = json.loads(response.text.strip())
            return {
                "ai_powered": True,
                "summary": data.get("summary", f"Traveling in {status} air quality."),
                "recommendations": data.get("recommendations", generic_tips),
                "exposure_level": data.get("exposure_level", "High" if aqi > 100 else "Low"),
                "pm25": pm25,
                "pm10": pm10,
                "category": status
            }
        except Exception as ex:
            print(f"Failed to generate Gemini content: {ex}. Falling back to rule-based engine.")
            # Fall through to mock engine

    # Fallback response
    return {
        "ai_powered": False,
        "summary": f"You are traveling through an area with {status.lower()} air quality in {city_context}. Since you selected the {route_type.lower()} route, precautions will help optimize your breathing safety.",
        "recommendations": generic_tips,
        "exposure_level": "High" if aqi > 100 else ("Moderate" if aqi > 50 else "Low"),
        "pm25": pm25,
        "pm10": pm10,
        "category": status
    }
