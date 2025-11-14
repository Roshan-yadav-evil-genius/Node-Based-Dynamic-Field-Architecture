"""
Node implementations.
All nodes are imported here and automatically registered.
"""
from .location_node import LocationNode
from .bank_node import BankNode
from ..registry import node_registry

# Default icon for nodes (file path/URL)
# This serves as fallback when node and group icons are not defined
DEFAULT_ICON = "https://tse2.mm.bing.net/th/id/OIP.xbqq926DHNBjfjWwOpPgOAHaHa?cb=ucfimg2ucfimg=1&rs=1&pid=ImgDetMain&o=7&rm=3"

# Import Google Sheet nodes (they register themselves)
try:
    from . import google_sheet  # noqa
except ImportError:
    pass  # Google Sheet nodes may not exist yet

# Import Google Drive nodes (they register themselves)
try:
    from . import google_drive  # noqa
except ImportError:
    pass  # Google Drive nodes may not exist yet

# Import Gmail nodes (they register themselves)
try:
    from . import gmail  # noqa
except ImportError:
    pass  # Gmail nodes may not exist yet

# Register all nodes
node_registry.register(LocationNode)
node_registry.register(BankNode)

