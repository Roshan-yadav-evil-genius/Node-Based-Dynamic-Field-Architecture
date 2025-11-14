"""
API views for node management.
Uses plain Django views with JSON responses (no DRF dependency).
"""
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
import json
from .models import NodeInstance
from .registry import node_registry


@csrf_exempt
@require_http_methods(["GET", "POST"])
def node_list(request):
    """List all node instances or create a new one."""
    if request.method == "GET":
        nodes = NodeInstance.objects.all()
        data = [
            {
                "id": node.id,
                "name": node.name,
                "node_type": node.node_type,
                "data": node.data,
                "created_at": node.created_at.isoformat(),
                "updated_at": node.updated_at.isoformat(),
            }
            for node in nodes
        ]
        return JsonResponse(data, safe=False)
    
    elif request.method == "POST":
        try:
            body = json.loads(request.body)
            name = body.get("name")
            node_type = body.get("node_type")
            data = body.get("data", {})
            
            if not name or not node_type:
                return JsonResponse({"error": "name and node_type are required"}, status=400)
            
            if not node_registry.is_registered(node_type):
                return JsonResponse({"error": f"Unknown node type: {node_type}"}, status=400)
            
            node = NodeInstance.objects.create(
                name=name,
                node_type=node_type,
                data=data
            )
            
            return JsonResponse({
                "id": node.id,
                "name": node.name,
                "node_type": node.node_type,
                "data": node.data,
                "created_at": node.created_at.isoformat(),
                "updated_at": node.updated_at.isoformat(),
            }, status=201)
        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON"}, status=400)
        except Exception as e:
            return JsonResponse({"error": str(e)}, status=500)


@csrf_exempt
@require_http_methods(["GET", "PUT", "DELETE"])
def node_detail(request, node_id):
    """Get, update, or delete a specific node instance."""
    try:
        node = NodeInstance.objects.get(pk=node_id)
    except NodeInstance.DoesNotExist:
        return JsonResponse({"error": "Node not found"}, status=404)
    
    if request.method == "GET":
        return JsonResponse({
            "id": node.id,
            "name": node.name,
            "node_type": node.node_type,
            "data": node.data,
            "created_at": node.created_at.isoformat(),
            "updated_at": node.updated_at.isoformat(),
        })
    
    elif request.method == "PUT":
        try:
            body = json.loads(request.body)
            if "name" in body:
                node.name = body["name"]
            if "data" in body:
                node.data = body["data"]
            node.save()
            
            return JsonResponse({
                "id": node.id,
                "name": node.name,
                "node_type": node.node_type,
                "data": node.data,
                "created_at": node.created_at.isoformat(),
                "updated_at": node.updated_at.isoformat(),
            })
        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON"}, status=400)
        except Exception as e:
            return JsonResponse({"error": str(e)}, status=500)
    
    elif request.method == "DELETE":
        node.delete()
        return JsonResponse({"message": "Node deleted successfully"}, status=200)


@require_http_methods(["GET"])
def node_types(request):
    """List all available node types."""
    types = node_registry.list_types()
    return JsonResponse(types, safe=False)


@csrf_exempt
@require_http_methods(["GET", "POST"])
def node_schema(request, node_id):
    """
    Get schema for a node type.
    node_id here refers to the node type identifier, not an instance ID.
    Supports both GET and POST for flexibility.
    """
    node = node_registry.get(node_id)
    if not node:
        return JsonResponse({"error": f"Unknown node type: {node_id}"}, status=404)
    
    schema = node.schema()
    return JsonResponse(schema)


@csrf_exempt
@require_http_methods(["GET", "POST"])
def node_dependent(request, node_id):
    """
    Get dependent field values for a node type.
    node_id here refers to the node type identifier, not an instance ID.
    For GET requests, expects query parameters: ?field=fieldName&values={json}
    For POST requests, expects JSON body with field and values.
    """
    node = node_registry.get(node_id)
    if not node:
        return JsonResponse({"error": f"Unknown node type: {node_id}"}, status=404)
    
    try:
        if request.method == "GET":
            # For GET, read from query parameters
            field = request.GET.get("field")
            values_str = request.GET.get("values", "{}")
            try:
                values = json.loads(values_str)
            except json.JSONDecodeError:
                values = {}
        else:
            # For POST, read from body
            body = json.loads(request.body)
            field = body.get("field")
            values = body.get("values", {})
        
        if not field:
            return JsonResponse({"error": "field is required"}, status=400)
        
        result = node.get_dependent_options(field, values)
        return JsonResponse({"data": result})
    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON"}, status=400)
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)
