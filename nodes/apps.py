from django.apps import AppConfig


class NodesConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'nodes'

    def ready(self):
        """
        Called when Django starts. Validate that all node identifiers are unique.
        """
        # Import here to avoid circular imports
        from .registry import node_registry
        
        # Validate that all registered nodes have unique identifiers
        try:
            node_registry.validate_unique_identifiers()
        except ValueError as e:
            # Log the error and raise it to prevent startup with duplicate identifiers
            import logging
            logger = logging.getLogger(__name__)
            logger.error(f"Node identifier validation failed: {e}")
            raise
