"""
Google Drive node implementations.
All nodes are imported here and automatically registered.
"""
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

