"""
Google Sheet Create Node - Creates new Google Sheets.
"""
from typing import Dict, Any, Optional
from ...base import BaseNode


class GoogleSheetCreateNode(BaseNode):
    """
    Node for creating new Google Sheets.
    """
    identifier = "google_sheet_create"
    display_name = "Create Google Sheet"
    description = "Creates a new Google Sheet with optional column headers and folder placement."

    def schema(self) -> Dict[str, Any]:
        return {
            "fields": [
                {
                    "name": "sheet_name",
                    "type": "text",
                    "label": "Sheet Name",
                    "required": True,
                    "placeholder": "Enter sheet name"
                },
                {
                    "name": "folder_id",
                    "type": "text",
                    "label": "Folder ID",
                    "required": False,
                    "placeholder": "Optional: Google Drive folder ID"
                },
                {
                    "name": "columns",
                    "type": "text",
                    "label": "Column Headers",
                    "required": False,
                    "placeholder": "Comma-separated column names"
                }
            ]
        }

    def get_dependent_options(self, field: str, values: Dict[str, Any]) -> Optional[Any]:
        return None

