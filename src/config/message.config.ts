import { Message } from "../types/message.types";

const MESSAGE_DURATION_MILISECONDS = 15 * 60 * 1000;
const REFRESH_THRESHOLD_MILISECONDS = 10 * 1000;
const userMessage = new Map<string, Message>();

export {
  MESSAGE_DURATION_MILISECONDS,
  REFRESH_THRESHOLD_MILISECONDS,
  userMessage,
};
