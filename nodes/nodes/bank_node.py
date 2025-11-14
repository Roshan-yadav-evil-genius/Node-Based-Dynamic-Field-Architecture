"""
Bank Node - demonstrates multi-field dependency.
AccountNumber + IFSC + Expiry → BankInfo
"""
from typing import Dict, Any, Optional
from ..base import BaseNode


class BankNode(BaseNode):
    """
    Bank verification node with multi-field dependency.
    BankInfo depends on AccountNumber, IFSC, and Expiry.
    """
    identifier = "bankVerification"
    display_name = "Bank Verification"
    description = "Verifies bank account information using account number, IFSC code, and expiry date with multi-field dependency."

    def schema(self) -> Dict[str, Any]:
        return {
            "fields": [
                {
                    "name": "accountNumber",
                    "type": "text",
                    "label": "Account Number",
                    "required": True,
                    "placeholder": "Enter account number"
                },
                {
                    "name": "ifsc",
                    "type": "text",
                    "label": "IFSC Code",
                    "required": True,
                    "placeholder": "Enter IFSC code"
                },
                {
                    "name": "expiry",
                    "type": "date",
                    "label": "Expiry Date",
                    "required": True
                },
                {
                    "name": "bankInfo",
                    "type": "derived",
                    "label": "Bank Information",
                    "dependsOn": ["accountNumber", "ifsc", "expiry"]
                }
            ]
        }

    def get_dependent_options(self, field: str, values: Dict[str, Any]) -> Optional[Any]:
        if field != "bankInfo":
            return None

        account_number = values.get("accountNumber")
        ifsc = values.get("ifsc")
        expiry = values.get("expiry")

        # Check if all dependencies are filled
        if not all([account_number, ifsc, expiry]):
            return None

        # Mock bank lookup - in real scenario, this would call an API
        return self.lookup_bank_info(account_number, ifsc, expiry)

    def lookup_bank_info(self, account_number: str, ifsc: str, expiry: str) -> Dict[str, Any]:
        """
        Mock bank information lookup.
        In a real scenario, this would call a bank verification API.
        """
        # Mock data based on IFSC code
        bank_names = {
            "HDFC": "HDFC Bank",
            "ICIC": "ICICI Bank",
            "SBIN": "State Bank of India",
            "AXIS": "Axis Bank",
        }

        bank_code = ifsc[:4].upper()
        bank_name = bank_names.get(bank_code, "Unknown Bank")

        return {
            "bankName": bank_name,
            "branch": f"Branch {ifsc[-3:]}",
            "accountType": "Savings" if len(account_number) % 2 == 0 else "Current",
            "status": "Active",
            "verified": True,
            "message": f"Account verified for {bank_name}"
        }

