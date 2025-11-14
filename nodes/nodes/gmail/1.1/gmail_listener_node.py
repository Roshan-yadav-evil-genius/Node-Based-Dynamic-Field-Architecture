"""
Gmail Listener Node v1.1 - Listens for incoming emails (Version 1.1 - Enhanced).
"""
from typing import Dict, Any, Optional
from ....base import BaseNode


class GmailListenerNodeV11(BaseNode):
    """
    Node for listening to incoming Gmail messages (Version 1.1 - Enhanced with filters).
    """
    identifier = "gmail_listener_v1_1"
    display_name = "Listen for Emails (Gmail)"
    description = "Monitors Gmail inbox for incoming emails (Version 1.1) with advanced filtering by read status, labels, and search queries."

    def schema(self) -> Dict[str, Any]:
        return {
            "fields": [
                {
                    "name": "query",
                    "type": "text",
                    "label": "Search Query",
                    "required": False,
                    "placeholder": "Gmail search query (e.g., 'from:example@gmail.com')"
                },
                {
                    "name": "label_ids",
                    "type": "text",
                    "label": "Label IDs",
                    "required": False,
                    "placeholder": "Comma-separated label IDs"
                },
                {
                    "name": "max_results",
                    "type": "text",
                    "label": "Max Results",
                    "required": False,
                    "placeholder": "Maximum number of results (default: 10)"
                },
                {
                    "name": "callback_url",
                    "type": "text",
                    "label": "Callback URL",
                    "required": True,
                    "placeholder": "URL to call when new email arrives"
                },
                {
                    "name": "filter_by_read",
                    "type": "select",
                    "label": "Filter by Read Status",
                    "required": False,
                    "options": [
                        {"value": "all", "label": "All"},
                        {"value": "unread", "label": "Unread Only"},
                        {"value": "read", "label": "Read Only"}
                    ]
                }
            ]
        }

    def get_dependent_options(self, field: str, values: Dict[str, Any]) -> Optional[Any]:
        return None

