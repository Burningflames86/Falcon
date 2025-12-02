import { randomUUIDv7 } from "bun";
import {
  MESSAGE_DURATION_MILISECONDS,
  REFRESH_THRESHOLD_MILISECONDS,
  userMessage,
} from "../config/message.config";
import { Message } from "../types/message.types";

const getUserMessage = (address: string): Message | undefined => {
  return userMessage.get(address);
};

const getOrCreateUsermessage = (address: string): string => {
  const message = getUserMessage(address);
  const currTimeMiliseconds = Date.now();
  if (
    !message ||
    message.exp - currTimeMiliseconds < REFRESH_THRESHOLD_MILISECONDS
  ) {
    userMessage.set(address, {
      rawMessage: `${randomUUIDv7()}+${randomUUIDv7()}+${address}+${currTimeMiliseconds}`,
      exp: currTimeMiliseconds + MESSAGE_DURATION_MILISECONDS,
    });
  }
  return getUserMessage(address)!.rawMessage;
};

const deleteUserMessage = (address: string) => {
  userMessage.delete(address);
};

export { getUserMessage, deleteUserMessage, getOrCreateUsermessage };
