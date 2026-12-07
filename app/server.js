
const http = require("node:http");

const products = [
    { id: 1, name: "Laptop", price: 55000 },
    { id: 2, name: "Mobile", price: 25000 },
    { id: 3, name: "Headphones", price: 2000 }
];

function createServer() {
    return http.createServer((req, res) => {
        res.setHeader("Content-Type", "application/json");

        if (req.method === "GET" && req.url === "/") {
            res.writeHead(200);
            return res.end(JSON.stringify({
                message: "Welcome to Enterprise Shop Application",
                environment: process.env.APP_ENV || "development"
            }));
        }

        if (req.method === "GET" && req.url === "/health") {
            res.writeHead(200);
            return res.end(JSON.stringify({
                status: "ok"
            }));
        }

        if (req.method === "GET" && req.url === "/products") {
            res.writeHead(200);
            return res.end(JSON.stringify(products));
        }

        res.writeHead(404);
        res.end(JSON.stringify({
            error: "Route not found"
        }));
    });
}

if (require.main === module) {
    const PORT = Number(process.env.PORT) || 3000;
    const server = createServer();

    server.listen(PORT, "0.0.0.0", () => {
        console.log(`Enterprise Shop running on port ${PORT}`);
    });
}

module.exports = { createServer };
