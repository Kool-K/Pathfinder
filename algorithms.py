# algorithms.py
# This file will contain the step-by-step implementations of graph algorithms.
# We will use generator functions (`yield`) to pause the execution at each step
# and send the current state to the frontend.
import math
import heapq
from collections import deque


# In algorithms.py


def bfs(graph, start_node):
    if start_node not in graph.nodes:
        # ... (error handling is unchanged) ...
        return

    queue = deque([start_node])
    # Use a set for efficient lookup and a list to preserve order
    visited_set = {start_node}
    traversal_order = [start_node]

    yield {
        "type": "initial_state",
        "queue": list(queue),
        "visited": traversal_order,  # Send order from the start
        "current_node": None,
        "explanation": f"Starting BFS from node '{start_node}'.",
    }

    while queue:
        current_node = queue.popleft()

        yield {
            "type": "visit_node",
            "current_node": current_node,
            "queue": list(queue),
            "visited": traversal_order,
            "explanation": f"Dequeued '{current_node}'. Visiting its neighbors.",
        }

        # Sorting neighbors for deterministic behavior
        neighbors = sorted([n for n, w in graph.get_neighbors(current_node)])
        for neighbor in neighbors:
            if neighbor not in visited_set:
                visited_set.add(neighbor)
                traversal_order.append(neighbor)  # Add to our ordered list
                queue.append(neighbor)
                yield {
                    "type": "discover_neighbor",
                    "current_node": current_node,
                    "neighbor": neighbor,
                    "queue": list(queue),
                    "visited": traversal_order,
                    "explanation": f"Discovered unvisited '{neighbor}'. Enqueuing it.",
                }

    yield {
        "type": "finished",
        "queue": [],
        "visited": traversal_order,  # Send the final ordered list
        "explanation": "BFS finished. The queue is empty.",
    }


def dfs(graph, start_node):
    if start_node not in graph.nodes:
        # ... (error handling is unchanged) ...
        return

    stack = [start_node]
    # Use a set for efficient lookup and a list to preserve order
    visited_set = set()
    traversal_order = []

    yield {
        "type": "initial_state",
        "stack": list(stack),
        "visited": traversal_order,
        "current_node": None,
        "explanation": f"Starting DFS from node '{start_node}'.",
    }

    while stack:
        current_node = stack.pop()

        if current_node in visited_set:
            continue

        visited_set.add(current_node)
        traversal_order.append(current_node)  # Add to our ordered list

        yield {
            "type": "visit_node",
            "current_node": current_node,
            "stack": list(stack),
            "visited": traversal_order,
            "explanation": f"Popped '{current_node}'. Marking as visited.",
        }

        neighbors = sorted(
            [n for n, w in graph.get_neighbors(current_node)], reverse=True
        )
        for neighbor in neighbors:
            if neighbor not in visited_set:
                stack.append(neighbor)
                yield {
                    "type": "discover_neighbor",
                    "current_node": current_node,
                    "neighbor": neighbor,
                    "stack": list(stack),
                    "visited": traversal_order,
                    "explanation": f"Discovered unvisited '{neighbor}'. Pushing to stack.",
                }

    yield {
        "type": "finished",
        "stack": [],
        "visited": traversal_order,  # Send the final ordered list
        "explanation": "DFS finished. The stack is empty.",
    }


def dijkstra(graph, start_node):
    """
    Performs Dijkstra's algorithm to find the shortest path from a start node,
    yielding the state at each step.

    Yields:
        dict: A dictionary representing the state of the algorithm at each step.
    """
    if start_node not in graph.nodes:
        yield {
            "type": "error",
            "message": f"Start node '{start_node}' not found in the graph.",
        }
        return

    # Priority queue stores tuples of (distance, node)
    pq = [(0, start_node)]

    # Dictionary to store the shortest distance from start_node to every other node
    distances = {node: float("infinity") for node in graph.nodes}
    distances[start_node] = 0

    # Dictionary to store the path predecessor of each node
    predecessors = {node: None for node in graph.nodes}

    visited = set()

    yield {
        "type": "initial_state",
        "pq": list(pq),
        "distances": distances,
        "visited": list(visited),
        "current_node": None,
        "explanation": f"Starting Dijkstra's from '{start_node}'. Distances initialized. Priority Queue: [(0, '{start_node}')]",
    }

    while pq:
        # Get the node with the smallest distance
        distance, current_node = heapq.heappop(pq)

        # If we've already found a shorter path, skip
        if distance > distances[current_node]:
            continue

        # Mark as visited
        visited.add(current_node)

        yield {
            "type": "visit_node",
            "current_node": current_node,
            "pq": list(pq),
            "distances": distances,
            "visited": list(visited),
            "explanation": f"Visiting node '{current_node}' (distance: {distance}).",
        }

        for neighbor, weight in graph.get_neighbors(current_node):
            if neighbor not in visited:
                new_distance = distances[current_node] + weight

                # If we found a new shorter path
                if new_distance < distances[neighbor]:
                    distances[neighbor] = new_distance
                    predecessors[neighbor] = current_node
                    heapq.heappush(pq, (new_distance, neighbor))

                    yield {
                        "type": "update_neighbor",
                        "current_node": current_node,
                        "neighbor": neighbor,
                        "new_distance": new_distance,
                        "pq": list(pq),
                        "distances": distances,
                        "visited": list(visited),
                        "explanation": f"Found a shorter path to '{neighbor}' via '{current_node}'. New distance: {new_distance}. Updating Priority Queue.",
                    }

    yield {
        "type": "finished",
        "pq": [],
        "distances": distances,
        "visited": list(visited),
        "explanation": f"Dijkstra's finished. Shortest paths from '{start_node}' calculated.",
    }


