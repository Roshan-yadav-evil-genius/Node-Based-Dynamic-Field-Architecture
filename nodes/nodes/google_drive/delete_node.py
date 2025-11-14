"""
Google Drive Delete Node - Deletes files from Google Drive.
"""
from typing import Dict, Any, Optional
from ...base import BaseNode


class GoogleDriveDeleteNode(BaseNode):
    """
    Node for deleting files from Google Drive.
    """
    identifier = "google_drive_delete"
    display_name = "Delete from Google Drive"
    description = "Deletes a file from Google Drive, with options to move to trash or permanently delete."

    def schema(self) -> Dict[str, Any]:
        return {
            "fields": [
                {
                    "name": "file_id",
                    "type": "text",
                    "label": "File ID",
                    "required": True,
                    "placeholder": "Google Drive file ID to delete"
                },
                {
                    "name": "permanent",
                    "type": "select",
                    "label": "Delete Type",
                    "required": True,
                    "options": [
                        {"value": "trash", "label": "Move to Trash"},
                        {"value": "permanent", "label": "Permanent Delete"}
                    ]
                }
            ]
        }

    def get_dependent_options(self, field: str, values: Dict[str, Any]) -> Optional[Any]:
        return None

