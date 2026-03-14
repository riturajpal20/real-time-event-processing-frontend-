const ws = new WebSocket("wss://real-time-backend-46tv.onrender.com/ws");

ws.onopen = () => {
    console.log("WebSocket connected")
}

function formatNumber(value) {
    return value.toLocaleString()
}

function formatRevenue(value) {
    return "₹" + value.toLocaleString(undefined, { maximumFractionDigits: 2 })
}

function formatLatency(value) {
    return (value * 1000).toFixed(2) + " ms"
}

ws.onmessage = (event) => {

    const data = JSON.parse(event.data)

    document.getElementById("gen").innerText =
        formatNumber(data.events_generated)

    document.getElementById("proc").innerText =
        formatNumber(data.events_processed)

    document.getElementById("queue").innerText =
        formatNumber(data.queue_backlog)

    document.getElementById("rev").innerText =
        formatRevenue(data.revenue)
    document.getElementById("events-per-sec").innerText = data.events_per_sec;
    document.getElementById("workers").innerText = data.workers;

    document.getElementById("clients").innerText =
        data.clients

    document.getElementById("lat").innerText =
        formatLatency(data.avg_processing_latency)

    document.getElementById("ws").innerText =
        data.websocket_latency.toFixed(2) + " ms"

    let rows = ""

    for (const [category, value] of Object.entries(data.revenue_by_category)) {

        rows += `
        <tr>
            <td>${category}</td>
            <td>${formatRevenue(value)}</td>
        </tr>
        `
    }

    document.getElementById("revcat").innerHTML = rows
}

ws.onerror = (error) => {
    console.log("WebSocket error:", error)
}

ws.onclose = () => {
    console.log("WebSocket disconnected")
}