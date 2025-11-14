"""
Node Registry - Singleton pattern to register and retrieve node classes.
"""
from typing import Dict, Type, Optional, List
import importlib
from .base import BaseNode


class NodeRegistry:
    """
    Central registry for all node types.
    Nodes register themselves here and can be retrieved by type.
    """
    _instance: Optional['NodeRegistry'] = None
    _nodes: Dict[str, Type[BaseNode]] = {}

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

    def register(self, node_class: Type[BaseNode]):
        """
        Register a node class.
        The node class must have a 'type' attribute.
        """
        if not hasattr(node_class, 'type') or not node_class.type:
            raise ValueError(f"Node class {node_class.__name__} must have a 'type' attribute")
        
        self._nodes[node_class.type] = node_class

    def get(self, node_type: str) -> Optional[BaseNode]:
        """
        Get an instance of a node by type.
        Returns None if node type is not registered.
        """
        node_class = self._nodes.get(node_type)
        if node_class:
            return node_class()
        return None

    def list_types(self) -> List[Dict[str, str]]:
        """
        List all registered node types.
        Returns a list of dicts with 'type' and 'name' keys.
        Uses display_name if defined, otherwise falls back to class name.
        """
        result = []
        for node_type, node_class in self._nodes.items():
            # Use display_name if defined, otherwise fall back to class name
            if hasattr(node_class, 'display_name') and node_class.display_name:
                name = node_class.display_name
            else:
                name = node_class.__name__
            result.append({"type": node_type, "name": name})
        return result

    def is_registered(self, node_type: str) -> bool:
        """Check if a node type is registered."""
        return node_type in self._nodes

    def get_icon(self, node_type: str) -> Optional[str]:
        """
        Resolve icon for a node type using hierarchy:
        1. Node class icon attribute
        2. Group GROUP_ICON from group's __init__.py
        3. Default DEFAULT_ICON from nodes/nodes/__init__.py
        4. None
        
        Args:
            node_type: The node type string
            
        Returns:
            Icon file path/URL or None
        """
        # Get node class
        node_class = self._nodes.get(node_type)
        if not node_class:
            return None
        
        # 1. Check node class icon attribute
        if hasattr(node_class, 'icon') and node_class.icon:
            return node_class.icon
        
        # 2. Try to get group icon
        # Import directory_manager here to avoid circular imports
        from .directory_manager import directory_manager
        
        folder_info = directory_manager.get_folder_for_node_type(node_type)
        if folder_info:
            folder_name = folder_info[0]
            try:
                # Try to import the group's __init__.py module
                module_name = f"nodes.nodes.{folder_name}"
                group_module = importlib.import_module(module_name)
                # Check if GROUP_ICON exists and has a non-empty value
                if hasattr(group_module, 'GROUP_ICON'):
                    group_icon = getattr(group_module, 'GROUP_ICON', None)
                    if group_icon and str(group_icon).strip():
                        return group_icon
            except (ImportError, AttributeError):
                pass
        
        # 3. Fall back to default icon
        try:
            from nodes.nodes import DEFAULT_ICON
            if DEFAULT_ICON:
                return DEFAULT_ICON
        except (ImportError, AttributeError):
            pass
        
        # 4. Return None if all fail
        return None


# Global registry instance
node_registry = NodeRegistry()

