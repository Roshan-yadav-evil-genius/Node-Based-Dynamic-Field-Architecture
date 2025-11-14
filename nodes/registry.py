"""
Node Registry - Singleton pattern to register and retrieve node classes.
"""
from typing import Dict, Type, Optional, List, Any
import importlib
from .base import BaseNode


class NodeRegistry:
    """
    Central registry for all node types.
    Nodes register themselves here and can be retrieved by identifier.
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
        The node class must have an 'identifier' attribute.
        Raises ValueError if identifier is missing or already exists.
        """
        if not hasattr(node_class, 'identifier') or not node_class.identifier:
            raise ValueError(f"Node class {node_class.__name__} must have an 'identifier' attribute")
        
        identifier = node_class.identifier
        
        # Validate uniqueness
        if identifier in self._nodes:
            existing_class = self._nodes[identifier]
            raise ValueError(
                f"Duplicate identifier '{identifier}' found. "
                f"Both {node_class.__name__} and {existing_class.__name__} use the same identifier."
            )
        
        self._nodes[identifier] = node_class

    def get(self, identifier: str) -> Optional[BaseNode]:
        """
        Get an instance of a node by identifier.
        Returns None if node identifier is not registered.
        """
        node_class = self._nodes.get(identifier)
        if node_class:
            return node_class()
        return None

    def list_types(self) -> List[Dict[str, Any]]:
        """
        List all registered node types.
        Returns a list of dicts with 'identifier', 'name', and optionally 'description' keys.
        Uses display_name if defined, otherwise falls back to class name.
        """
        result = []
        for identifier, node_class in self._nodes.items():
            # Use display_name if defined, otherwise fall back to class name
            if hasattr(node_class, 'display_name') and node_class.display_name:
                name = node_class.display_name
            else:
                name = node_class.__name__
            
            node_dict = {
                "identifier": identifier,
                "name": name
            }
            
            # Include description if available
            if hasattr(node_class, 'description') and node_class.description:
                node_dict["description"] = node_class.description
            
            result.append(node_dict)
        return result

    def is_registered(self, identifier: str) -> bool:
        """Check if a node identifier is registered."""
        return identifier in self._nodes

    def get_icon(self, identifier: str) -> Optional[str]:
        """
        Resolve icon for a node identifier using hierarchy:
        1. Node class icon attribute
        2. Group GROUP_ICON from group's __init__.py
        3. Default DEFAULT_ICON from nodes/nodes/__init__.py
        4. None
        
        Args:
            identifier: The node identifier string
            
        Returns:
            Icon file path/URL or None
        """
        # Get node class
        node_class = self._nodes.get(identifier)
        if not node_class:
            return None
        
        # 1. Check node class icon attribute
        if hasattr(node_class, 'icon') and node_class.icon:
            return node_class.icon
        
        # 2. Try to get group icon
        # Import directory_manager here to avoid circular imports
        from .directory_manager import directory_manager
        
        folder_info = directory_manager.get_folder_for_node_type(identifier)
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

    def validate_unique_identifiers(self) -> None:
        """
        Validate that all registered nodes have unique identifiers.
        Raises ValueError if duplicates are found.
        This should be called after all nodes are registered.
        """
        identifier_to_classes: Dict[str, List[str]] = {}
        
        for identifier, node_class in self._nodes.items():
            if identifier not in identifier_to_classes:
                identifier_to_classes[identifier] = []
            identifier_to_classes[identifier].append(node_class.__name__)
        
        duplicates = {
            identifier: classes 
            for identifier, classes in identifier_to_classes.items() 
            if len(classes) > 1
        }
        
        if duplicates:
            error_messages = []
            for identifier, classes in duplicates.items():
                error_messages.append(
                    f"Identifier '{identifier}' is used by multiple classes: {', '.join(classes)}"
                )
            raise ValueError(
                f"Duplicate node identifiers found:\n" + "\n".join(error_messages)
            )


# Global registry instance
node_registry = NodeRegistry()

