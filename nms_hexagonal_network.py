"""Hexagonal cellular-network demonstration for a Network Management Systems lab.

The model builds one hexagonal cell, places a base-station antenna at its
centre, connects six subscriber nodes to it, and records every packet movement
in both a network-wide event log and a per-device recording table.

Run a terminal demonstration:
    python nms_hexagonal_network.py

Run the interactive web demonstration (standard library only):
    python nms_hexagonal_network.py --web --host 0.0.0.0 --port 8000
"""

from __future__ import annotations

import argparse
import json
import math
import threading
import webbrowser
from dataclasses import asdict, dataclass, field
from datetime import datetime, timezone
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import urlparse


@dataclass(frozen=True)
class Point:
    """A two-dimensional point used by the topology visualisation."""

    x: float
    y: float


@dataclass
class RecordingEntry:
    """One auditable event written by a network device."""

    sequence: int
    time: str
    packet_id: str
    recorded_by: str
    event: str
    from_device: str
    to_device: str
    status: str
    detail: str

    def to_dict(self) -> dict[str, Any]:
        data = asdict(self)
        # The API uses camelCase where the browser reads a compound field.
        data["movement"] = f"{self.from_device} → {self.to_device}"
        return data


@dataclass
class Device:
    """A base station or subscriber node in the cell."""

    device_id: str
    label: str
    kind: str
    position: Point
    active: bool = True
    recording_table: list[RecordingEntry] = field(default_factory=list)

    def public_dict(self) -> dict[str, Any]:
        return {
            "id": self.device_id,
            "label": self.label,
            "kind": self.kind,
            "x": self.position.x,
            "y": self.position.y,
            "active": self.active,
            "records": len(self.recording_table),
        }


@dataclass
class Packet:
    """Information travelling along a route inside the cell."""

    packet_id: str
    source: str
    destination: str
    payload: str
    route: list[str]
    position: int = 0
    status: str = "Queued"

    @property
    def current_device(self) -> str:
        return self.route[self.position]

    @property
    def next_device(self) -> str | None:
        if self.position + 1 >= len(self.route):
            return None
        return self.route[self.position + 1]

    @property
    def complete(self) -> bool:
        return self.position == len(self.route) - 1

    def public_dict(self) -> dict[str, Any]:
        return {
            "id": self.packet_id,
            "source": self.source,
            "destination": self.destination,
            "payload": self.payload,
            "route": self.route,
            "position": self.position,
            "currentDevice": self.current_device,
            "nextDevice": self.next_device,
            "status": self.status,
            "complete": self.complete,
        }


