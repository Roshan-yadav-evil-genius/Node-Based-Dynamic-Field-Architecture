"""
Google Drive Share Node - Shares files/folders in Google Drive.
"""
from typing import Dict, Any, Optional
from ...base import BaseNode


class GoogleDriveShareNode(BaseNode):
    """
    Node for sharing files/folders in Google Drive.
    """
    identifier = "google_drive_share"
    display_name = "Share Google Drive File"
    description = "Shares a Google Drive file or folder with specified users, setting permission levels and optional notifications."

    def schema(self) -> Dict[str, Any]:
        return {
            "fields": [
                {
                    "name": "file_id",
                    "type": "text",
                    "label": "File/Folder ID",
                    "required": True,
                    "placeholder": "Google Drive file or folder ID"
                },
                {
                    "name": "email",
                    "type": "text",
                    "label": "Email Address",
                    "required": True,
                    "placeholder": "Email address to share with"
                },
                {
                    "name": "role",
                    "type": "select",
                    "label": "Permission Role",
                    "required": True,
                    "options": [
                        {"value": "reader", "label": "Reader"},
                        {"value": "commenter", "label": "Commenter"},
                        {"value": "writer", "label": "Writer"},
                        {"value": "owner", "label": "Owner"}
                    ]
                },
                {
                    "name": "send_notification",
                    "type": "select",
                    "label": "Send Notification",
                    "required": False,
                    "options": [
                        {"value": "true", "label": "Yes"},
                        {"value": "false", "label": "No"}
                    ]
                }
            ]
        }

    def get_dependent_options(self, field: str, values: Dict[str, Any]) -> Optional[Any]:
        return None