def prim(graph, start_node):
    """
    Performs Prim's algorithm to find the Minimum Spanning Tree (MST),
    yielding the complete state at each step.
    """
    if start_node not in graph.nodes:
        yield {"type": "error", "message": f"Start node '{start_node}' not found."}
        return

    pq = []
    in_mst = {start_node}
    mst_edges = []
    total_cost = 0

    # Helper function to add edges to the priority queue from a given node
    def add_edges_from(node):
        for neighbor, weight in graph.get_neighbors(node):
            if neighbor not in in_mst:
                heapq.heappush(pq, (weight, node, neighbor))

    add_edges_from(start_node)

    yield {
        "type": "initial_state",
        "in_mst": list(in_mst),
        "mst_edges": list(mst_edges),
        "pq": sorted(list(pq)),
        "total_cost": total_cost,
        "explanation": f"Starting Prim's from '{start_node}'. Adding its edges to the Priority Queue.",
    }

    while pq and len(in_mst) < len(graph.nodes):
        weight, u, v = heapq.heappop(pq)

        if v in in_mst:
            yield {
                "type": "skip_edge",
                "edge": (u, v, weight),
                "in_mst": list(in_mst),
                "mst_edges": list(mst_edges),
                "pq": sorted(list(pq)),
                "total_cost": total_cost,
                "explanation": f"Skipping edge ({u}-{v}) as node '{v}' is already in the MST.",
            }
            continue

        in_mst.add(v)
        mst_edges.append((u, v, weight))
        total_cost += weight

        yield {
            "type": "add_edge",
            "edge": (u, v, weight),
            "in_mst": list(in_mst),
            "mst_edges": list(mst_edges),
            "pq": sorted(list(pq)),
            "total_cost": total_cost,
            "explanation": f"Adding edge ({u}-{v}) with weight {weight} to the MST. Total cost: {total_cost}.",
        }

        # Add all edges from the newly added node `v`
        add_edges_from(v)

    yield {
        "type": "finished",
        "in_mst": list(in_mst),
        "mst_edges": list(mst_edges),
        "pq": [],
        "total_cost": total_cost,
        "explanation": f"Prim's finished. MST constructed with a total cost of {total_cost}.",
    }


# --- DSU (Disjoint Set Union) Helper Class ---
class DSU:
    def __init__(self, nodes):
        # Initially, each node is its own parent
        self.parent = {node: node for node in nodes}

    def find(self, node):
        # Find the root representative of the set containing node
        if self.parent[node] == node:
            return node
        # Path compression for efficiency
        self.parent[node] = self.find(self.parent[node])
        return self.parent[node]

    def union(self, node1, node2):
        # Union the sets that contain node1 and node2
        root1 = self.find(node1)
        root2 = self.find(node2)
        if root1 != root2:
            self.parent[root2] = root1
            return True
        return False


# --- Kruskal's Algorithm Implementation ---
def kruskal(graph, start_node=None):  # start_node is ignored but kept for compatibility
    """
    Performs Kruskal's algorithm to find the MST.
    """
    # 1. Get all edges and sort them by weight
    all_edges = []
    for u in graph.nodes:
        for v, weight in graph.get_neighbors(u):
            # To avoid duplicates in undirected graph, only add one direction
            if u < v:
                all_edges.append((weight, u, v))

    sorted_edges = sorted(all_edges)

    dsu = DSU(graph.nodes)
    mst_edges = []
    total_cost = 0

    yield {
        "type": "initial_state",
        "sorted_edges": [f"({u}-{v}, w:{w})" for w, u, v in sorted_edges],
        "mst_edges": [],
        "total_cost": 0,
        "explanation": "Starting Kruskal's. All edges have been sorted by weight.",
    }

    for weight, u, v in sorted_edges:
        # 2. If adding the edge does not form a cycle
        if dsu.union(u, v):
            mst_edges.append((u, v, weight))
            total_cost += weight
            yield {
                "type": "add_edge",
                "edge": (u, v, weight),
                "mst_edges": list(mst_edges),
                "total_cost": total_cost,
                "explanation": f"Considering edge ({u}-{v}). It connects two different sets. Adding to MST.",
            }
        else:
            yield {
                "type": "skip_edge",
                "edge": (u, v, weight),
                "mst_edges": list(mst_edges),
                "total_cost": total_cost,
                "explanation": f"Considering edge ({u}-{v}). Nodes are already connected. Skipping to avoid a cycle.",
            }

    yield {
        "type": "finished",
        "mst_edges": list(mst_edges),
        "total_cost": total_cost,
        "explanation": f"Kruskal's finished. MST constructed with a total cost of {total_cost}.",
    }


