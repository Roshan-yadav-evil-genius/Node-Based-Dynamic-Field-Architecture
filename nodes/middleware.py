"""
Simple CORS middleware for development.
"""
from django.http import JsonResponse
from django.conf import settings


class CorsMiddleware:
    """
    Simple CORS middleware to allow React frontend to access API.
    Handles OPTIONS preflight requests.
    """
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        # Handle OPTIONS preflight requests
        if request.method == 'OPTIONS':
            response = JsonResponse({}, status=200)
        else:
            response = self.get_response(request)
        
        # Add CORS headers to all responses
        # Allow all origins in development (for POC)
        # In production, use django-cors-headers or restrict to specific origins
        origin = request.META.get('HTTP_ORIGIN', '')
        allowed_origins = getattr(settings, 'CORS_ALLOWED_ORIGINS', [])
        
        if origin in allowed_origins or not allowed_origins:
            response['Access-Control-Allow-Origin'] = origin if origin else '*'
            response['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS'
            response['Access-Control-Allow-Headers'] = 'Content-Type, Authorization'
            response['Access-Control-Allow-Credentials'] = 'true'
        
        return response

