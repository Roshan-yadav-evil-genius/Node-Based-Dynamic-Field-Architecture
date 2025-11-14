"""
Gmail Send Node - Sends emails via Gmail.
"""
from typing import Dict, Any, Optional
from ...base import BaseNode


class GmailSendNode(BaseNode):
    """
    Node for sending emails via Gmail API.
    """
    identifier = "gmail_send"
    display_name = "Send Email (Gmail)"
    description = "Sends emails via Gmail API with support for recipients, CC, and BCC."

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
                },
                {
                    "name": "bcc",
                    "type": "text",
                    "label": "BCC",
                    "required": False,
                    "placeholder": "BCC email addresses (comma-separated)"
                }
            ]
        }

    def get_dependent_options(self, field: str, values: Dict[str, Any]) -> Optional[Any]:
        return None

