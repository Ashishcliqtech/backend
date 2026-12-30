let io;

export function initializeNotifications(socketServer){io=socketServer}

export function broadcast(event,payload){if(io)io.emit(event,payload)}