def bellman_ford(graph, start_node):
    """
    Performs the Bellman-Ford algorithm to find shortest paths and detect negative cycles.
    """
    if start_node not in graph.nodes:
        yield {"type": "error", "message": f"Start node '{start_node}' not found."}
        return

    distances = {node: float("infinity") for node in graph.nodes}
    predecessors = {node: None for node in graph.nodes}
    distances[start_node] = 0

    all_edges = []
    for u in graph.nodes:
        for v, weight in graph.get_neighbors(u):
            all_edges.append((u, v, weight))

    yield {
        "type": "initial_state",
        "distances": distances.copy(),
        "explanation": f"Starting Bellman-Ford from '{start_node}'. Distances initialized.",
    }

    # Step 2: Relax edges repeatedly
    for i in range(len(graph.nodes) - 1):
        yield {
            "type": "iteration",
            "iteration": i + 1,
            "distances": distances.copy(),
            "explanation": f"--- Iteration {i + 1} ---",
        }
        for u, v, weight in all_edges:
            if (
                distances[u] != float("infinity")
                and distances[u] + weight < distances[v]
            ):
                distances[v] = distances[u] + weight
                predecessors[v] = u
                yield {
                    "type": "relax_edge",
                    "edge": (u, v, weight),
                    "distances": distances.copy(),
                    "explanation": f"Relaxing edge ({u}-{v}). New distance to '{v}' is {distances[v]}.",
                }

    # Step 3: Check for negative-weight cycles
    for u, v, weight in all_edges:
        if distances[u] != float("infinity") and distances[u] + weight < distances[v]:
            yield {
                "type": "negative_cycle",
                "distances": distances.copy(),
                "explanation": "Negative-weight cycle detected! Shortest paths are not well-defined.",
            }
            return

    yield {
        "type": "finished",
        "distances": distances.copy(),
        "explanation": "Bellman-Ford finished. Shortest paths found.",
    }

    import math  # Make sure this is at the top of your file


# --- A* Search Algorithm Implementation ---
def a_star(graph, start_node, goal_node, positions):
    """
    Performs the A* search algorithm.
    """

    # Helper function to calculate straight-line distance
    def heuristic(node1, node2):
        pos1 = positions.get(node1)
        pos2 = positions.get(goal_node)  # Always calculate to the goal
        if not pos1 or not pos2:
            return 0
        return math.sqrt((pos1["x"] - pos2["x"]) ** 2 + (pos1["y"] - pos2["y"]) ** 2)

    open_set = [(0 + heuristic(start_node, goal_node), start_node)]  # (f_score, node)
    came_from = {}

    g_score = {node: float("infinity") for node in graph.nodes}
    g_score[start_node] = 0

    f_score = {node: float("infinity") for node in graph.nodes}
    f_score[start_node] = heuristic(start_node, goal_node)

    open_set_hash = {start_node}

    yield {
        "type": "initial_state",
        "open_set": list(open_set_hash),
        "closed_set": [],
        "g_score": g_score,
        "explanation": f"Starting A* from '{start_node}' to '{goal_node}'.",
    }

    while open_set:
        _, current_node = heapq.heappop(open_set)

        if current_node not in open_set_hash:
            continue
        open_set_hash.remove(current_node)

        if current_node == goal_node:
            path = []
            temp = current_node
            while temp in came_from:
                path.append(temp)
                temp = came_from[temp]
            path.append(start_node)
            path.reverse()

            yield {
                "type": "finished",
                "path": path,
                "g_score": g_score,
                "explanation": f"Goal '{goal_node}' reached! Final path cost: {g_score[goal_node]}.",
            }
            return

        yield {
            "type": "visit_node",
            "current_node": current_node,
            "open_set": list(open_set_hash),
            "closed_set": list(set(g_score.keys()) - open_set_hash - {current_node}),
            "g_score": g_score,
            "explanation": f"Visiting node '{current_node}'.",
        }

        for neighbor, weight in graph.get_neighbors(current_node):
            tentative_g_score = g_score[current_node] + weight
            if tentative_g_score < g_score[neighbor]:
                came_from[neighbor] = current_node
                g_score[neighbor] = tentative_g_score
                f_score[neighbor] = tentative_g_score + heuristic(neighbor, goal_node)
                if neighbor not in open_set_hash:
                    heapq.heappush(open_set, (f_score[neighbor], neighbor))
                    open_set_hash.add(neighbor)
                    yield {
                        "type": "update_neighbor",
                        "current_node": current_node,
                        "neighbor": neighbor,
                        "open_set": list(open_set_hash),
                        "closed_set": list(set(g_score.keys()) - open_set_hash),
                        "g_score": g_score,
                        "explanation": f"Found a better path to '{neighbor}'. New g_score: {g_score[neighbor]}, f_score: {f_score[neighbor]:.2f}.",
                    }

    yield {"type": "no_path", "explanation": "No path found to the goal node."}