class HexagonalNetwork:
    """A star-connected cellular network bounded by a regular hexagon.

    Subscriber-to-subscriber traffic is routed through the antenna, producing
    two physical hops: source -> antenna and antenna -> destination. Each hop
    writes a TX entry at the sender and an RX/DELIVER entry at the receiver.
    """

    ANTENNA_ID = "BS-01"
    CENTRE = Point(380.0, 286.0)
    CELL_RADIUS = 232.0

    def __init__(self, node_count: int = 6) -> None:
        if not 3 <= node_count <= 8:
            raise ValueError("node_count must be between 3 and 8")
        self.node_count = node_count
        self.devices: dict[str, Device] = {}
        self.entries: list[RecordingEntry] = []
        self.packet: Packet | None = None
        self.last_hop: tuple[str, str] | None = None
        self.packet_count = 0
        self.delivered_count = 0
        self.hop_count = 0
        self._entry_sequence = 0
        self._build_topology()

    @property
    def vertices(self) -> list[Point]:
        """Return the six vertices of the regular cell boundary."""
        return [
            Point(
                self.CENTRE.x + self.CELL_RADIUS * math.cos(math.radians(-90 + i * 60)),
                self.CENTRE.y + self.CELL_RADIUS * math.sin(math.radians(-90 + i * 60)),
            )
            for i in range(6)
        ]

    @property
    def subscriber_ids(self) -> list[str]:
        return [device_id for device_id, item in self.devices.items() if item.kind == "node"]

    @property
    def connections(self) -> list[tuple[str, str]]:
        """The antenna is the point of connection for every subscriber."""
        return [(node_id, self.ANTENNA_ID) for node_id in self.subscriber_ids]

    def _build_topology(self) -> None:
        self.devices[self.ANTENNA_ID] = Device(
            self.ANTENNA_ID,
            "Central antenna",
            "antenna",
            self.CENTRE,
        )

        # The nodes sit well within the cell boundary and around the antenna.
        ring_radius = self.CELL_RADIUS * 0.67
        for index in range(self.node_count):
            angle = math.radians(-90 + index * (360 / self.node_count))
            node_id = f"N-{index + 1:02d}"
            self.devices[node_id] = Device(
                node_id,
                f"Node {index + 1}",
                "node",
                Point(
                    self.CENTRE.x + ring_radius * math.cos(angle),
                    self.CENTRE.y + ring_radius * math.sin(angle),
                ),
            )

    def start_transmission(self, source: str, destination: str, payload: str) -> Packet:
        """Queue information at a source node and calculate its antenna route."""
        self._validate_subscriber(source)
        self._validate_subscriber(destination)
        if source == destination:
            raise ValueError("Source and destination must be different nodes")
        if self.packet is not None and not self.packet.complete:
            raise ValueError("Finish or reset the current transmission first")

        clean_payload = " ".join(payload.strip().split())
        if not clean_payload:
            raise ValueError("Information payload cannot be empty")
        if len(clean_payload) > 120:
            raise ValueError("Information payload cannot exceed 120 characters")

        self.packet_count += 1
        self.packet = Packet(
            packet_id=f"PKT-{self.packet_count:03d}",
            source=source,
            destination=destination,
            payload=clean_payload,
            route=[source, self.ANTENNA_ID, destination],
        )
        self.last_hop = None
        self._record(
            packet=self.packet,
            recorder=source,
            event="QUEUED",
            from_device="—",
            to_device=source,
            status="Ready",
            detail="Packet created; route selected through BS-01",
        )
        return self.packet

    def move_information(self) -> tuple[str, str]:
        """Advance one hop and update the recording tables at both endpoints."""
        if self.packet is None:
            raise ValueError("Start a transmission before moving information")
        if self.packet.complete:
            raise ValueError("The current packet has already been delivered")

        sender = self.packet.current_device
        receiver = self.packet.next_device
        assert receiver is not None  # guarded by complete above

        final_hop = receiver == self.packet.destination
        self.packet.status = "Delivered" if final_hop else "In transit"

        self._record(
            packet=self.packet,
            recorder=sender,
            event="TX",
            from_device=sender,
            to_device=receiver,
            status="Forwarded" if not final_hop else "Sent",
            detail=f"Frame transmitted to {receiver}",
        )
        self._record(
            packet=self.packet,
            recorder=receiver,
            event="DELIVER" if final_hop else "RX",
            from_device=sender,
            to_device=receiver,
            status=self.packet.status,
            detail=(
                "Payload accepted by destination"
                if final_hop
                else f"Base station received frame; next hop is {self.packet.destination}"
            ),
        )

        self.packet.position += 1
        self.hop_count += 1
        self.last_hop = (sender, receiver)
        if self.packet.complete:
            self.delivered_count += 1
        return self.last_hop

    def run_to_completion(self) -> Packet:
        """Move all remaining hops, preserving every individual log entry."""
        if self.packet is None:
            raise ValueError("Start a transmission before running it")
        while not self.packet.complete:
            self.move_information()
        return self.packet

    def reset(self) -> None:
        """Clear traffic and recording tables while retaining the topology."""
        node_count = self.node_count
        self.__init__(node_count=node_count)

    def _validate_subscriber(self, device_id: str) -> None:
        device = self.devices.get(device_id)
        if device is None or device.kind != "node":
            raise ValueError(f"Unknown subscriber node: {device_id}")
        if not device.active:
            raise ValueError(f"Subscriber node is inactive: {device_id}")

    def _record(
        self,
        *,
        packet: Packet,
        recorder: str,
        event: str,
        from_device: str,
        to_device: str,
        status: str,
        detail: str,
    ) -> RecordingEntry:
        self._entry_sequence += 1
        entry = RecordingEntry(
            sequence=self._entry_sequence,
            time=datetime.now(timezone.utc).strftime("%H:%M:%S"),
            packet_id=packet.packet_id,
            recorded_by=recorder,
            event=event,
            from_device=from_device,
            to_device=to_device,
            status=status,
            detail=detail,
        )
        self.entries.append(entry)
        self.devices[recorder].recording_table.append(entry)
        return entry

    def state(self) -> dict[str, Any]:
        delivery_rate = round((self.delivered_count / self.packet_count) * 100) if self.packet_count else 0
        return {
            "cell": {
                "centre": asdict(self.CENTRE),
                "radius": self.CELL_RADIUS,
                "vertices": [asdict(point) for point in self.vertices],
            },
            "devices": [device.public_dict() for device in self.devices.values()],
            "subscribers": self.subscriber_ids,
            "connections": [list(item) for item in self.connections],
            "packet": self.packet.public_dict() if self.packet else None,
            "lastHop": list(self.last_hop) if self.last_hop else None,
            "entries": [entry.to_dict() for entry in self.entries],
            "tables": {
                device_id: [entry.to_dict() for entry in device.recording_table]
                for device_id, device in self.devices.items()
            },
            "stats": {
                "packets": self.packet_count,
                "delivered": self.delivered_count,
                "deliveryRate": delivery_rate,
                "hops": self.hop_count,
                "records": len(self.entries),
                "activeNodes": len(self.subscriber_ids),
            },
        }


