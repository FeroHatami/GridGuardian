from utils.json_loader import load_json


class GridGuardianControlRoomAdapter:
    """Normalizes command-center state for the GridGuardian API."""

    def get_command_center_state(self) -> dict:
        data = load_json("command_center_mock.json")
        return {
            **data,
            "source": "gridguardian_mock_adapter",
            "adapter_status": "mock_fallback_ready",
        }

