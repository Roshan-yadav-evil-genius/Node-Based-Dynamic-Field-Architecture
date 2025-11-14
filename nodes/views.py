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
from .directory_manager import directory_manager


@csrf_exempt
@require_http_methods(["GET", "POST"])
def node_list(request):
    """List all node instances or create a new one."""
    if request.method == "GET":
        nodes = NodeInstance.objects.all()
        
        # Filter by folder if specified
        folder_name = request.GET.get("folder")
        version = request.GET.get("version")
        
        if folder_name:
            # Get node types for this folder/version
            node_types = directory_manager.get_nodes_by_folder(folder_name, version)
            if node_types:
                nodes = nodes.filter(node_type__in=node_types)
            else:
                nodes = nodes.none()  # No nodes in this folder
        
        # Enrich with folder and version info
        data = []
        for node in nodes:
            folder_info = directory_manager.get_folder_for_node_type(node.node_type)
            folder_name_for_node = folder_info[0] if folder_info else None
            version_for_node = folder_info[1] if folder_info else None
            
            node_data = {
                "id": node.id,
                "name": node.name,
                "node_type": node.node_type,
                "data": node.data,
                "folder": folder_name_for_node,
                "version": version_for_node,
                "created_at": node.created_at.isoformat(),
                "updated_at": node.updated_at.isoformat(),
            }
            data.append(node_data)
        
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
                return JsonResponse({"error": f"Unknown node identifier: {node_type}"}, status=400)
            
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
        folder_info = directory_manager.get_folder_for_node_type(node.node_type)
        folder_name_for_node = folder_info[0] if folder_info else None
        version_for_node = folder_info[1] if folder_info else None
        
        return JsonResponse({
            "id": node.id,
            "name": node.name,
            "node_type": node.node_type,
            "data": node.data,
            "folder": folder_name_for_node,
            "version": version_for_node,
            "created_at": node.created_at.isoformat(),
            "updated_at": node.updated_at.isoformat(),
        })
    
    elif request.method == "PUT":
        try:
            body = json.loads(request.body)
            
            # Save current data to version history before updating
            if "data" in body:
                version_history = node.data.get("version_history", [])
                current_data = node.data.copy()
                # Remove version_history from current_data before saving
                if "version_history" in current_data:
                    del current_data["version_history"]
                
                version_history.append({
                    "version": len(version_history) + 1,
                    "data": current_data,
                    "timestamp": node.updated_at.isoformat() if hasattr(node, 'updated_at') else None
                })
                # Keep only last 50 versions
                if len(version_history) > 50:
                    version_history = version_history[-50:]
                
                new_data = body["data"]
                new_data["version_history"] = version_history
                node.data = new_data
            
            if "name" in body:
                node.name = body["name"]
            
            node.save()
            
            folder_info = directory_manager.get_folder_for_node_type(node.node_type)
            folder_name_for_node = folder_info[0] if folder_info else None
            version_for_node = folder_info[1] if folder_info else None
            
            return JsonResponse({
                "id": node.id,
                "name": node.name,
                "node_type": node.node_type,
                "data": node.data,
                "folder": folder_name_for_node,
                "version": version_for_node,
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
    """List all available node types with their identifiers and descriptions."""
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
        return JsonResponse({"error": f"Unknown node identifier: {node_id}"}, status=404)
    
    schema = node.schema()
    # Add icon to schema response
    icon = node_registry.get_icon(node_id)
    if icon:
        schema["icon"] = icon
    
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
        return JsonResponse({"error": f"Unknown node identifier: {node_id}"}, status=404)
    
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


@require_http_methods(["GET"])
def folders_list(request):
    """List all group folders with their versions and node-to-version mapping."""
    try:
        structure = directory_manager.get_folder_structure()
        scan_structure = directory_manager.scan_directory()
        
        # Add node-to-version mapping to each folder
        result = {}
        for folder_name, folder_info in structure.items():
            result[folder_name] = {
                **folder_info,
                "node_versions": {}  # Maps node_type -> version
            }
            # Get node-to-version mapping from scan structure
            for node_type, (fname, version) in scan_structure.get("node_to_folder", {}).items():
                if fname == folder_name:
                    result[folder_name]["node_versions"][node_type] = version
        
        return JsonResponse(result)
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)


@require_http_methods(["GET"])
def folder_versions(request, folder_name):
    """List all versions for a specific folder."""
    try:
        versions = directory_manager.get_versions_for_folder(folder_name)
        if not versions:
            return JsonResponse({"error": f"Folder '{folder_name}' not found"}, status=404)
        
        return JsonResponse({
            "folder": folder_name,
            "versions": versions
        })
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)


@require_http_methods(["GET"])
def node_versions(request, node_id):
    """Get version history for a node instance."""
    try:
        node = NodeInstance.objects.get(pk=node_id)
        version_history = node.data.get("version_history", [])
        
        return JsonResponse({
            "node_id": node.id,
            "node_name": node.name,
            "current_version": len(version_history) + 1,
            "version_history": version_history
        })
    except NodeInstance.DoesNotExist:
        return JsonResponse({"error": "Node not found"}, status=404)
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)


@csrf_exempt
@require_http_methods(["POST"])
def node_version_restore(request, node_id):
    """Restore a specific version of a node instance."""
    try:
        node = NodeInstance.objects.get(pk=node_id)
        body = json.loads(request.body)
        version_number = body.get("version")
        
        if version_number is None:
            return JsonResponse({"error": "version is required"}, status=400)
        
        version_history = node.data.get("version_history", [])
        
        # Find the version to restore
        version_to_restore = None
        for v in version_history:
            if v.get("version") == version_number:
                version_to_restore = v
                break
        
        if version_to_restore is None:
            return JsonResponse({"error": f"Version {version_number} not found"}, status=404)
        
        # Save current data to history before restoring
        current_data = node.data.copy()
        if "version_history" in current_data:
            del current_data["version_history"]
        
        version_history.append({
            "version": len(version_history) + 1,
            "data": current_data,
            "timestamp": node.updated_at.isoformat() if hasattr(node, 'updated_at') else None,
            "restored_from": version_number
        })
        
        # Restore the version
        restored_data = version_to_restore["data"].copy()
        restored_data["version_history"] = version_history[-50:]  # Keep last 50
        
        node.data = restored_data
        node.save()
        
        folder_info = directory_manager.get_folder_for_node_type(node.node_type)
        folder_name_for_node = folder_info[0] if folder_info else None
        version_for_node = folder_info[1] if folder_info else None
        
        return JsonResponse({
            "id": node.id,
            "name": node.name,
            "node_type": node.node_type,
            "data": node.data,
            "folder": folder_name_for_node,
            "version": version_for_node,
            "restored_from_version": version_number,
            "created_at": node.created_at.isoformat(),
            "updated_at": node.updated_at.isoformat(),
        })
    except NodeInstance.DoesNotExist:
        return JsonResponse({"error": "Node not found"}, status=404)
    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON"}, status=400)
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)


@csrf_exempt
@require_http_methods(["POST"])
def folders_sync(request):
    """Folder-based sync operation."""
    try:
        # Clear cache to force rescan
        directory_manager.clear_cache()
        structure = directory_manager.get_folder_structure()
        
        return JsonResponse({
            "message": "Folder structure synced successfully",
            "folders": structure
        })
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)
