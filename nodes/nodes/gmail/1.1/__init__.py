"""
Gmail nodes version 1.1
"""
from .gmail_send_node import GmailSendNodeV11
from .gmail_listener_node import GmailListenerNodeV11
from ....registry import node_registry

# Register Gmail nodes version 1.1
node_registry.register(GmailSendNodeV11)
node_registry.register(GmailListenerNodeV11)

