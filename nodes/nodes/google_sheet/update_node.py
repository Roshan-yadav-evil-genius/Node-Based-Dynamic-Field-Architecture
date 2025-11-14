"""
Google Sheet Update Node - Updates cells/rows in Google Sheets.
"""
from typing import Dict, Any, Optional
from ...base import BaseNode


class GoogleSheetUpdateNode(BaseNode):
    """
    Node for updating cells or rows in Google Sheets.
    """
    identifier = "google_sheet_update"
    display_name = "Update Google Sheet"
    description = "Updates cells or ranges in an existing Google Sheet with new values."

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
                    "name": "range",
                    "type": "text",
                    "label": "Cell Range",
                    "required": True,
                    "placeholder": "e.g., A1:B10 or Sheet1!A1"
                },
                {
                    "name": "values",
                    "type": "text",
                    "label": "Values (JSON)",
                    "required": True,
                    "placeholder": "JSON array of values"
                },
                {
                    "name": "value_input_option",
                    "type": "select",
                    "label": "Value Input Option",
                    "required": False,
                    "options": [
                        {"value": "RAW", "label": "RAW"},
                        {"value": "USER_ENTERED", "label": "USER_ENTERED"}
                    ]
                }
            ]
        }

    def get_dependent_options(self, field: str, values: Dict[str, Any]) -> Optional[Any]:
        return None

