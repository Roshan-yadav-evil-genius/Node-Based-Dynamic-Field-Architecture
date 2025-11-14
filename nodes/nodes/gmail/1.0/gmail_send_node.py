"""
Gmail Send Node v1.0 - Sends emails via Gmail (Version 1.0).
"""
from typing import Dict, Any, Optional
from ....base import BaseNode


class GmailSendNodeV1(BaseNode):
    """
    Node for sending emails via Gmail API (Version 1.0).
    """
    identifier = "gmail_send_v1"
    display_name = "Send Email (Gmail)"
    description = "Sends emails via Gmail API (Version 1.0) with basic features including recipients and CC."

    def schema(self) -> Dict[str, Any]:
        return {
            "fields": [
                {
                    "name": "to",
                    "type": "text",
                    "label": "To",
                    "required": True,
                    "placeholder": "Recipient email address"
                },
                {
                    "name": "subject",
                    "type": "text",
                    "label": "Subject",
                    "required": True,
                    "placeholder": "Email subject"
                },
                {
                    "name": "body",
                    "type": "text",
                    "label": "Body",
                    "required": True,
                    "placeholder": "Email body content"
                },
                {
                    "name": "cc",
                    "type": "text",
                    "label": "CC",
                    "required": False,
                    "placeholder": "CC email addresses (comma-separated)"
                }
            ]
        }

    def get_dependent_options(self, field: str, values: Dict[str, Any]) -> Optional[Any]:
        return None

