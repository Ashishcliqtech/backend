const connections=new Map();

export function initializeSocket(io){
  io.on('connection',socket=>{
    const id='public';
    connections.set(socket.id,{id,username:'Public user'});
    global.onlineUsers=[...new Map([...connections.values()].map(u=>[u.id,u])).values()];
    io.emit('user:online',global.onlineUsers);
    socket.on('disconnect',async()=>{
      connections.delete(socket.id);
      const remaining=[...connections.values()].some(u=>u.id===id);
      global.onlineUsers=[...new Map([...connections.values()].map(u=>[u.id,u])).values()];
      if(!remaining){
        io.emit('user:offline',{id,username:'Public user',onlineUsers:global.onlineUsers});
      }
    });
  });
}
