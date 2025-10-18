<p align="center">
  <img src="static/images/logo.png" alt="Pathfinder Logo" width="120px">
</p>

<h1 align="center">Pathfinder: Interactive Graph Algorithm Visualizer</h1>

<p align="center">
  A web-based educational tool designed to help users learn and understand complex graph algorithms through dynamic, step-by-step visualization.
</p>

<p align="center">
    <img src="https://img.shields.io/badge/Python-3.12-blue?logo=python" alt="Python Version">
    <img src="https://img.shields.io/badge/Flask-3.0-black?logo=flask" alt="Flask Version">
    <img src="https://img.shields.io/badge/Deployment-Render-cyan?logo=render" alt="Deployment">
    <img src="https://img.shields.io/badge/License-MIT-green" alt="License">
</p>

---

### 🚀 Live Demo

**[Try Pathfinder Live!](https://your-project-name.onrender.com)**

---

![Pathfinder Screenshot](https://i.imgur.com/8x2T7M3.png)
## ✨ Features

* **Interactive Graph Creation:** Easily create, modify, and clear graphs by double-clicking to add nodes and using buttons to add edges.
* **Multiple Edge Modes:** Add edges by clicking on nodes or by entering their IDs in a form.
* **Wide Range of Algorithms:** Visualize a comprehensive suite of classic graph algorithms:
    * Breadth-First Search (BFS)
    * Depth-First Search (DFS)
    * Dijkstra's Shortest Path
    * Bellman-Ford Shortest Path
    * Prim's Minimum Spanning Tree
    * Kruskal's Minimum Spanning Tree
    * A\* Search
* **Step-by-Step Visualization:** Execute algorithms one step at a time, with clear, color-coded highlighting of nodes and edges.
* **Real-Time Explanations:** Get a detailed, human-readable explanation of what the algorithm is doing at every step.
* **Responsive Design:** Fully functional on both desktop and mobile devices for learning on the go.

## 🛠️ Tech Stack

* **Frontend:** HTML5, CSS3, JavaScript
* **Visualization Library:** [Vis.js Network](https://visjs.github.io/vis-network/docs/network/)
* **Backend:** Python with Flask
* **Deployment:** Gunicorn & Render

## ⚙️ Getting Started

To run this project on your local machine, follow these steps.

### Prerequisites

* Python 3.8+
* pip (Python package installer)

### Installation

1.  **Clone the repository:**
    ```sh
    git clone [https://github.com/your-username/your-repo-name.git](https://github.com/your-username/your-repo-name.git)
    cd your-repo-name
    ```

2.  **Create and activate a virtual environment:**
    ```sh
    # For Windows
    python -m venv venv
    .\venv\Scripts\activate

    # For macOS/Linux
    python3 -m venv venv
    source venv/bin/activate
    ```

3.  **Install the required dependencies:**
    ```sh
    pip install -r requirements.txt
    ```

4.  **Run the Flask application:**
    ```sh
    flask run
    ```

5.  Open your browser and navigate to `http://127.0.0.1:5000`.

## 📖 How to Use

1.  **Create Nodes:** Double-click anywhere on the graph canvas to add a node. A pop-up will ask for a unique Node ID.
2.  **Create Edges:**
    * Click the "Add Edge" button and then click on two nodes to connect them.
    * Alternatively, use the "Add Edge by ID" form to connect nodes that might be off-screen.
3.  **Choose an Algorithm:** Select an algorithm from the dropdown menu.
4.  **Select Start/Goal Nodes:** Choose the required start (and goal, for A*) nodes.
5.  **Run & Visualize:**
    * Click **Run** to start the simulation.
    * Use **Next Step** to advance the algorithm one step at a time.
    * Use **Reset** to clear the visualization and prepare for a new run.

## 📄 License

This project is licensed under the MIT License. See the `LICENSE` file for details.