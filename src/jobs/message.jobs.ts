import {
  MESSAGE_DURATION_MILISECONDS,
  userMessage,
} from "../config/message.config";

const deleteExpiredUserMessages = () =>
  setInterval(
    () => {
      const messagesToBeDeleted: string[] = [];
      const currTimeMiliseconds = Date.now();
      userMessage.forEach((message, address) => {
        if (message.exp >= currTimeMiliseconds)
          messagesToBeDeleted.push(address);
      });
      messagesToBeDeleted.forEach((address) => userMessage.delete(address));
    },
    MESSAGE_DURATION_MILISECONDS + 3 * 1000,
  );

export { deleteExpiredUserMessages };
