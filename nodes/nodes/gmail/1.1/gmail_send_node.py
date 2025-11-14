"""
Gmail Send Node v1.1 - Sends emails via Gmail (Version 1.1 - Enhanced).
"""
from typing import Dict, Any, Optional
from ....base import BaseNode


class GmailSendNodeV11(BaseNode):
    """
    Node for sending emails via Gmail API (Version 1.1 - Enhanced with attachments).
    """
    identifier = "gmail_send_v1_1"
    display_name = "Send Email (Gmail)"
    description = "Sends emails via Gmail API (Version 1.1) with enhanced features including attachments, CC, and BCC."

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
                },
                {
                    "name": "attachments",
                    "type": "text",
                    "label": "Attachments",
                    "required": False,
                    "placeholder": "Comma-separated file paths"
                }
            ]
        }

    def get_dependent_options(self, field: str, values: Dict[str, Any]) -> Optional[Any]:
        return None