class NMSRequestHandler(BaseHTTPRequestHandler):
    """Tiny JSON/static-file server for the interactive lab visualisation."""

    network = HexagonalNetwork()
    lock = threading.Lock()
    static_root = Path(__file__).resolve().parent / "nms_web"
    static_types = {
        ".html": "text/html; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".js": "application/javascript; charset=utf-8",
        ".svg": "image/svg+xml",
    }

    def do_GET(self) -> None:  # noqa: N802 - required by BaseHTTPRequestHandler
        path = urlparse(self.path).path
        if path == "/api/state":
            with self.lock:
                self._send_json(self.network.state())
            return
        if path == "/health":
            self._send_json({"status": "healthy", "service": "HexaCell NMS Lab"})
            return
        self._serve_static("index.html" if path == "/" else path.lstrip("/"))

    def do_POST(self) -> None:  # noqa: N802 - required by BaseHTTPRequestHandler
        path = urlparse(self.path).path
        try:
            body = self._read_json()
            with self.lock:
                if path == "/api/start":
                    self.network.start_transmission(
                        str(body.get("source", "")),
                        str(body.get("destination", "")),
                        str(body.get("payload", "")),
                    )
                elif path == "/api/step":
                    self.network.move_information()
                elif path == "/api/run":
                    self.network.run_to_completion()
                elif path == "/api/reset":
                    self.network.reset()
                else:
                    self._send_json({"error": "Endpoint not found"}, HTTPStatus.NOT_FOUND)
                    return
                self._send_json(self.network.state())
        except (ValueError, json.JSONDecodeError) as exc:
            self._send_json({"error": str(exc)}, HTTPStatus.BAD_REQUEST)
        except Exception:
            self._send_json({"error": "Unexpected server error"}, HTTPStatus.INTERNAL_SERVER_ERROR)

    def _read_json(self) -> dict[str, Any]:
        raw_length = self.headers.get("Content-Length", "0")
        try:
            length = int(raw_length)
        except ValueError as exc:
            raise ValueError("Invalid Content-Length header") from exc
        if length > 16_384:
            raise ValueError("Request body is too large")
        if length == 0:
            return {}
        data = json.loads(self.rfile.read(length).decode("utf-8"))
        if not isinstance(data, dict):
            raise ValueError("JSON request must be an object")
        return data

    def _serve_static(self, relative_path: str) -> None:
        requested = (self.static_root / relative_path).resolve()
        if self.static_root.resolve() not in requested.parents or not requested.is_file():
            self._send_json({"error": "File not found"}, HTTPStatus.NOT_FOUND)
            return
        content_type = self.static_types.get(requested.suffix, "application/octet-stream")
        content = requested.read_bytes()
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        self.wfile.write(content)

    def _send_json(self, payload: dict[str, Any], status: HTTPStatus = HTTPStatus.OK) -> None:
        content = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(content)

    def log_message(self, message_format: str, *args: object) -> None:
        # Keep API traffic quiet; the startup line tells the user where to browse.
        return


