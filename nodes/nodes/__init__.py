"""
Node implementations.
All nodes are imported here and automatically registered.
"""
from .location_node import LocationNode
from .bank_node import BankNode
from ..registry import node_registry

# Register all nodes
node_registry.register(LocationNode)
node_registry.register(BankNode)

