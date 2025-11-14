"""
Google Sheet Delete Node - Deletes rows/sheets in Google Sheets.
"""
from typing import Dict, Any, Optional
from ...base import BaseNode


class GoogleSheetDeleteNode(BaseNode):
    """
    Node for deleting rows or entire sheets in Google Sheets.
    """
    identifier = "google_sheet_delete"
    display_name = "Delete from Google Sheet"
    description = "Deletes specific rows or entire sheets from a Google Sheet based on the specified criteria."

    def schema(self) -> Dict[str, Any]:
        return {
            "fields": [
                {
                    "name": "sheet_id",
                    "type": "text",
                    "label": "Sheet ID",
                    "required": True,
                    "placeholder": "Enter Google Sheet ID"
                },
                {
                    "name": "delete_type",
                    "type": "select",
                    "label": "Delete Type",
                    "required": True,
                    "options": [
                        {"value": "rows", "label": "Delete Rows"},
                        {"value": "sheet", "label": "Delete Entire Sheet"}
                    ]
                },
                {
                    "name": "range",
                    "type": "text",
                    "label": "Row Range",
                    "required": False,
                    "dependsOn": ["delete_type"],
                    "placeholder": "e.g., 1:10 (only for row deletion)"
                }
            ]
        }

    def get_dependent_options(self, field: str, values: Dict[str, Any]) -> Optional[Any]:
        if field == "range":
            delete_type = values.get("delete_type")
            if delete_type != "rows":
                return None
            # Could return suggestions based on sheet structure
        return None

