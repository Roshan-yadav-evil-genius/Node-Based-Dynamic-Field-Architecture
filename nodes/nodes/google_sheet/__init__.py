"""
Google Sheet node implementations.
All nodes are imported here and automatically registered.
"""
# Group icon for Google Sheet nodes (file path/URL)
GROUP_ICON = "https://th.bing.com/th/id/OIP.PL6LSTisxgvXx273WC-7VwHaHa?w=158&h=180&c=7&r=0&o=7&cb=ucfimg2&dpr=1.3&pid=1.7&rm=3&ucfimg=1"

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

