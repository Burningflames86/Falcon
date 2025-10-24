enum SocketClientEvents {
  JoinDerivative = "join-derivative-room",
  ChangeStep = "change-orderbook-step",
}

type SocketError = {
  error: boolean;
  event: SocketClientEvents;
  code: string;
  msg: string;
  retryAfterSeconds?: number;
};

export { SocketError, SocketClientEvents };
