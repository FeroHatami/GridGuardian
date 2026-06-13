from fastapi import APIRouter

from engines.command_center.gridguardian_control_room_adapter import (
    GridGuardianControlRoomAdapter,
)

router = APIRouter(tags=["command-center"])
adapter = GridGuardianControlRoomAdapter()


@router.get("/command-center")
def command_center() -> dict:
    return adapter.get_command_center_state()

