"""
Google Drive List Files Node - Lists files in Google Drive.
"""
from typing import Dict, Any, Optional
from ...base import BaseNode


class GoogleDriveListFilesNode(BaseNode):
    """
    Node for listing files in Google Drive.
    """
    identifier = "google_drive_list_files"
    display_name = "List Files in Google Drive"
    description = "Lists files and folders in Google Drive with optional filtering by folder or search query."

    def schema(self) -> Dict[str, Any]:
        return {
            "fields": [
                {
                    "name": "folder_id",
                    "type": "text",
                    "label": "Folder ID",
                    "required": False,
                    "placeholder": "Optional: List files in specific folder"
                },
                {
                    "name": "query",
                    "type": "text",
                    "label": "Search Query",
                    "required": False,
                    "placeholder": "Optional: Search query (e.g., 'name contains \"report\"')"
                },
                {
                    "name": "max_results",
                    "type": "text",
                    "label": "Max Results",
                    "required": False,
                    "placeholder": "Maximum number of results (default: 100)"
                }
            ]
        }

    def get_dependent_options(self, field: str, values: Dict[str, Any]) -> Optional[Any]:
        return None

