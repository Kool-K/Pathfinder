# graph.py
# This file will define the Graph class, which will be the core data structure for our project.
# We will use an adjacency list representation for the graph.

from collections import defaultdict

class Graph:
    """
    A class to represent a graph using an adjacency list.
    The graph can be weighted and directed/undirected. For this project,
    we'll primarily use it for undirected, weighted graphs.
    """
    def __init__(self):
        """
        Initializes the graph.
        self.adj is a dictionary where keys are node IDs and values are lists of tuples.
        Each tuple contains a neighbor node and the weight of the edge.
        e.g., {'A': [('B', 5), ('C', 3)]}
        """
        self.adj = defaultdict(list)
        self.nodes = set()

    def add_node(self, node_id):
        """
        Adds a node to the graph.
        """
        self.nodes.add(node_id)

    def add_edge(self, u, v, weight=1):
        """
        Adds an undirected edge between two nodes, u and v, with a given weight.
        If a node doesn't exist, it's added automatically.
        """
        self.add_node(u)
        self.add_node(v)
        # Add edge from u to v
        self.adj[u].append((v, weight))
        # Add edge from v to u for undirected graph
        self.adj[v].append((u, weight))

    def get_neighbors(self, node_id):
        """
        Returns the neighbors of a given node.
        """
        return self.adj.get(node_id, [])

    def __str__(self):
        """
        String representation of the graph for easy printing and debugging.
        """
        output = ""
        for node in self.adj:
            output += f"{node} -> {self.adj[node]}\n"
        return output
