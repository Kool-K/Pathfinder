# app.py
# This will be our main application file.
# For now, we will use it to test our Graph class and algorithms.
# Later, this file will contain our Flask web server.

from graph import Graph
from algorithms import bfs
from algorithms import dijkstra
from algorithms import prim
# This __main__ block is for testing
if __name__ == "__main__":
    # 1. Create a graph instance
    g = Graph()

    # 2. Add edges to build a sample graph
    g.add_edge('A', 'B', 4)
    g.add_edge('A', 'C', 2)
    g.add_edge('B', 'C', 5)
    g.add_edge('B', 'D', 10)
    g.add_edge('C', 'E', 3)
    g.add_edge('E', 'D', 4)
    g.add_edge('D', 'F', 11)

    print("--- Graph Structure ---")
    print(g)
    print("-----------------------\n")


    # 3. Test the BFS algorithm
    print("--- Running BFS Step-by-Step from Node 'A' ---")
    start_node_bfs = 'A'
    bfs_generator = bfs(g, start_node_bfs)

    step_count = 1
    for step in bfs_generator:
        print(f"Step {step_count}:")
        print(f"  Type: {step['type']}")
        print(f"  Explanation: {step['explanation']}")
        print(f"  State: Queue={step.get('queue', 'N/A')}, Visited={step.get('visited', 'N/A')}\n")
        step_count += 1
    print("--------------------------------------------\n")
    
    
     # 4. Test the Dijkstra's algorithm
    print("--- Running Dijkstra's Step-by-Step from Node 'A' ---")
    start_node_dijkstra = 'A'
    dijkstra_generator = dijkstra(g, start_node_dijkstra)

    step_count = 1
    for step in dijkstra_generator:
        print(f"Step {step_count}:")
        print(f"  Type: {step['type']}")
        print(f"  Explanation: {step['explanation']}")
        # We'll print the distances dictionary for Dijkstra's
        print(f"  Distances: {step.get('distances', 'N/A')}\n")
        step_count += 1
    print("--------------------------------------------\n")
    
    # 5. Test the Prim's algorithm
    print("--- Running Prim's Step-by-Step from Node 'A' ---")
    start_node_prim = 'A'
    prim_generator = prim(g, start_node_prim)

    step_count = 1
    for step in prim_generator:
        print(f"Step {step_count}:")
        print(f"  - Explanation: {step['explanation']}")
        print(f"  - MST Edges: {step.get('mst_edges', 'N/A')}")
        print(f"  - Nodes in MST: {step.get('in_mst', 'N/A')}")
        print(f"  - Total Cost: {step.get('total_cost', 0)}")
        print()
        step_count += 1
    print("--------------------------------------------\n")
