"""
Node Registry - Singleton pattern to register and retrieve node classes.
"""
from typing import Dict, Type, Optional, List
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
        """
        return [
            {"type": node_type, "name": node_class.__name__}
            for node_type, node_class in self._nodes.items()
        ]

    def is_registered(self, node_type: str) -> bool:
        """Check if a node type is registered."""
        return node_type in self._nodes


# Global registry instance
node_registry = NodeRegistry()

