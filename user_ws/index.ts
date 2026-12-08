import { WebSocketServer, WebSocket } from 'ws';

const wss = new WebSocketServer({ port: 8082 });

interface Room{
    sockets :WebSocket[]
}
const rooms : Record<string, Room> = {}

const relayer_URL = "ws://localhost:3001"
const relayer = new WebSocket(relayer_URL)

relayer.on('message', (data) => {
    const msg = data.toString()
    const parsedData = JSON.parse(msg);
    
    if (parsedData.type == "chat"){
        const room = rooms[parsedData.room]
        if(!room) return;
        room.sockets.forEach(socket => {
            if(socket.readyState == WebSocket.OPEN){
                socket.send(msg)
            }
        })
    }

})

wss.on('connection', function connection(ws) {
  ws.on('error', console.error);

  ws.on('message', function message(data) {
    const msg = data.toString()
    const parsedData = JSON.parse(msg);
    if(parsedData.type === "join-room"){
        const room = parsedData.room;
        if (!rooms[room]){
            rooms[room] = { sockets : []}
        }
        rooms[room].sockets.push(ws)
    }
    if (parsedData.type === "chat"){
        if(relayer.readyState === WebSocket.OPEN){
            relayer.send(msg);

        }
        
    }

  });

  
});


