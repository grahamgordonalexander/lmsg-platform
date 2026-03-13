"""
WebSocket connection manager — tracks active connections per city.
When a bid is posted, it broadcasts the bid payload to all guides
listening on that city channel.
"""
import json
from typing import Dict, List
from fastapi import WebSocket


class ConnectionManager:
    def __init__(self):
        # city -> list of active WebSocket connections
        self.active_connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, city: str):
        await websocket.accept()
        if city not in self.active_connections:
            self.active_connections[city] = []
        self.active_connections[city].append(websocket)

    def disconnect(self, websocket: WebSocket, city: str):
        if city in self.active_connections:
            self.active_connections[city].remove(websocket)
            if not self.active_connections[city]:
                del self.active_connections[city]

    async def broadcast_to_city(self, city: str, data: dict):
        """Send JSON payload to every guide connected to this city channel."""
        connections = self.active_connections.get(city, [])
        dead = []
        for connection in connections:
            try:
                await connection.send_text(json.dumps(data))
            except Exception:
                dead.append(connection)
        for d in dead:
            self.disconnect(d, city)

    def connection_count(self, city: str) -> int:
        return len(self.active_connections.get(city, []))


manager = ConnectionManager()
