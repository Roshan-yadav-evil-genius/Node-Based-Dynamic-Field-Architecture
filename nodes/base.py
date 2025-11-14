"""
Base Node class that all node types must inherit from.
"""
from abc import ABC, abstractmethod
from typing import Dict, Any, Optional, List


class BaseNode(ABC):
    """
    Abstract base class for all nodes.
    Each node must define:
    - type: unique identifier for the node type
    - schema(): returns the field schema with dependencies
    - get_dependent_options(): computes dependent field values
    """
    type: str = ""
    icon: Optional[str] = None  # Optional icon file path/URL for this node

    @abstractmethod
    def schema(self) -> Dict[str, Any]:
        """
        Returns the schema definition for this node.
        Schema should contain a 'fields' list with field definitions.
        Each field can have:
        - name: field identifier
        - type: field type (text, select, date, derived, etc.)
        - dependsOn: list of field names this field depends on (optional)
        - label: display label (optional)
        - required: whether field is required (optional)
        """
        pass

    def get_dependent_options(self, field: str, values: Dict[str, Any]) -> Optional[Any]:
        """
        Computes the value/options for a dependent field based on parent field values.
        
        Args:
            field: The name of the dependent field
            values: Dictionary of current field values (including parent dependencies)
            
        Returns:
            The computed value/options for the dependent field, or None if not ready
        """
        return None