def print_cli_demonstration() -> None:
    """Run and print the complete A/B/C process without a browser."""
    network = HexagonalNetwork()

    print("\nHEXAGONAL CELLULAR NETWORK — NMS DEMONSTRATION")
    print("=" * 56)
    print("A. Hexagon vertices:")
    for index, point in enumerate(network.vertices, start=1):
        print(f"   V{index}: ({point.x:6.1f}, {point.y:6.1f})")

    antenna = network.devices[network.ANTENNA_ID]
    print(f"\nB. Antenna {antenna.device_id} is at cell centre " f"({antenna.position.x:.1f}, {antenna.position.y:.1f}).")
    print("   Connections:", ", ".join(f"{node}--{network.ANTENNA_ID}" for node in network.subscriber_ids))

    print("\nC. Sending 'NMS status update' from N-01 to N-04")
    packet = network.start_transmission("N-01", "N-04", "NMS status update")
    print("   Selected route:", " -> ".join(packet.route))
    while not packet.complete:
        sender, receiver = network.move_information()
        print(f"   Movement {network.hop_count}: {sender} -> {receiver}")

    print("\nNETWORK RECORDING TABLE")
    print(f"{'SEQ':<5}{'TIME':<11}{'PACKET':<10}{'DEVICE':<9}{'EVENT':<10}{'MOVEMENT':<18}{'STATUS'}")
    print("-" * 82)
    for entry in network.entries:
        movement = f"{entry.from_device}->{entry.to_device}"
        print(
            f"{entry.sequence:<5}{entry.time:<11}{entry.packet_id:<10}"
            f"{entry.recorded_by:<9}{entry.event:<10}{movement:<18}{entry.status}"
        )

    print("\nPer-device entry counts:")
    for device in network.devices.values():
        print(f"   {device.device_id:<5}: {len(device.recording_table)} record(s)")
    print("\nResult: packet delivered; both endpoints of every hop updated their tables.\n")


def serve(host: str, port: int, open_browser: bool = False) -> None:
    server = ThreadingHTTPServer((host, port), NMSRequestHandler)
    url_host = "localhost" if host in {"0.0.0.0", "::"} else host
    url = f"http://{url_host}:{port}"
    print(f"HexaCell NMS Lab running at {url}")
    print("Press Ctrl+C to stop.")
    if open_browser:
        threading.Timer(0.4, lambda: webbrowser.open(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping HexaCell NMS Lab.")
    finally:
        server.server_close()


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Hexagonal cellular-network NMS demonstration")
    parser.add_argument("--web", action="store_true", help="run the interactive browser demonstration")
    parser.add_argument("--host", default="127.0.0.1", help="web server host (default: 127.0.0.1)")
    parser.add_argument("--port", type=int, default=8000, help="web server port (default: 8000)")
    parser.add_argument("--open", action="store_true", help="open the web demonstration in a browser")
    return parser.parse_args()


if __name__ == "__main__":
    arguments = parse_args()
    if arguments.web:
        serve(arguments.host, arguments.port, arguments.open)
    else:
        print_cli_demonstration()
