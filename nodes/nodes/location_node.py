"""
Location Node - demonstrates single-field dependency.
Country → State dependency.
"""
from typing import Dict, Any, Optional
from ..base import BaseNode


class LocationNode(BaseNode):
    """
    Location node with country and state fields.
    State depends on country selection.
    """
    identifier = "location"
    display_name = "Location"
    description = "Selects location with country and state fields, where state options depend on the selected country."

    # Mock data for demonstration
    COUNTRY_STATES = {
        "USA": ["California", "New York", "Texas", "Florida", "Illinois"],
        "India": ["Maharashtra", "Karnataka", "Tamil Nadu", "Delhi", "Gujarat"],
        "UK": ["England", "Scotland", "Wales", "Northern Ireland"],
        "Canada": ["Ontario", "Quebec", "British Columbia", "Alberta"],
    }

    def schema(self) -> Dict[str, Any]:
        return {
            "fields": [
                {
                    "name": "country",
                    "type": "select",
                    "label": "Country",
                    "required": True,
                    "options": [
                        {"value": "USA", "label": "United States"},
                        {"value": "India", "label": "India"},
                        {"value": "UK", "label": "United Kingdom"},
                        {"value": "Canada", "label": "Canada"},
                    ]
                },
                {
                    "name": "state",
                    "type": "select",
                    "label": "State/Province",
                    "required": True,
                    "dependsOn": ["country"]
                }
            ]
        }

    def get_dependent_options(self, field: str, values: Dict[str, Any]) -> Optional[Any]:
        if field != "state":
            return None

        country = values.get("country")
        if not country:
            return None

        states = self.COUNTRY_STATES.get(country, [])
        return [
            {"value": state, "label": state}
            for state in states
        ]

