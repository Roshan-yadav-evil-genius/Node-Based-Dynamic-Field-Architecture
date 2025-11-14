"""
Gmail nodes version 1.0
"""
from .gmail_send_node import GmailSendNodeV1
from .gmail_listener_node import GmailListenerNodeV1
from ....registry import node_registry

# Register Gmail nodes version 1.0
node_registry.register(GmailSendNodeV1)
node_registry.register(GmailListenerNodeV1)

