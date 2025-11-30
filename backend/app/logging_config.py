import logging


def setup_logging():
    """
    Configures logging to reduce verbosity from third-party libraries.
    """
    logging.basicConfig(level=logging.INFO)
    logging.getLogger("googlemaps").setLevel(logging.WARNING)
    logging.getLogger("urllib3").setLevel(logging.WARNING)
