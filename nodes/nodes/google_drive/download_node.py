"""
Google Drive Download Node - Downloads files from Google Drive.
"""
from typing import Dict, Any, Optional
from ...base import BaseNode


class GoogleDriveDownloadNode(BaseNode):
    """
    Node for downloading files from Google Drive.
    """
    identifier = "google_drive_download"
    display_name = "Download from Google Drive"
    description = "Downloads a file from Google Drive to a local path with optional format conversion."

    def schema(self) -> Dict[str, Any]:
        return {
            "fields": [
                {
                    "name": "file_id",
                    "type": "text",
                    "label": "File ID",
                    "required": True,
                    "placeholder": "Google Drive file ID"
                },
                {
                    "name": "download_path",
                    "type": "text",
                    "label": "Download Path",
                    "required": True,
                    "placeholder": "Local path to save the file"
                },
                {
                    "name": "export_format",
                    "type": "select",
                    "label": "Export Format",
                    "required": False,
                    "options": [
                        {"value": "native", "label": "Native Format"},
                        {"value": "pdf", "label": "PDF"},
                        {"value": "docx", "label": "DOCX"},
                        {"value": "xlsx", "label": "XLSX"}
                    ]
                }
            ]
        }

    def get_dependent_options(self, field: str, values: Dict[str, Any]) -> Optional[Any]:
        return None

