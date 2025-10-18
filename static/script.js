// static/script.js

document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Element References ---
    const graphContainer = document.getElementById('graph-container');
    const addEdgeBtn = document.getElementById('add-edge-btn');
    const resetGraphBtn = document.getElementById('reset-graph-btn');
    const algoSelect = document.getElementById('algorithm-select');
    const startNodeGroup = document.getElementById('start-node-group');
    const startNodeSelect = document.getElementById('start-node-select');
    const goalNodeGroup = document.getElementById('goal-node-group');
    const goalNodeSelect = document.getElementById('goal-node-select');
    const runAlgoBtn = document.getElementById('run-algo-btn');
    const nextStepBtn = document.getElementById('next-step-btn');
    const resetAlgoBtn = document.getElementById('reset-algo-btn');
    const explanationText = document.getElementById('explanation-text');
    const currentStateDisplay = document.querySelector('#current-state-display pre');
    const finalResultDisplay = document.getElementById('final-result-display');
    const finalResultContent = document.getElementById('final-result-content');
    const addEdgeFormBtn = document.getElementById('add-edge-form-btn');
    const edgeFromInput = document.getElementById('edge-from-input');
    const edgeToInput = document.getElementById('edge-to-input');
    const edgeWeightInput = document.getElementById('edge-weight-input');
    const customModalOverlay = document.getElementById('custom-modal-overlay');
    const modalConfirmBtn = document.getElementById('modal-confirm-btn');
    const modalCancelBtn = document.getElementById('modal-cancel-btn');
    const modalInput = document.getElementById('modal-input');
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
            shape: 'circle', font: { color: '#E0E0E0', size: 16 },
            color: { border: '#007BFF', background: '#0A192F', highlight: { border: '#64FFDA', background: '#1A2E47' }, },
            borderWidth: 2,
        },
        edges: {
            width: 2, color: { color: '#007BFF', highlight: '#64FFDA', },
            font: { color: '#E0E0E0', size: 14, strokeWidth: 0, },
            arrows: { to: { enabled: false } }
        },
        physics: { enabled: true, solver: 'barnesHut', barnesHut: { gravitationalConstant: -3000, } },
        interaction: { dragNodes: true, dragView: true, zoomView: true, },
        manipulation: { enabled: false },
    };
    const network = new vis.Network(graphContainer, data, options);

    // --- Event Listeners ---
    network.on('doubleClick', (params) => {
        if (params.nodes.length === 0 && params.edges.length === 0) {
            showCustomPrompt((nodeId) => {
                // Check for a valid, new node ID first
                if (nodeId && !nodes.get(nodeId)) {
                    nodes.add({ id: nodeId, label: nodeId, x: params.pointer.canvas.x, y: params.pointer.canvas.y });
                    updateDropdowns();
                    network.fit({ animation: { duration: 500, easingFunction: 'easeInOutQuad' } });
                } else {
                    // Handle all other cases (Cancel, Duplicate, Empty) here
                    if (nodes.get(nodeId)) {
                        showToast('Node with this ID already exists!', 'error');
                    } else if (nodeId !== null) { // Avoids "empty" message on cancel
                        showToast('Node ID cannot be empty.', 'error');
                    }
                    // Always re-fit the network if no new node was added
                    network.fit({ animation: { duration: 500, easingFunction: 'easeInOutQuad' } });
                }
            });
        }
    });

    addEdgeBtn.addEventListener('click', () => {
        showToast('Add Edge Mode: Click a node to start, then click another to connect.');
        network.addEdgeMode();
    });

    edges.on('add', (event, properties) => {
        const edgeId = properties.items[0];
        const newEdge = edges.get(edgeId);
        if (newEdge && !newEdge.label) {
            const weight = prompt("Enter Edge Weight:", "1");
            edges.update({ id: edgeId, label: weight || "1" });
        }
        network.disableEditMode();
    });

    nodes.on(['add', 'remove'], updateDropdowns);

    // MODIFIED: Correct way to clear the graph data
    resetGraphBtn.addEventListener('click', () => {
        if (confirm("Are you sure you want to clear the entire graph? This action cannot be undone.")) {
            nodes.clear();
            edges.clear();
            handleResetAlgorithm();
            updateDropdowns();
        }
    });

    // dropdown fix
    algoSelect.addEventListener('change', () => {
        handleAlgoSelection();
        updateDropdowns(); // ensures list is refreshed before selection
    });

    // edge input form
    addEdgeFormBtn.addEventListener('click', () => {
        const fromId = edgeFromInput.value;
        const toId = edgeToInput.value;
        const weight = edgeWeightInput.value || "1";

        if (!fromId || !toId) {
            showToast('Please provide both "From" and "To" node IDs.', 'error');
            return;
        }

        if (!nodes.get(fromId) || !nodes.get(toId)) {
            showToast('One or both nodes do not exist in the graph.', 'error');
            return;
        }

        // Add the edge
        edges.add({ from: fromId, to: toId, label: weight });
        showToast(`Edge added between ${fromId} and ${toId}.`, 'info');

        // Clear inputs for next use
        edgeFromInput.value = '';
        edgeToInput.value = '';
        edgeWeightInput.value = '1';
    });

    runAlgoBtn.addEventListener('click', handleRunAlgorithm);
    nextStepBtn.addEventListener('click', handleNextStep);
    resetAlgoBtn.addEventListener('click', handleResetAlgorithm);

    // --- Helper Functions ---
    function updateDropdowns() {
        const nodeList = nodes.get({ fields: ['id'] }).sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
        const startVal = startNodeSelect.value;
        const goalVal = goalNodeSelect.value;
        startNodeSelect.innerHTML = '';
        goalNodeSelect.innerHTML = '';
        nodeList.forEach(node => {
            startNodeSelect.add(new Option(node.id, node.id));
            goalNodeSelect.add(new Option(node.id, node.id));
        });
        // Try to preserve the previous selection
        if (nodes.get(startVal)) startNodeSelect.value = startVal;
        if (nodes.get(goalVal)) goalNodeSelect.value = goalVal;
    }

    function updateUIForSimulation(isSimulating) {
        network.setOptions({ interaction: { dragNodes: !isSimulating, dragView: !isSimulating, zoomView: !isSimulating } });
        addEdgeBtn.disabled = isSimulating;
        resetGraphBtn.disabled = isSimulating;
        algoSelect.disabled = isSimulating;
        startNodeSelect.disabled = isSimulating;
        goalNodeSelect.disabled = isSimulating;
        runAlgoBtn.disabled = isSimulating;
        nextStepBtn.disabled = !isSimulating;
        resetAlgoBtn.disabled = !isSimulating;
    }

    function showToast(message, type = 'info') {
        const toastContainer = document.getElementById('toast-container');
        toastContainer.innerHTML = ''; // Clear previous toasts
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        toastContainer.appendChild(toast);
        setTimeout(() => { toast.classList.add('show'); }, 100);
        setTimeout(() => {
            toast.classList.remove('show');
            toast.addEventListener('transitionend', () => toast.remove());
        }, 3000);
    }

    function handleAlgoSelection() {
        const selectedAlgo = algoSelect.value;
        startNodeGroup.style.display = (selectedAlgo && selectedAlgo !== 'kruskal') ? 'block' : 'none';
        goalNodeGroup.style.display = (selectedAlgo === 'a_star') ? 'block' : 'none';
    }

    function showCustomPrompt(callback) {
        customModalOverlay.classList.remove('hidden');
        modalInput.value = '';
        modalInput.focus();

        // Use `.cloneNode(true)` to remove old event listeners
        const newConfirmBtn = modalConfirmBtn.cloneNode(true);
        modalConfirmBtn.parentNode.replaceChild(newConfirmBtn, modalConfirmBtn);

        const newCancelBtn = modalCancelBtn.cloneNode(true);
        modalCancelBtn.parentNode.replaceChild(newCancelBtn, modalCancelBtn);

        // Re-assign the variable to the new button
        const finalConfirmBtn = document.getElementById('modal-confirm-btn');
        const finalCancelBtn = document.getElementById('modal-cancel-btn');

        finalConfirmBtn.onclick = () => {
            customModalOverlay.classList.add('hidden');
            callback(modalInput.value);
        };

        finalCancelBtn.onclick = () => {
            customModalOverlay.classList.add('hidden');
            callback(null); // Pass null on cancel, just like prompt()
        };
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
            goalNode: goalNode,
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
            handleNextStep();
        } catch (error) {
            console.error('Error running algorithm:', error);
            showToast('An error occurred. Check the console for details.', 'error');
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
        const nodeUpdates = nodes.get().map(node => ({ id: node.id, color: { border: '#007BFF', background: '#0A192F' } }));
        nodes.update(nodeUpdates);
        const edgeUpdates = edges.get().map(edge => ({ id: edge.id, color: { color: '#007BFF' }, width: 2 }));
        edges.update(edgeUpdates);
        explanationText.innerHTML = '<p>Welcome to Pathfinder! Build your graph, choose an algorithm, and visualize its steps.</p>';
        finalResultDisplay.classList.add('hidden');
        currentStateDisplay.innerHTML = '';
        currentAlgorithm = '';
    }

    const formatObject = (obj) => Object.entries(obj).map(([key, val]) => `  ${key}: ${val === Infinity ? '∞' : val}`).join('\n');

    function formatStateForDisplay(step) {
        let html = '';
        switch (currentAlgorithm) {
            case 'bfs': html += `<strong>Queue:</strong>\n[${step.queue.join(', ')}]\n\n`; html += `<strong>Visited:</strong>\n{${step.visited.join(', ')}}`; break;
            case 'dfs': html += `<strong>Stack:</strong>\n[${step.stack.join(', ')}]\n\n`; html += `<strong>Visited:</strong>\n{${step.visited.join(', ')}}`; break;
            case 'dijkstra': html += `<strong>Distances:</strong>\n${formatObject(step.distances)}\n\n`; html += `<strong>Priority Queue:</strong>\n(distance, node)\n[${(step.pq || []).map(item => `(${item[0]}, ${item[1]})`).join(', ')}]`; break;
            case 'prim': html += `<strong>Nodes in MST:</strong>\n{${step.in_mst.join(', ')}}\n\n`; html += `<strong>Total Cost:</strong> ${step.total_cost}`; break;
            case 'kruskal': html += `<strong>MST Edges:</strong>\n${JSON.stringify((step.mst_edges || []).map(e => `(${e[0]}-${e[1]}, w:${e[2]})`))}\n\n`; if (step.edge) { html += `<strong>Considering Edge:</strong>\n(${step.edge[0]}-${step.edge[1]}, w:${step.edge[2]})\n\n`; } html += `<strong>Total Cost:</strong> ${step.total_cost}`; break;
            case 'bellman_ford': html += `<strong>Distances:</strong>\n${formatObject(step.distances)}`; if (step.edge) { html += `\n\n<strong>Relaxing Edge:</strong>\n(${step.edge[0]}-${step.edge[1]}, w:${step.edge[2]})`; } break;
            case 'a_star': html += `<strong>Open Set:</strong>\n{${(step.open_set || []).join(', ')}}\n\n`; html += `<strong>Closed Set:</strong>\n{${(step.closed_set || []).join(', ')}}\n\n`; html += `<strong>G-Scores (Cost):</strong>\n${formatObject(step.g_score)}`; break;
            default: html = JSON.stringify(step, null, 2);
        }
        return html;
    }

    // In script.js, inside the formatFinalResult function

    function formatFinalResult(step) {
        let html = '';
        switch (currentAlgorithm) {
            // MODIFIED: Display traversal order with arrows
            case 'dfs':
            case 'bfs':
                html = `<p>Traversal Order:</p><code>${step.visited.join(' → ')}</code>`;
                break;
            // ... (rest of the cases are unchanged) ...
            case 'dijkstra': case 'bellman_ford': if (step.type === 'negative_cycle') { html = `<p class="error-text">Error: Negative-weight cycle detected!</p>`; } else { html = `<p>Shortest distances from start node:</p>`; html += '<ul>'; for (const [node, dist] of Object.entries(step.distances)) { html += `<li><strong>${node}:</strong> ${dist === Infinity ? '∞' : dist}</li>`; } html += '</ul>'; } break;
            case 'kruskal': case 'prim': html = `<p>MST edges (Total Cost: ${step.total_cost}):</p>`; html += '<ul>'; for (const edge of step.mst_edges) { html += `<li>(${edge[0]} - ${edge[1]}) Weight: ${edge[2]}</li>`; } html += '</ul>'; break;
            case 'a_star': if (step.path) { const cost = step.g_score[step.path[step.path.length - 1]]; html = `<p>Shortest path found (Cost: ${cost}):</p><code>${step.path.join(' → ')}</code>`; } else { html = `<p>No path could be found to the goal node.</p>`; } break;
        }
        return html;
    }

    function updateVisualization(step) {
        explanationText.innerHTML = `<p>${step.explanation}</p>`;
        currentStateDisplay.innerHTML = formatStateForDisplay(step);
        if (step.type === 'finished' || step.type === 'negative_cycle' || step.type === 'no_path') {
            finalResultContent.innerHTML = formatFinalResult(step);
            finalResultDisplay.classList.remove('hidden');
        }
        const nodeUpdates = [];
        nodes.get().forEach(n => {
            let color = { border: '#007BFF', background: '#0A192F' };
            if (currentAlgorithm === 'a_star') {
                if (step.open_set && step.open_set.includes(n.id)) { color = { background: '#FFD700' }; }
                if (step.closed_set && step.closed_set.includes(n.id)) { color = { background: '#004D99' }; }
            } else {
                if (step.visited && step.visited.includes(n.id)) { color = { background: '#004D99' }; }
                if (step.in_mst && step.in_mst.includes(n.id)) { color = { background: '#28a745' }; }
            }
            nodeUpdates.push({ id: n.id, color: color });
        });
        if (step.current_node) {
            const index = nodeUpdates.findIndex(node => node.id === step.current_node);
            if (index !== -1) { nodeUpdates[index].color = { background: '#64FFDA', border: '#FFF' }; }
        }
        nodes.update(nodeUpdates);
        const edgeUpdates = edges.get().map(edge => ({ id: edge.id, color: { color: '#007BFF' }, width: 2 }));
        if (step.mst_edges) {
            const mstEdgeIds = edges.get({ filter: (edge) => step.mst_edges.some(e => (e[0] === edge.from && e[1] === edge.to) || (e[0] === edge.to && e[1] === edge.from)) }).map(e => e.id);
            mstEdgeIds.forEach(edgeId => {
                const index = edgeUpdates.findIndex(e => e.id === edgeId);
                if (index !== -1) { edgeUpdates[index].color = { color: '#64FFDA' }; edgeUpdates[index].width = 4; }
            });
        }
        if (step.type === 'relax_edge' && step.edge) {
            const edgeToHighlight = edges.get({ filter: e => (e.from === step.edge[0] && e.to === step.edge[1]) || (e.from === step.edge[1] && e.to === step.edge[0]) })[0];
            if (edgeToHighlight) {
                const index = edgeUpdates.findIndex(e => e.id === edgeToHighlight.id);
                if (index !== -1) { edgeUpdates[index].color = { color: '#FFD700' }; edgeUpdates[index].width = 4; }
            }
        }
        if (currentAlgorithm === 'a_star' && step.path) {
            for (let i = 0; i < step.path.length - 1; i++) {
                const edgeToHighlight = edges.get({ filter: e => (e.from === step.path[i] && e.to === step.path[i + 1]) || (e.from === step.path[i + 1] && e.to === step.path[i]) })[0];
                if (edgeToHighlight) {
                    const index = edgeUpdates.findIndex(e => e.id === edgeToHighlight.id);
                    if (index !== -1) { edgeUpdates[index].color = { color: '#64FFDA' }; edgeUpdates[index].width = 4; }
                }
            }
        }
        edges.update(edgeUpdates);
    }
}); // REMOVED the extra '}' from here