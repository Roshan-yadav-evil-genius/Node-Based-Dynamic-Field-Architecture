"""
Gmail Listener Node v1.0 - Listens for incoming emails (Version 1.0).
"""
from typing import Dict, Any, Optional
from ....base import BaseNode


class GmailListenerNodeV1(BaseNode):
    """
    Node for listening to incoming Gmail messages (Version 1.0).
    """
    identifier = "gmail_listener_v1"
    display_name = "Listen for Emails (Gmail)"
    description = "Monitors Gmail inbox for incoming emails (Version 1.0) with basic search query support."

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

