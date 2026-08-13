# Hexagonal Network Demonstration (NMS)

This self-contained Python practical demonstrates a small cellular network for a **Network Management Systems (NMS)** subject.

## Aim

1. **Build a network with a hexagonal property.**
2. **Represent an antenna inside the hexagonal cell.**
3. **Connect subscriber nodes and update recording tables whenever information moves.**

## Topology

```text
                 N-01
                  |
        N-06 -----+----- N-02
             \    |    /
              \ BS-01 /
              /       \
        N-05 ----------- N-03
                  |
                 N-04
```

The diagram is bounded by regular hexagonal cell **H-01**. `BS-01` is at its centre. Each subscriber node has a radio link to the base station, forming a cellular star topology.

A message from one subscriber to another follows this route:

```text
source node  ->  BS-01 antenna  ->  destination node
```

## Run the interactive demonstration

Only the Python standard library is required.

```bash
python nms_hexagonal_network.py --web --open
```

Then open <http://localhost:8000> if a browser does not open automatically.

To allow access from another machine or a container:

```bash
python nms_hexagonal_network.py --web --host 0.0.0.0 --port 8000
```

### Demonstration procedure

1. Confirm that cell `H-01`, antenna `BS-01`, six subscriber nodes, and the radio links are visible.
2. Select different **source** and **destination** nodes.
3. Enter an information payload and choose **Create packet**.
4. Choose **Move one hop**:
   - the source records a `TX` entry;
   - `BS-01` records an `RX` entry.
5. Choose **Move one hop** again:
   - `BS-01` records a `TX` entry;
   - the destination records a `DELIVER` entry.
6. Select a device under **Recorded by** to inspect its local table, or export all entries as CSV.
7. Use **Auto run** to perform all remaining movements automatically.

## Run the terminal demonstration

```bash
python nms_hexagonal_network.py
```

This prints:

- the six calculated vertices of the regular hexagon;
- antenna location and connections;
- the route selected for a sample packet;
- each information movement;
- the resulting network recording table and per-device record count.

## Recording-table logic

Every movement is an auditable network event.

| Event | Device that records it | Meaning |
|---|---|---|
| `QUEUED` | Source node | Packet was created and a route was selected. |
| `TX` | Hop sender | A frame left this device. |
| `RX` | Base station | The intermediate frame reached the antenna. |
| `DELIVER` | Destination node | The payload reached its final destination. |

Each entry contains a sequence number, UTC time, packet ID, recording device, event, movement, status, and detail. The application keeps both:

- a **network-wide audit trail**, useful to the network manager; and
- a **per-device recording table**, useful for checking the events stored by one node.

For one completed packet there are five entries: one queue entry plus two entries for each of the two hops.

## Main Python classes

- `Point`: topology coordinate.
- `Device`: antenna or subscriber, including its local recording table.
- `Packet`: payload, route, current hop, and delivery state.
- `RecordingEntry`: one row in the audit trail.
- `HexagonalNetwork`: creates the topology, routes packets, and records movements.
- `NMSRequestHandler`: standard-library HTTP and JSON server for the interactive display.

## Run tests

```bash
python -m unittest discover -s tests -p 'test_nms_*.py' -v
```

The tests verify the regular hexagonal geometry, central antenna, node connections, antenna route, per-hop recording updates, delivery statistics, validation, and reset behavior.
