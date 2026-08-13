import math
import unittest

from nms_hexagonal_network import HexagonalNetwork


class HexagonalNetworkTests(unittest.TestCase):
    def setUp(self) -> None:
        self.network = HexagonalNetwork()

    def test_cell_is_a_regular_hexagon(self) -> None:
        vertices = self.network.vertices
        self.assertEqual(6, len(vertices))
        distances = [
            math.hypot(point.x - self.network.CENTRE.x, point.y - self.network.CENTRE.y)
            for point in vertices
        ]
        for distance in distances:
            self.assertAlmostEqual(self.network.CELL_RADIUS, distance)

        side_lengths = [
            math.hypot(vertices[index].x - vertices[(index + 1) % 6].x,
                       vertices[index].y - vertices[(index + 1) % 6].y)
            for index in range(6)
        ]
        for side in side_lengths:
            self.assertAlmostEqual(side_lengths[0], side)

    def test_antenna_is_central_and_connects_every_node(self) -> None:
        antenna = self.network.devices[self.network.ANTENNA_ID]
        self.assertEqual(self.network.CENTRE, antenna.position)
        self.assertEqual("antenna", antenna.kind)
        self.assertEqual(6, len(self.network.connections))
        self.assertEqual(
            set(self.network.subscriber_ids),
            {source for source, destination in self.network.connections if destination == "BS-01"},
        )

    def test_subscriber_nodes_are_inside_cell(self) -> None:
        for node_id in self.network.subscriber_ids:
            node = self.network.devices[node_id]
            distance = math.hypot(node.position.x - self.network.CENTRE.x,
                                  node.position.y - self.network.CENTRE.y)
            self.assertLess(distance, self.network.CELL_RADIUS)

    def test_information_uses_antenna_route_and_updates_tables(self) -> None:
        packet = self.network.start_transmission("N-01", "N-04", "temperature = 28 C")
        self.assertEqual(["N-01", "BS-01", "N-04"], packet.route)
        self.assertEqual("QUEUED", self.network.entries[0].event)
        self.assertEqual(1, len(self.network.devices["N-01"].recording_table))

        first_hop = self.network.move_information()
        self.assertEqual(("N-01", "BS-01"), first_hop)
        self.assertEqual(["QUEUED", "TX", "RX"], [entry.event for entry in self.network.entries])
        self.assertEqual(2, len(self.network.devices["N-01"].recording_table))
        self.assertEqual(1, len(self.network.devices["BS-01"].recording_table))

        second_hop = self.network.move_information()
        self.assertEqual(("BS-01", "N-04"), second_hop)
        self.assertTrue(packet.complete)
        self.assertEqual("Delivered", packet.status)
        self.assertEqual("DELIVER", self.network.devices["N-04"].recording_table[-1].event)
        self.assertEqual(5, len(self.network.entries))
        self.assertEqual(2, self.network.hop_count)
        self.assertEqual(1, self.network.delivered_count)

    def test_run_and_reset(self) -> None:
        self.network.start_transmission("N-02", "N-06", "NMS alert")
        packet = self.network.run_to_completion()
        self.assertTrue(packet.complete)
        self.assertEqual(100, self.network.state()["stats"]["deliveryRate"])

        self.network.reset()
        state = self.network.state()
        self.assertIsNone(state["packet"])
        self.assertEqual([], state["entries"])
        self.assertEqual(6, state["stats"]["activeNodes"])

    def test_invalid_transmission_is_rejected(self) -> None:
        with self.assertRaisesRegex(ValueError, "different"):
            self.network.start_transmission("N-01", "N-01", "loop")
        with self.assertRaisesRegex(ValueError, "Unknown"):
            self.network.start_transmission("N-99", "N-01", "bad source")
        with self.assertRaisesRegex(ValueError, "cannot be empty"):
            self.network.start_transmission("N-01", "N-02", "   ")


if __name__ == "__main__":
    unittest.main()
