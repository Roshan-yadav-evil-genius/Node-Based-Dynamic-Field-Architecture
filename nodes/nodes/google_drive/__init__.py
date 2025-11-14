"""
Google Drive node implementations.
All nodes are imported here and automatically registered.
"""
# Group icon for Google Drive nodes (file path/URL)
GROUP_ICON = "https://th.bing.com/th/id/OIP.MJLWDu3W2s3Md15hk9cX0AHaFj?w=238&h=180&c=7&r=0&o=7&cb=ucfimg2&dpr=1.3&pid=1.7&rm=3&ucfimg=1"

from .upload_node import GoogleDriveUploadNode
from .download_node import GoogleDriveDownloadNode
from .list_files_node import GoogleDriveListFilesNode
from .delete_node import GoogleDriveDeleteNode
from .share_node import GoogleDriveShareNode
from ...registry import node_registry

# Register all Google Drive nodes
node_registry.register(GoogleDriveUploadNode)
node_registry.register(GoogleDriveDownloadNode)
node_registry.register(GoogleDriveListFilesNode)
node_registry.register(GoogleDriveDeleteNode)
node_registry.register(GoogleDriveShareNode)

