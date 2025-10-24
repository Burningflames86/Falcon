import { deleteWhiteListedUsers } from "./limiter.jobs";

const startBackgroundJobs = () => {
  deleteWhiteListedUsers();
};

export { startBackgroundJobs };
