"""
Node Directory Manager - Handles filesystem operations and folder/version detection.
Follows single responsibility principle - only manages directory structure and node discovery.
"""
import re
import importlib
import inspect
from pathlib import Path
from typing import Dict, List, Optional, Tuple, Any
from .base import BaseNode
from .registry import node_registry


class NodeDirectoryManager:
    """
    Manages node directory structure, folder detection, and version management.
    Responsible for filesystem operations and discovering nodes from directory structure.
    """
    
    # Version pattern: matches folders like "1.0", "1.1", "2.0", etc.
    VERSION_PATTERN = re.compile(r'^\d+\.\d+$')
    
    def __init__(self, nodes_base_path: Optional[Path] = None):
        """
        Initialize the directory manager.
        
        Args:
            nodes_base_path: Base path to nodes directory. Defaults to nodes/nodes/
        """
        if nodes_base_path is None:
            # Get the path relative to this file
            current_file = Path(__file__).resolve()
            nodes_base_path = current_file.parent / "nodes"
        
        self.nodes_base_path = Path(nodes_base_path).resolve()
        self._cache: Optional[Dict[str, Any]] = None
    
    def is_version_folder(self, folder_name: str) -> bool:
        """
        Check if a folder name matches the version pattern.
        
        Args:
            folder_name: Name of the folder to check
            
        Returns:
            True if folder name matches version pattern (e.g., "1.0", "1.1")
        """
        return bool(self.VERSION_PATTERN.match(folder_name))
    
    def scan_directory(self) -> Dict[str, Any]:
        """
        Scan the nodes directory and discover all node files, folders, and versions.
        Caches the result for performance.
        
        Returns:
            Dictionary with folder structure, node mappings, and version information
        """
        if self._cache is not None:
            return self._cache
        
        structure = {
            "folders": {},
            "node_to_folder": {},  # Maps node_type -> (folder_name, version)
            "folder_to_nodes": {}   # Maps (folder_name, version) -> [node_types]
        }
        
        if not self.nodes_base_path.exists():
            self._cache = structure
            return structure
        
        # Scan all subdirectories in nodes_base_path
        for item in self.nodes_base_path.iterdir():
            if not item.is_dir() or item.name.startswith('_'):
                continue
            
            folder_name = item.name
            folder_info = self._scan_folder(item, folder_name)
            structure["folders"][folder_name] = folder_info
            
            # Update mappings
            for node_type, version in folder_info.get("nodes", {}).items():
                structure["node_to_folder"][node_type] = (folder_name, version)
                
                key = (folder_name, version)
                if key not in structure["folder_to_nodes"]:
                    structure["folder_to_nodes"][key] = []
                structure["folder_to_nodes"][key].append(node_type)
        
        self._cache = structure
        return structure
    
    def _scan_folder(self, folder_path: Path, folder_name: str) -> Dict[str, Any]:
        """
        Scan a single folder to detect version structure and discover nodes.
        
        Args:
            folder_path: Path to the folder to scan
            folder_name: Name of the folder
            
        Returns:
            Dictionary with version information and discovered nodes
        """
        folder_info = {
            "name": folder_name,
            "path": str(folder_path),
            "versions": [],
            "nodes": {}  # Maps node_type -> version
        }
        
        # Check for version subfolders
        version_folders = []
        python_files = []
        
        for item in folder_path.iterdir():
            if item.is_dir() and self.is_version_folder(item.name):
                version_folders.append((item.name, item))
            elif item.is_file() and item.suffix == '.py' and not item.name.startswith('_'):
                python_files.append(item)
        
        if version_folders:
            # Has version folders - scan each version
            for version, version_path in version_folders:
                folder_info["versions"].append(version)
                nodes = self._discover_nodes_in_path(version_path, folder_name, version)
                folder_info["nodes"].update(nodes)
        else:
            # No version folders - treat as version 0.1
            folder_info["versions"].append("0.1")
            nodes = self._discover_nodes_in_path(folder_path, folder_name, "0.1")
            folder_info["nodes"].update(nodes)
        
        return folder_info
    
    def _discover_nodes_in_path(self, path: Path, folder_name: str, version: str) -> Dict[str, str]:
        """
        Discover node classes in a given path.
        Uses both file scanning and registry matching.
        
        Args:
            path: Path to scan for node files
            folder_name: Name of the folder
            version: Version string for this path
            
        Returns:
            Dictionary mapping node_type -> version
        """
        nodes = {}
        
        try:
            # Get the nodes directory path (parent of nodes_base_path)
            nodes_dir = self.nodes_base_path.parent
            
            # First, try to discover by importing modules from the folder path
            for py_file in path.glob('*.py'):
                if py_file.name.startswith('_'):
                    continue
                
                # Build relative path from nodes directory
                try:
                    rel_path = py_file.relative_to(nodes_dir)
                    # Convert path to module path: nodes/nodes/google_sheet/create_node.py -> nodes.nodes.google_sheet.create_node
                    module_parts = list(rel_path.parts)
                    if module_parts[0] == 'nodes':
                        module_parts = module_parts[1:]  # Remove 'nodes' prefix
                    
                    # Remove .py extension and build module path
                    module_name = py_file.stem
                    if len(module_parts) > 1:
                        base_module = '.'.join(module_parts[:-1])
                        full_module_path = f"nodes.{base_module}.{module_name}"
                    else:
                        full_module_path = f"nodes.{module_name}"
                    
                    try:
                        # Import the module
                        module = importlib.import_module(full_module_path)
                        
                        # Find node classes
                        for name, obj in inspect.getmembers(module, inspect.isclass):
                            if (issubclass(obj, BaseNode) and 
                                obj != BaseNode and 
                                hasattr(obj, 'type') and 
                                obj.type):
                                nodes[obj.type] = version
                    except (ImportError, AttributeError, TypeError, ValueError) as e:
                        # Skip modules that can't be imported or don't have valid nodes
                        continue
                except ValueError:
                    # Path not relative to nodes_dir, skip
                    continue
            
            # Also match registered nodes by type prefix as fallback (e.g., "google_sheet_create" -> "google_sheet" folder)
            # This helps catch nodes that might not have been imported yet
            registered_types = node_registry.list_types()
            for node_type_info in registered_types:
                node_type = node_type_info.get('type', '')
                # Check if node type starts with folder name (e.g., "google_sheet_create" -> "google_sheet")
                # OR if it's a gmail node in google_sheet folder (special case)
                if (node_type.startswith(folder_name + '_') or 
                    node_type == folder_name or
                    (folder_name == 'google_sheet' and node_type.startswith('gmail_'))):
                    if node_type not in nodes:  # Don't overwrite if already found
                        nodes[node_type] = version
        
        except Exception as e:
            # If anything fails, return empty dict
            pass
        
        return nodes
    
    def get_folders(self) -> List[str]:
        """
        Get list of all group folder names.
        
        Returns:
            List of folder names
        """
        structure = self.scan_directory()
        return sorted(structure["folders"].keys())
    
    def get_versions_for_folder(self, folder_name: str) -> List[str]:
        """
        Get all version numbers for a specific folder.
        
        Args:
            folder_name: Name of the folder
            
        Returns:
            List of version strings (e.g., ["0.1", "1.0", "1.1"])
        """
        structure = self.scan_directory()
        folder_info = structure["folders"].get(folder_name)
        if folder_info:
            return sorted(folder_info.get("versions", []))
        return []
    
    def get_nodes_by_folder(self, folder_name: str, version: Optional[str] = None) -> List[str]:
        """
        Get all node types in a specific folder and optionally version.
        
        Args:
            folder_name: Name of the folder
            version: Optional version string. If None, returns nodes from all versions.
            
        Returns:
            List of node type strings
        """
        structure = self.scan_directory()
        
        if version:
            key = (folder_name, version)
            return structure["folder_to_nodes"].get(key, [])
        else:
            # Return all nodes from all versions in this folder
            nodes = []
            for (fname, v), node_list in structure["folder_to_nodes"].items():
                if fname == folder_name:
                    nodes.extend(node_list)
            return list(set(nodes))  # Remove duplicates
    
    def get_folder_for_node_type(self, node_type: str) -> Optional[Tuple[str, str]]:
        """
        Determine folder name and version for a given node type.
        
        Args:
            node_type: The node type string
            
        Returns:
            Tuple of (folder_name, version) or None if not found
        """
        structure = self.scan_directory()
        return structure["node_to_folder"].get(node_type)
    
    def get_node_instance(self, node_type: str, version: Optional[str] = None) -> Optional[BaseNode]:
        """
        Get instance of node class. Delegates to registry.
        Note: Registry doesn't currently support versioning, so version parameter
        is for future use.
        
        Args:
            node_type: The node type string
            version: Optional version (not currently used)
            
        Returns:
            Node instance or None
        """
        return node_registry.get(node_type)
    
    def get_folder_structure(self) -> Dict[str, Any]:
        """
        Get complete hierarchical folder structure with versions and node counts.
        
        Returns:
            Dictionary with folder structure information
        """
        structure = self.scan_directory()
        result = {}
        
        for folder_name, folder_info in structure["folders"].items():
            result[folder_name] = {
                "name": folder_name,
                "versions": folder_info["versions"],
                "node_count": len(folder_info["nodes"]),
                "nodes": list(folder_info["nodes"].keys())
            }
        
        return result
    
    def clear_cache(self):
        """Clear the cached directory structure."""
        self._cache = None


# Global manager instance
directory_manager = NodeDirectoryManager()

