// static/script.js

document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Element References ---
    const graphContainer = document.getElementById('graph-container');
    // const addNodeBtn = document.getElementById('add-node-btn');
    // const addEdgeBtn = document.getElementById('add-edge-btn');
    const resetGraphBtn = document.getElementById('reset-graph-btn');
    // const addNodeForm = document.getElementById('add-node-form');
    // const addEdgeForm = document.getElementById('add-edge-form');
    // const submitAddNodeBtn = document.getElementById('submit-add-node');
    // const submitAddEdgeBtn = document.getElementById('submit-add-edge');
    // const nodeIdInput = document.getElementById('node-id');
    // const edgeFromInput = document.getElementById('edge-from');
    // const edgeToInput = document.getElementById('edge-to');
    // const edgeWeightInput = document.getElementById('edge-weight');
    const algoSelect = document.getElementById('algorithm-select');
    const startNodeGroup = document.getElementById('start-node-group');
    const startNodeSelect = document.getElementById('start-node-select');
    const goalNodeGroup = document.getElementById('goal-node-group'); // New
    const goalNodeSelect = document.getElementById('goal-node-select'); // New
    const runAlgoBtn = document.getElementById('run-algo-btn');
    const nextStepBtn = document.getElementById('next-step-btn');
    const resetAlgoBtn = document.getElementById('reset-algo-btn');
    const explanationText = document.getElementById('explanation-text');
    const currentStateDisplay = document.querySelector('#current-state-display pre');
    const finalResultDisplay = document.getElementById('final-result-display');
    const finalResultContent = document.getElementById('final-result-content');

    // --- State Variables ---
    let nodes = new vis.DataSet([]);
    let edges = new vis.DataSet([]);
    let simulationSteps = [];
    let currentStep = -1;
    let currentAlgorithm = '';

    // --- vis.js Network Initialization ---
    const data = { nodes, edges };
    const options = {
        nodes: {
            shape: 'circle',
            font: { color: '#E0E0E0', size: 16 },
            color: {
                border: '#007BFF',
                background: '#0A192F',
                highlight: { border: '#64FFDA', background: '#1A2E47' },
            },
            borderWidth: 2,
        },
        edges: {
            width: 2,
            color: {
                color: '#007BFF',
                highlight: '#64FFDA',
            },
            font: {
                color: '#E0E0E0',
                size: 14,
                strokeWidth: 0,
            },
            arrows: {
                to: { enabled: false } // For undirected graph
            }
        },
        physics: {
            enabled: true,
            solver: 'barnesHut',
            barnesHut: {
                gravitationalConstant: -3000,
            }
        },
        interaction: {
            dragNodes: true,
            dragView: true,
            zoomView: true,
        },
    };
    const network = new vis.Network(graphContainer, data, options);

    // --- Event Listeners ---
    // addNodeBtn.addEventListener('click', () => showForm(addNodeForm));
    // addEdgeBtn.addEventListener('click', () => showForm(addEdgeForm));

    // submitAddNodeBtn.addEventListener('click', handleAddNode);
    // submitAddEdgeBtn.addEventListener('click', handleAddEdge);

    // nodeIdInput.addEventListener('keydown', (e) => {
    //     if (e.key === 'Enter') handleAddNode();
    // });
    // edgeWeightInput.addEventListener('keydown', (e) => {
    //     if (e.key === 'Enter') handleAddEdge();
    // });

    // resetGraphBtn.addEventListener('click', handleResetGraph);
    // algoSelect.addEventListener('change', handleAlgoSelection);
    // runAlgoBtn.addEventListener('click', handleRunAlgorithm);
    // nextStepBtn.addEventListener('click', handleNextStep);
    // resetAlgoBtn.addEventListener('click', handleResetAlgorithm);

    nodes.on('*', updateDropdowns);
    edges.on('*', updateDropdowns);
    resetGraphBtn.addEventListener('click', () => { network.setData({ nodes: [], edges: [] }); handleResetAlgorithm(); });
    algoSelect.addEventListener('change', handleAlgoSelection);
    runAlgoBtn.addEventListener('click', handleRunAlgorithm);
    nextStepBtn.addEventListener('click', handleNextStep);
    resetAlgoBtn.addEventListener('click', handleResetAlgorithm);

    // --- Helper Functions ---

    function updateDropdowns() {
        const nodeList = nodes.get({ fields: ['id'] });
        startNodeSelect.innerHTML = '';
        goalNodeSelect.innerHTML = '';
        nodeList.forEach(node => {
            startNodeSelect.add(new Option(node.id, node.id));
            goalNodeSelect.add(new Option(node.id, node.id));
        });
    }

    function showForm(formToShow) {
        addNodeForm.classList.add('hidden');
        addEdgeForm.classList.add('hidden');
        if (formToShow) {
            formToShow.classList.remove('hidden');
        }
    }

    function updateStartNodeDropdown() {
        startNodeSelect.innerHTML = ''; // Clear existing options
        nodes.get().forEach(node => {
            const option = document.createElement('option');
            option.value = node.id;
            option.textContent = node.id;
            startNodeSelect.appendChild(option);
        });
    }

    // function updateUIForSimulation(isSimulating) {
    //     // Disable graph editing
    //     addNodeBtn.disabled = isSimulating;
    //     addEdgeBtn.disabled = isSimulating;
    //     resetGraphBtn.disabled = isSimulating;
    //     // Disable run controls
    //     algoSelect.disabled = isSimulating;
    //     startNodeSelect.disabled = isSimulating;
    //     runAlgoBtn.disabled = isSimulating;
    //     // Enable/disable simulation controls
    //     nextStepBtn.disabled = !isSimulating;
    //     resetAlgoBtn.disabled = !isSimulating;
    // }

    function updateUIForSimulation(isSimulating) {
    // MODIFIED: No longer references the old buttons
    network.setOptions({ manipulation: { enabled: !isSimulating } });
    resetGraphBtn.disabled = isSimulating;
    
    // Disable run controls
    algoSelect.disabled = isSimulating;
    startNodeSelect.disabled = isSimulating;
    goalNodeSelect.disabled = isSimulating; // Also disable goal node select
    runAlgoBtn.disabled = isSimulating;

    // Enable/disable simulation controls
    nextStepBtn.disabled = !isSimulating;
    resetAlgoBtn.disabled = !isSimulating;
}

    // Add this new function in static/script.js

    // animating json warnings
    function showToast(message, type = 'info') {
        const toastContainer = document.getElementById('toast-container');

        // NEW: Clear any existing toasts before showing a new one
        toastContainer.innerHTML = '';

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;

        toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('show');
        }, 100);

        setTimeout(() => {
            toast.classList.remove('show');
            toast.addEventListener('transitionend', () => toast.remove());
        }, 3000);
    }

    // --- Event Handlers ---

    // function handleAddNode() {
    //     const nodeId = nodeIdInput.value.trim();
    //     // MODIFIED: Logic to handle all cases
    //     if (!nodeId) {
    //         showToast('Node ID cannot be empty.', 'error');
    //     } else if (nodes.get(nodeId)) {
    //         showToast('Node with this ID already exists!', 'error');
    //     } else {
    //         nodes.add({ id: nodeId, label: nodeId });
    //         nodeIdInput.value = '';
    //         updateStartNodeDropdown();
    //     }
    //     nodeIdInput.focus();
    // }

    // function handleAddEdge() {
    //     const from = edgeFromInput.value.trim();
    //     const to = edgeToInput.value.trim();
    //     const weight = edgeWeightInput.value;

    //     if (!from || !to || !weight) {
    //         showToast('All fields (From, To, Weight) are required.', 'error');
    //     } else if (!nodes.get(from)) {
    //         showToast(`Node '${from}' does not exist.`, 'error');
    //     } else if (!nodes.get(to)) {
    //         showToast(`Node '${to}' does not exist.`, 'error');
    //     } else {
    //         edges.add({ from, to, label: String(weight) });
    //         edgeFromInput.value = '';
    //         edgeToInput.value = '';
    //         edgeWeightInput.value = '1';
    //     }
    // }

    // function handleResetGraph() {
    //     nodes.clear();
    //     edges.clear();
    //     updateStartNodeDropdown();
    //     handleResetAlgorithm(); // Also reset any ongoing simulation
    // }

    function handleAlgoSelection() {
        // const selectedAlgo = algoSelect.value;
        // if (selectedAlgo && selectedAlgo !== 'kruskal') {
        //     startNodeGroup.style.display = 'block';
        // } else {
        //     startNodeGroup.style.display = 'none';
        // }

        const selectedAlgo = algoSelect.value;
        startNodeGroup.style.display = (selectedAlgo && selectedAlgo !== 'kruskal') ? 'block' : 'none';
        goalNodeGroup.style.display = (selectedAlgo === 'a_star') ? 'block' : 'none';
    }

    async function handleRunAlgorithm() {
        currentAlgorithm = algoSelect.value;
        const startNode = startNodeSelect.value;
        const goalNode = goalNodeSelect.value;

        if (!currentAlgorithm || (currentAlgorithm !== 'kruskal' && !startNode) || (currentAlgorithm === 'a_star' && !goalNode)) {
            showToast('Please select an algorithm and required nodes.', 'error');
            return;
        }

        const graphData = {
            nodes: nodes.get({ fields: ['id'] }),
            edges: edges.get({ fields: ['from', 'to', 'label'] }),
            startNode: startNode,
            goalNode: goalNode, // New
            positions: network.getPositions(),
        };

        try {
            const response = await fetch(`/run/${currentAlgorithm}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(graphData),
            });
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

            simulationSteps = await response.json();
            currentStep = -1;
            updateUIForSimulation(true);
            finalResultDisplay.classList.add('hidden');
            handleNextStep(); // Show the initial state immediately
        } catch (error) {
            console.error('Error running algorithm:', error);
            showToast('An error occurred while running the algorithm.');
        }
    }

    function handleNextStep() {
        if (currentStep >= simulationSteps.length - 1) {
            nextStepBtn.disabled = true;
            return;
        }
        currentStep++;
        const step = simulationSteps[currentStep];
        updateVisualization(step);
    }

    function handleResetAlgorithm() {
        simulationSteps = [];
        currentStep = -1;
        updateUIForSimulation(false);
        // Reset node and edge colors to default
        const nodeUpdates = nodes.get().map(node => ({ id: node.id, color: { border: '#007BFF', background: '#0A192F' } }));
        nodes.update(nodeUpdates);
        const edgeUpdates = edges.get().map(edge => ({ id: edge.id, color: { color: '#007BFF' } }));
        edges.update(edgeUpdates);

        explanationText.innerHTML = '<p>Welcome to Pathfinder! Build your graph, choose an algorithm, and visualize its steps.</p>';
        finalResultDisplay.classList.add('hidden');
        currentStateDisplay.textContent = '';
        currentAlgorithm = '';
    }

    // NEW: Helper function to format the state display beautifully
    function formatStateForDisplay(step) {
        let html = '';
        const formatObject = (obj) => Object.entries(obj).map(([key, val]) => `  ${key}: ${val}`).join('\n');

        switch (currentAlgorithm) {
            case 'bfs':
                html += `<strong>Queue:</strong>\n[${step.queue.join(', ')}]\n\n`;
                html += `<strong>Visited:</strong>\n{${step.visited.join(', ')}}`;
                break;
            case 'dfs': // <-- Add this new case
                html += `<strong>Stack:</strong>\n[${step.stack.join(', ')}]\n\n`;
                html += `<strong>Visited:</strong>\n{${step.visited.join(', ')}}`;
                break;
            case 'dijkstra':
                html += `<strong>Distances:</strong>\n${formatObject(step.distances)}\n\n`;
                html += `<strong>Priority Queue:</strong>\n(distance, node)\n[${step.pq.map(item => `(${item[0]}, ${item[1]})`).join(', ')}]`;
                break;
            case 'prim':
                html += `<strong>Nodes in MST:</strong>\n{${step.in_mst.join(', ')}}\n\n`;
                html += `<strong>Total Cost:</strong> ${step.total_cost}`;
                break;
            case 'kruskal':
                html += `<strong>MST Edges:</strong>\n${JSON.stringify(step.mst_edges.map(e => `(${e[0]}-${e[1]}, w:${e[2]})`))}\n\n`;
                if (step.edge) {
                    html += `<strong>Considering Edge:</strong>\n(${step.edge[0]}-${step.edge[1]}, w:${step.edge[2]})\n\n`;
                }
                html += `<strong>Total Cost:</strong> ${step.total_cost}`;
                break;
            case 'bellman_ford':
                html += `<strong>Distances:</strong>\n${formatObject(step.distances)}`;
                if (step.edge) {
                    html += `\n\n<strong>Relaxing Edge:</strong>\n(${step.edge[0]}-${step.edge[1]}, w:${step.edge[2]})`;
                }
                break;
            case 'a_star':
                html += `<strong>Open Set:</strong>\n{${step.open_set.join(', ')}}\n\n`;
                html += `<strong>Closed Set:</strong>\n{${step.closed_set.join(', ')}}\n\n`;
                html += `<strong>G-Scores (Cost):</strong>\n${JSON.stringify(step.g_score, null, 2)}`;
                break;
            default:
                html = JSON.stringify(step, null, 2);
        }
        return html;
    }

    // NEW: Helper function to format the final result
    function formatFinalResult(step) {
        let html = '';
        switch (currentAlgorithm) {
            case 'dfs':
            case 'bfs':
                html = `<p>All reachable nodes have been visited. Final set:</p><code>{${step.visited.join(', ')}}</code>`;
                break;
            case 'dijkstra':
                html = `<p>Shortest distances from start node:</p>`;
                html += '<ul>';
                for (const [node, dist] of Object.entries(step.distances)) {
                    html += `<li><strong>${node}:</strong> ${dist}</li>`;
                }
                html += '</ul>';
                break;
            case 'prim':
                html = `<p>MST edges (Total Cost: ${step.total_cost}):</p>`;
                html += '<ul>';
                for (const edge of step.mst_edges) {
                    html += `<li>(${edge[0]} - ${edge[1]}) Weight: ${edge[2]}</li>`;
                }
                html += '</ul>';
                break;
            case 'kruskal': // <-- Add this new case
                html = `<p>MST edges (Total Cost: ${step.total_cost}):</p>`;
                html += '<ul>';
                for (const edge of step.mst_edges) {
                    html += `<li>(${edge[0]} - ${edge[1]}) Weight: ${edge[2]}</li>`;
                }
                html += '</ul>';
                break;
            case 'bellman_ford': // <-- Add this new case
                if (step.type === 'negative_cycle') {
                    html = `<p class="error-text">Error: Negative-weight cycle detected!</p>`;
                } else {
                    html = `<p>Shortest distances from start node:</p>`;
                    html += '<ul>';
                    for (const [node, dist] of Object.entries(step.distances)) {
                        html += `<li><strong>${node}:</strong> ${dist}</li>`;
                    }
                    html += '</ul>';
                }
                break;
        }
        return html;
    }


    // function updateVisualization(step) {
    //     explanationText.innerHTML = `<p>${step.explanation}</p>`;
    //     currentStateDisplay.innerHTML = formatStateForDisplay(step);

    //     if (step.type === 'finished' || step.type === 'negative_cycle') {
    //         finalResultContent.innerHTML = formatFinalResult(step);
    //         finalResultDisplay.classList.remove('hidden');
    //     }

    //     // --- Node Styling Logic ---
    //     const nodeUpdates = [];
    //     // Reset all nodes to default, then apply specific styles
    //     nodes.get().forEach(n => {
    //         nodeUpdates.push({ id: n.id, color: { border: '#007BFF', background: '#0A192F' } });
    //     });

    //     if (step.visited) {
    //         step.visited.forEach(nodeId => {
    //             nodeUpdates.push({ id: nodeId, color: { background: '#004D99' } }); // Visited color
    //         });
    //     }

    //     // For Prim's MST
    //     if (step.in_mst) {
    //         step.in_mst.forEach(nodeId => {
    //             nodeUpdates.push({ id: nodeId, color: { background: '#28a745' } }); // Green for in MST
    //         });
    //     }

    //     if (step.current_node) {
    //         nodeUpdates.push({ id: step.current_node, color: { background: '#64FFDA', border: '#FFF' } }); // Current node color
    //     }
    //     nodes.update(nodeUpdates);


    //     // --- Edge Styling Logic ---
    //     // MODIFIED: This whole section is cleaner and handles all algorithms.

    //     // 1. First, create a list of updates to reset all edges to default.
    //     const edgeUpdates = edges.get().map(edge => ({
    //         id: edge.id,
    //         color: { color: '#007BFF' },
    //         width: 2
    //     }));

    //     // 2. Then, find and apply specific highlights for the current algorithm.

    //     // Highlight for Prim's and Kruskal's MST edges
    //     if (step.mst_edges) {
    //         const mstEdgeIds = edges.get({
    //             filter: (edge) => step.mst_edges.some(e => (e[0] === edge.from && e[1] === edge.to) || (e[0] === edge.to && e[1] === edge.from))
    //         }).map(e => e.id);

    //         mstEdgeIds.forEach(edgeId => {
    //             const index = edgeUpdates.findIndex(e => e.id === edgeId);
    //             if (index !== -1) {
    //                 edgeUpdates[index].color = { color: '#64FFDA' }; // Cyan
    //                 edgeUpdates[index].width = 4;
    //             }
    //         });
    //     }

    //     // NEW: Highlight for Bellman-Ford's relaxing edge
    //     if (step.type === 'relax_edge' && step.edge) {
    //         const edgeToHighlight = edges.get({
    //             filter: e => (e.from === step.edge[0] && e.to === step.edge[1]) || (e.from === step.edge[1] && e.to === step.edge[0])
    //         })[0];

    //         if (edgeToHighlight) {
    //             const index = edgeUpdates.findIndex(e => e.id === edgeToHighlight.id);
    //             if (index !== -1) {
    //                 edgeUpdates[index].color = { color: '#FFD700' }; // Gold
    //                 edgeUpdates[index].width = 4;
    //             }
    //         }
    //     }

    //     // 3. Finally, apply all the updates at once.
    //     edges.update(edgeUpdates);
    // }

    // In static/script.js

function updateVisualization(step) {
    explanationText.innerHTML = `<p>${step.explanation}</p>`;
    currentStateDisplay.innerHTML = formatStateForDisplay(step);

    if (step.type === 'finished' || step.type === 'negative_cycle' || step.type === 'no_path') {
        finalResultContent.innerHTML = formatFinalResult(step);
        finalResultDisplay.classList.remove('hidden');
    }

    // --- Node Styling Logic ---
    const nodeUpdates = [];
    nodes.get().forEach(n => {
        let color = { border: '#007BFF', background: '#0A192F' }; // Default color

        // A* specific coloring takes priority
        if (currentAlgorithm === 'a_star') {
            if (step.open_set && step.open_set.includes(n.id)) {
                color = { background: '#FFD700' }; // Yellow for open set
            }
            if (step.closed_set && step.closed_set.includes(n.id)) {
                color = { background: '#004D99' }; // Visited blue for closed set
            }
        } else {
            // Coloring for other algorithms
            if (step.visited && step.visited.includes(n.id)) {
                color = { background: '#004D99' }; // Visited color
            }
            if (step.in_mst && step.in_mst.includes(n.id)) {
                color = { background: '#28a745' }; // Green for in MST
            }
        }
        nodeUpdates.push({ id: n.id, color: color });
    });

    // Highlight the current node being processed
    if (step.current_node) {
        const index = nodeUpdates.findIndex(node => node.id === step.current_node);
        if (index !== -1) {
            nodeUpdates[index].color = { background: '#64FFDA', border: '#FFF' }; // Cyan highlight
        }
    }
    nodes.update(nodeUpdates);

    // --- Edge Styling Logic ---
    const edgeUpdates = edges.get().map(edge => ({
        id: edge.id,
        color: { color: '#007BFF' },
        width: 2
    }));

    // Highlight for Prim's and Kruskal's MST edges
    if (step.mst_edges) {
        const mstEdgeIds = edges.get({
            filter: (edge) => step.mst_edges.some(e => (e[0] === edge.from && e[1] === edge.to) || (e[0] === edge.to && e[1] === edge.from))
        }).map(e => e.id);

        mstEdgeIds.forEach(edgeId => {
            const index = edgeUpdates.findIndex(e => e.id === edgeId);
            if (index !== -1) {
                edgeUpdates[index].color = { color: '#64FFDA' };
                edgeUpdates[index].width = 4;
            }
        });
    }

    // Highlight for Bellman-Ford's relaxing edge
    if (step.type === 'relax_edge' && step.edge) {
        const edgeToHighlight = edges.get({
            filter: e => (e.from === step.edge[0] && e.to === step.edge[1]) || (e.from === step.edge[1] && e.to === step.edge[0])
        })[0];
        
        if (edgeToHighlight) {
            const index = edgeUpdates.findIndex(e => e.id === edgeToHighlight.id);
            if (index !== -1) {
                edgeUpdates[index].color = { color: '#FFD700' };
                edgeUpdates[index].width = 4;
            }
        }
    }
    
    // NEW: Highlight for A*'s final path
    if (currentAlgorithm === 'a_star' && step.path) {
        for (let i = 0; i < step.path.length - 1; i++) {
            const edgeToHighlight = edges.get({
                filter: e => (e.from === step.path[i] && e.to === step.path[i + 1]) || (e.from === step.path[i + 1] && e.to === step.path[i])
            })[0];
            if (edgeToHighlight) {
                const index = edgeUpdates.findIndex(e => e.id === edgeToHighlight.id);
                if (index !== -1) {
                    edgeUpdates[index].color = { color: '#64FFDA' };
                    edgeUpdates[index].width = 4;
                }
            }
        }
    }

    edges.update(edgeUpdates);
}
});