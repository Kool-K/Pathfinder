# app.py

from flask import Flask, jsonify, request, render_template
from graph import Graph
import algorithms

app = Flask(__name__)

# A dictionary to map algorithm names from the URL to our Python functions
ALGO_MAPPING = {
    'bfs': algorithms.bfs,
    'dijkstra': algorithms.dijkstra,
    'prim': algorithms.prim,
    'dfs': algorithms.dfs,
    'kruskal': algorithms.kruskal,
    'bellman_ford': algorithms.bellman_ford,
    'a_star': algorithms.a_star,
}

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/run/<algorithm_name>', methods=['POST'])
# def run_algorithm(algorithm_name):
#     data = request.json
#     nodes_data = data.get('nodes', [])
#     edges_data = data.get('edges', [])
#     start_node = data.get('startNode')

#     # MODIFIED: Correctly handle Kruskal's which has no start node
#     if not nodes_data or (algorithm_name != 'kruskal' and not start_node):
#         return jsonify({"error": "Graph data or start node is missing."}), 400

#     g = Graph()
#     for node in nodes_data:
#         g.add_node(node['id'])
#     for edge in edges_data:
#         g.add_edge(edge['from'], edge['to'], int(edge['label']))

#     algorithm_func = ALGO_MAPPING.get(algorithm_name)
#     if not algorithm_func:
#         return jsonify({"error": "Invalid algorithm name."}), 400

#     try:
#         # Pass the start_node to the function
#         generator = algorithm_func(g, start_node)
#         steps = list(generator)
#         return jsonify(steps)
#     except Exception as e:
#         return jsonify({"error": str(e)}), 500

def run_algorithm(algorithm_name):
    data = request.json
    nodes_data = data.get('nodes', [])
    edges_data = data.get('edges', [])
    start_node = data.get('startNode')
    # NEW: Get goal node and positions for A*
    goal_node = data.get('goalNode')
    positions = data.get('positions')

    # MODIFIED: Validation check
    if not nodes_data or (algorithm_name not in ['kruskal'] and not start_node):
        return jsonify({"error": "Graph data or start node is missing."}), 400

    g = Graph()
    for node in nodes_data:
        g.add_node(node['id'])
    for edge in edges_data:
        g.add_edge(edge['from'], edge['to'], int(edge['label'] or 1))

    algorithm_func = ALGO_MAPPING.get(algorithm_name)
    if not algorithm_func:
        return jsonify({"error": "Invalid algorithm name."}), 400

    try:
        # NEW: Special handling for A* which needs more arguments
        if algorithm_name == 'a_star':
            if not goal_node or not positions:
                return jsonify({"error": "A* requires a goal node and node positions."}), 400
            generator = algorithm_func(g, start_node, goal_node, positions)
        else:
            generator = algorithm_func(g, start_node)
        
        steps = list(generator)
        return jsonify(steps)
    except Exception as e:
        return jsonify({"error": str(e), "message": "An error occurred on the server."}), 500


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)