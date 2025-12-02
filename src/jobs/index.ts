import { deleteWhiteListedUsers } from "./limiter.jobs";
import { deleteExpiredUserMessages } from "./message.jobs";

const startBackgroundJobs = () => {
  deleteWhiteListedUsers();
  deleteExpiredUserMessages();
};

export { startBackgroundJobs };
