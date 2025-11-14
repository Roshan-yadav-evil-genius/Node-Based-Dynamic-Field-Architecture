"""
Google Sheet node implementations.
All nodes are imported here and automatically registered.
"""
from .create_node import GoogleSheetCreateNode
from .update_node import GoogleSheetUpdateNode
from .delete_node import GoogleSheetDeleteNode
from .gmail_send_node import GmailSendNode
from .gmail_listener_node import GmailListenerNode
from ...registry import node_registry

# Register all Google Sheet nodes
node_registry.register(GoogleSheetCreateNode)
node_registry.register(GoogleSheetUpdateNode)
node_registry.register(GoogleSheetDeleteNode)
node_registry.register(GmailSendNode)
node_registry.register(GmailListenerNode)

