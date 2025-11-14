"""
Google Drive Upload Node - Uploads files to Google Drive.
"""
from typing import Dict, Any, Optional
from ...base import BaseNode


class GoogleDriveUploadNode(BaseNode):
    """
    Node for uploading files to Google Drive.
    """
    identifier = "google_drive_upload"
    display_name = "Upload to Google Drive"
    description = "Uploads a local file to Google Drive with optional folder placement and custom naming."
    icon = "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ5Wq8D9oJyZtbQzBPkm5e6YegJvzsL7HgJ8w&s"

    def schema(self) -> Dict[str, Any]:
        return {
            "fields": [
                {
                    "name": "file_path",
                    "type": "text",
                    "label": "File Path",
                    "required": True,
                    "placeholder": "Local file path to upload"
                },
                {
                    "name": "folder_id",
                    "type": "text",
                    "label": "Folder ID",
                    "required": False,
                    "placeholder": "Optional: Google Drive folder ID"
                },
                {
                    "name": "file_name",
                    "type": "text",
                    "label": "File Name",
                    "required": False,
                    "placeholder": "Optional: Custom file name in Drive"
                }
            ]
        }

    def get_dependent_options(self, field: str, values: Dict[str, Any]) -> Optional[Any]:
        return None

