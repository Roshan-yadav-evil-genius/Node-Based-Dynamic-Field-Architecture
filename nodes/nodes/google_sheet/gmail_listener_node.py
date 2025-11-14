"""
Gmail Listener Node - Listens for incoming emails.
"""
from typing import Dict, Any, Optional
from ...base import BaseNode


class GmailListenerNode(BaseNode):
    """
    Node for listening to incoming Gmail messages.
    """
    identifier = "gmail_listener"
    display_name = "Listen for Emails (Gmail)"
    description = "Monitors Gmail inbox for incoming emails matching search criteria and triggers callbacks."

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
                }
            ]
        }

    def get_dependent_options(self, field: str, values: Dict[str, Any]) -> Optional[Any]:
        return None

